using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VendorPortal.API.Data;
using VendorPortal.API.DTOs;
using VendorPortal.API.Models;

namespace VendorPortal.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class VendorsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public VendorsController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/vendors?status=Active&categoryId=1&search=apex
        [HttpGet]
        public async Task<ActionResult<IEnumerable<VendorDto>>> GetVendors(
            [FromQuery] VendorStatus? status,
            [FromQuery] int? categoryId,
            [FromQuery] string? search)
        {
            var query = _context.Vendors
                .Include(v => v.Category)
                .Include(v => v.Quotes)
                .Where(v => !v.IsDeleted)
                .AsQueryable();

            if (status.HasValue)
            {
                query = query.Where(v => v.Status == status.Value);
            }

            if (categoryId.HasValue && categoryId.Value > 0)
            {
                query = query.Where(v => v.CategoryId == categoryId.Value);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLower();
                query = query.Where(v =>
                    v.CompanyName.ToLower().Contains(term) ||
                    v.ContactPerson.ToLower().Contains(term) ||
                    v.City.ToLower().Contains(term) ||
                    v.GSTNumber.ToLower().Contains(term) ||
                    (v.Category != null && v.Category.Name.ToLower().Contains(term)));
            }

            var vendors = await query
                .OrderByDescending(v => v.Rating)
                .ThenBy(v => v.CompanyName)
                .Select(v => new VendorDto
                {
                    Id = v.Id,
                    CompanyName = v.CompanyName,
                    ContactPerson = v.ContactPerson,
                    Email = v.Email,
                    Phone = v.Phone,
                    Address = v.Address,
                    City = v.City,
                    State = v.State,
                    GSTNumber = v.GSTNumber,
                    PAN = v.PAN,
                    CategoryId = v.CategoryId,
                    CategoryName = v.Category != null ? v.Category.Name : string.Empty,
                    Status = v.Status,
                    Rating = v.Rating,
                    OnboardedAt = v.OnboardedAt,
                    Notes = v.Notes,
                    TotalQuotesSubmitted = v.Quotes.Count,
                    TotalQuotesAwarded = v.Quotes.Count(q => q.Status == QuoteStatus.Awarded)
                })
                .ToListAsync();

            return Ok(vendors);
        }

        // GET: api/vendors/5
        [HttpGet("{id}")]
        public async Task<ActionResult<VendorDetailDto>> GetVendor(int id)
        {
            var vendor = await _context.Vendors
                .Include(v => v.Category)
                .Include(v => v.Quotes)
                    .ThenInclude(q => q.RFQ)
                .FirstOrDefaultAsync(v => v.Id == id && !v.IsDeleted);

            if (vendor == null)
            {
                return NotFound(new { message = $"Vendor with ID {id} not found." });
            }

            var detail = new VendorDetailDto
            {
                Id = vendor.Id,
                CompanyName = vendor.CompanyName,
                ContactPerson = vendor.ContactPerson,
                Email = vendor.Email,
                Phone = vendor.Phone,
                Address = vendor.Address,
                City = vendor.City,
                State = vendor.State,
                GSTNumber = vendor.GSTNumber,
                PAN = vendor.PAN,
                CategoryId = vendor.CategoryId,
                CategoryName = vendor.Category?.Name ?? string.Empty,
                Status = vendor.Status,
                Rating = vendor.Rating,
                OnboardedAt = vendor.OnboardedAt,
                Notes = vendor.Notes,
                TotalQuotesSubmitted = vendor.Quotes.Count,
                TotalQuotesAwarded = vendor.Quotes.Count(q => q.Status == QuoteStatus.Awarded),
                QuoteHistory = vendor.Quotes
                    .OrderByDescending(q => q.SubmittedAt)
                    .Select(q => new VendorQuoteHistoryDto
                    {
                        QuoteId = q.Id,
                        QuoteNumber = q.QuoteNumber,
                        RFQId = q.RFQId,
                        RFQNumber = q.RFQ?.RFQNumber ?? string.Empty,
                        RFQTitle = q.RFQ?.Title ?? string.Empty,
                        TotalAmount = q.TotalAmount,
                        DeliveryDays = q.DeliveryDays,
                        Status = q.Status,
                        SubmittedAt = q.SubmittedAt
                    })
                    .ToList()
            };

            return Ok(detail);
        }

        // POST: api/vendors
        [HttpPost]
        public async Task<ActionResult<VendorDto>> CreateVendor([FromBody] CreateVendorDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var categoryExists = await _context.Categories.AnyAsync(c => c.Id == dto.CategoryId);
            if (!categoryExists)
            {
                return BadRequest(new { message = "Selected Category does not exist." });
            }

            var vendor = new Vendor
            {
                CompanyName = dto.CompanyName.Trim(),
                ContactPerson = dto.ContactPerson.Trim(),
                Email = dto.Email.Trim().ToLower(),
                Phone = dto.Phone.Trim(),
                Address = dto.Address.Trim(),
                City = dto.City.Trim(),
                State = dto.State.Trim(),
                GSTNumber = dto.GSTNumber.Trim().ToUpper(),
                PAN = dto.PAN.Trim().ToUpper(),
                CategoryId = dto.CategoryId,
                Status = dto.Status,
                Rating = dto.Rating,
                OnboardedAt = DateTime.UtcNow,
                Notes = dto.Notes?.Trim() ?? string.Empty
            };

            _context.Vendors.Add(vendor);
            await _context.SaveChangesAsync();

            var category = await _context.Categories.FindAsync(vendor.CategoryId);

            var result = new VendorDto
            {
                Id = vendor.Id,
                CompanyName = vendor.CompanyName,
                ContactPerson = vendor.ContactPerson,
                Email = vendor.Email,
                Phone = vendor.Phone,
                Address = vendor.Address,
                City = vendor.City,
                State = vendor.State,
                GSTNumber = vendor.GSTNumber,
                PAN = vendor.PAN,
                CategoryId = vendor.CategoryId,
                CategoryName = category?.Name ?? string.Empty,
                Status = vendor.Status,
                Rating = vendor.Rating,
                OnboardedAt = vendor.OnboardedAt,
                Notes = vendor.Notes,
                TotalQuotesSubmitted = 0,
                TotalQuotesAwarded = 0
            };

            return CreatedAtAction(nameof(GetVendor), new { id = vendor.Id }, result);
        }

        // PUT: api/vendors/5
        [HttpPut("{id}")]
        public async Task<ActionResult<VendorDto>> UpdateVendor(int id, [FromBody] UpdateVendorDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var vendor = await _context.Vendors.FirstOrDefaultAsync(v => v.Id == id && !v.IsDeleted);
            if (vendor == null)
            {
                return NotFound(new { message = $"Vendor with ID {id} not found." });
            }

            var categoryExists = await _context.Categories.AnyAsync(c => c.Id == dto.CategoryId);
            if (!categoryExists)
            {
                return BadRequest(new { message = "Selected Category does not exist." });
            }

            vendor.CompanyName = dto.CompanyName.Trim();
            vendor.ContactPerson = dto.ContactPerson.Trim();
            vendor.Email = dto.Email.Trim().ToLower();
            vendor.Phone = dto.Phone.Trim();
            vendor.Address = dto.Address.Trim();
            vendor.City = dto.City.Trim();
            vendor.State = dto.State.Trim();
            vendor.GSTNumber = dto.GSTNumber.Trim().ToUpper();
            vendor.PAN = dto.PAN.Trim().ToUpper();
            vendor.CategoryId = dto.CategoryId;
            vendor.Status = dto.Status;
            vendor.Rating = dto.Rating;
            vendor.Notes = dto.Notes?.Trim() ?? string.Empty;

            await _context.SaveChangesAsync();

            var category = await _context.Categories.FindAsync(vendor.CategoryId);

            var result = new VendorDto
            {
                Id = vendor.Id,
                CompanyName = vendor.CompanyName,
                ContactPerson = vendor.ContactPerson,
                Email = vendor.Email,
                Phone = vendor.Phone,
                Address = vendor.Address,
                City = vendor.City,
                State = vendor.State,
                GSTNumber = vendor.GSTNumber,
                PAN = vendor.PAN,
                CategoryId = vendor.CategoryId,
                CategoryName = category?.Name ?? string.Empty,
                Status = vendor.Status,
                Rating = vendor.Rating,
                OnboardedAt = vendor.OnboardedAt,
                Notes = vendor.Notes
            };

            return Ok(result);
        }

        // DELETE: api/vendors/5 (Soft delete)
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteVendor(int id)
        {
            var vendor = await _context.Vendors.FirstOrDefaultAsync(v => v.Id == id && !v.IsDeleted);
            if (vendor == null)
            {
                return NotFound(new { message = $"Vendor with ID {id} not found." });
            }

            vendor.IsDeleted = true;
            vendor.Status = VendorStatus.Inactive;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Vendor deactivated successfully." });
        }
    }
}
