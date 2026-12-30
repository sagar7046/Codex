using System;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using VendorPortal.API.Data;
using VendorPortal.API.DTOs;
using VendorPortal.API.Models;

namespace VendorPortal.API.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly IConfiguration _config;

        public AuthController(AppDbContext db, IConfiguration config)
        {
            _db = db;
            _config = config;
        }

        // POST /api/auth/login
        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
        {
            var user = await _db.Users
                .Include(u => u.Vendor)
                .FirstOrDefaultAsync(u => u.Email.ToLower() == request.Email.ToLower());
                      if (user == null || !user.IsActive)
                return Unauthorized(new { message = "Invalid credentials or account is inactive." });

            if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
                return Unauthorized(new { message = "Invalid credentials or account is inactive." });

            user.LastLoginAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            var token = GenerateJwt(user);
            var expiry = DateTime.UtcNow.AddHours(12);

            return Ok(new LoginResponse
            {
                Token = token,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role.ToString(),
                UserId = user.Id,
                VendorId = user.VendorId,
                ExpiresAt = expiry
            });
        }

        // POST /api/auth/register/vendor  (Public — self-registration)
        [HttpPost("register/vendor")]
        [AllowAnonymous]
        public async Task<ActionResult<RegisterResponse>> RegisterVendor([FromBody] SelfRegisterVendorRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (await _db.Users.AnyAsync(u => u.Email.ToLower() == request.Email.ToLower()))
                return Conflict(new { message = "An account with this email already exists." });

            // Create Vendor record first
            var vendor = new Vendor
            {
                CompanyName = request.CompanyName,
                ContactPerson = request.ContactPerson,
                Email = request.Email.ToLower(),
                Phone = request.Phone,
                Address = request.Address,
                City = request.City,
                State = request.State,
                GSTNumber = request.GSTNumber.ToUpper(),
                PAN = request.PAN.ToUpper(),
                CategoryId = request.CategoryId,
                Status = VendorStatus.Active,
                Rating = 4.0m,
                OnboardedAt = DateTime.UtcNow,
                Notes = request.Notes
            };
            _db.Vendors.Add(vendor);
            await _db.SaveChangesAsync();

            // Create AppUser linked to the new Vendor
            var user = new AppUser
            {
                FullName = request.ContactPerson,
                Email = request.Email.ToLower(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                Role = UserRole.Vendor,
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                VendorId = vendor.Id
            };
            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            // Auto-login — return JWT
            user.LastLoginAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            var token = GenerateJwt(user);
            return Ok(new RegisterResponse
            {
                Token = token,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role.ToString(),
                UserId = user.Id,
                VendorId = vendor.Id,
                ExpiresAt = DateTime.UtcNow.AddHours(12),
                Message = $"Welcome, {request.ContactPerson}! Your vendor account for {request.CompanyName} has been created."
            });
        }

        // POST /api/auth/register/company  (Public — self-registration)
        [HttpPost("register/company")]
        [AllowAnonymous]
        public async Task<ActionResult<RegisterResponse>> RegisterCompany([FromBody] SelfRegisterCompanyRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (await _db.Users.AnyAsync(u => u.Email.ToLower() == request.Email.ToLower()))
                return Conflict(new { message = "An account with this email already exists." });

            // Store company details as structured notes on the user record
            var companyProfile = $"Company: {request.CompanyName} | Designation: {request.Designation} | " +
                                 $"Phone: {request.Phone} | Address: {request.CompanyAddress}, {request.City}, {request.State} | " +
                                 $"GST: {request.GSTNumber} | Industry: {request.Industry}";

            var user = new AppUser
            {
                FullName = request.FullName,
                Email = request.Email.ToLower(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                Role = UserRole.Company,
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                CompanyProfile = companyProfile
            };
            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            user.LastLoginAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            var token = GenerateJwt(user);
            return Ok(new RegisterResponse
            {
                Token = token,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role.ToString(),
                UserId = user.Id,
                VendorId = null,
                ExpiresAt = DateTime.UtcNow.AddHours(12),
                Message = $"Welcome, {request.FullName}! Your company account for {request.CompanyName} has been created."
            });
        }

        // POST /api/auth/register  (Admin only)
        [HttpPost("register")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<UserDto>> Register([FromBody] RegisterUserRequest request)
        {
            if (await _db.Users.AnyAsync(u => u.Email.ToLower() == request.Email.ToLower()))
                return Conflict(new { message = "A user with this email already exists." });

            if (request.Role == UserRole.Vendor && request.VendorId.HasValue)
            {
                var vendorExists = await _db.Vendors.AnyAsync(v => v.Id == request.VendorId.Value);
                if (!vendorExists)
                    return BadRequest(new { message = "The specified VendorId does not exist." });
            }

            var newUser = new AppUser
            {
                FullName = request.FullName,
                Email = request.Email.ToLower(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                Role = request.Role,
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                VendorId = request.Role == UserRole.Vendor ? request.VendorId : null
            };

            _db.Users.Add(newUser);
            await _db.SaveChangesAsync();

            return CreatedAtAction(nameof(GetUser), new { id = newUser.Id }, MapToDto(newUser, null));
        }

        // GET /api/auth/users (Admin only)
        [HttpGet("users")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<UserDto>>> GetUsers()
        {
            var users = await _db.Users
                .Include(u => u.Vendor)
                .OrderByDescending(u => u.CreatedAt)
                .ToListAsync();

            return Ok(users.Select(u => MapToDto(u, u.Vendor)).ToList());
        }

        // GET /api/auth/users/{id} (Admin only)
        [HttpGet("users/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<UserDto>> GetUser(int id)
        {
            var user = await _db.Users.Include(u => u.Vendor).FirstOrDefaultAsync(u => u.Id == id);
            if (user == null) return NotFound();
            return Ok(MapToDto(user, user.Vendor));
        }

        // PUT /api/auth/users/{id} (Admin only)
        [HttpPut("users/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<UserDto>> UpdateUser(int id, [FromBody] UpdateUserRequest request)
        {
            var user = await _db.Users.Include(u => u.Vendor).FirstOrDefaultAsync(u => u.Id == id);
            if (user == null) return NotFound();

            user.FullName = request.FullName;
            user.IsActive = request.IsActive;

            if (!string.IsNullOrWhiteSpace(request.NewPassword))
                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);

            await _db.SaveChangesAsync();
            return Ok(MapToDto(user, user.Vendor));
        }

        // DELETE /api/auth/users/{id} (Admin only — deactivates, not hard delete)
        [HttpDelete("users/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeactivateUser(int id)
        {
            var user = await _db.Users.FindAsync(id);
            if (user == null) return NotFound();
            user.IsActive = false;
            await _db.SaveChangesAsync();
            return Ok(new { message = "User deactivated successfully." });
        }

        // GET /api/auth/me — current user profile (any authenticated)
        [HttpGet("me")]
        [Authorize]
        public async Task<ActionResult<UserDto>> Me()
        {
            var emailClaim = User.FindFirstValue(ClaimTypes.Email);
            var user = await _db.Users.Include(u => u.Vendor)
                .FirstOrDefaultAsync(u => u.Email == emailClaim);
            if (user == null) return NotFound();
            return Ok(MapToDto(user, user.Vendor));
        }

        // ─── Helpers ─────────────────────────────────────────────────────────────

        private string GenerateJwt(AppUser user)
        {
            var jwtKey = _config["Jwt:Key"] ?? throw new InvalidOperationException("JWT key not configured.");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim(ClaimTypes.Role, user.Role.ToString()),
                new Claim("vendorId", user.VendorId?.ToString() ?? ""),
            };

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(12),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private static UserDto MapToDto(AppUser user, Vendor? vendor) => new()
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Role = user.Role.ToString(),
            IsActive = user.IsActive,
            VendorId = user.VendorId,
            VendorName = vendor?.CompanyName ?? string.Empty,
            CreatedAt = user.CreatedAt,
            LastLoginAt = user.LastLoginAt
        };
    }
}
