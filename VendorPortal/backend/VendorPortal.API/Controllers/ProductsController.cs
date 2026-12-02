using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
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
    public class ProductsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ProductsController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/products
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductDto>>> GetProducts(
            [FromQuery] int? vendorId,
            [FromQuery] string? category,
            [FromQuery] string? search,
            [FromQuery] bool? isActive)
        {
            var query = _context.Products
                .Include(p => p.Vendor)
                .AsQueryable();

            if (vendorId.HasValue && vendorId.Value > 0)
            {
                query = query.Where(p => p.VendorId == vendorId.Value);
            }

            if (!string.IsNullOrWhiteSpace(category))
            {
                var cat = category.Trim().ToLower();
                query = query.Where(p => p.Category.ToLower().Contains(cat));
            }

            if (isActive.HasValue)
            {
                query = query.Where(p => p.IsActive == isActive.Value);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLower();
                query = query.Where(p =>
                    p.Name.ToLower().Contains(term) ||
                    p.Sku.ToLower().Contains(term) ||
                    p.Description.ToLower().Contains(term) ||
                    p.Specifications.ToLower().Contains(term) ||
                    (p.Vendor != null && p.Vendor.CompanyName.ToLower().Contains(term)));
            }

            var products = await query
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new ProductDto
                {
                    Id = p.Id,
                    VendorId = p.VendorId,
                    VendorName = p.Vendor != null ? p.Vendor.CompanyName : string.Empty,
                    Name = p.Name,
                    Sku = p.Sku,
                    Description = p.Description,
                    Category = p.Category,
                    UnitPrice = p.UnitPrice,
                    Unit = p.Unit,
                    LeadTimeDays = p.LeadTimeDays,
                    StockQuantity = p.StockQuantity,
                    Specifications = p.Specifications,
                    IsActive = p.IsActive,
                    CreatedAt = p.CreatedAt,
                    UpdatedAt = p.UpdatedAt
                })
                .ToListAsync();

            return Ok(products);
        }

        // GET: api/vendors/{vendorId}/products
        [HttpGet("/api/vendors/{vendorId}/products")]
        public async Task<ActionResult<IEnumerable<ProductDto>>> GetVendorProducts(int vendorId)
        {
            var vendorExists = await _context.Vendors.AnyAsync(v => v.Id == vendorId && !v.IsDeleted);
            if (!vendorExists)
            {
                return NotFound(new { message = $"Vendor with ID {vendorId} not found." });
            }

            var products = await _context.Products
                .Include(p => p.Vendor)
                .Where(p => p.VendorId == vendorId)
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new ProductDto
                {
                    Id = p.Id,
                    VendorId = p.VendorId,
                    VendorName = p.Vendor != null ? p.Vendor.CompanyName : string.Empty,
                    Name = p.Name,
                    Sku = p.Sku,
                    Description = p.Description,
                    Category = p.Category,
                    UnitPrice = p.UnitPrice,
                    Unit = p.Unit,
                    LeadTimeDays = p.LeadTimeDays,
                    StockQuantity = p.StockQuantity,
                    Specifications = p.Specifications,
                    IsActive = p.IsActive,
                    CreatedAt = p.CreatedAt,
                    UpdatedAt = p.UpdatedAt
                })
                .ToListAsync();

            return Ok(products);
        }

        // GET: api/products/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ProductDto>> GetProduct(int id)
        {
            var product = await _context.Products
                .Include(p => p.Vendor)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
            {
                return NotFound(new { message = $"Product with ID {id} not found." });
            }

            return Ok(new ProductDto
            {
                Id = product.Id,
                VendorId = product.VendorId,
                VendorName = product.Vendor?.CompanyName ?? string.Empty,
                Name = product.Name,
                Sku = product.Sku,
                Description = product.Description,
                Category = product.Category,
                UnitPrice = product.UnitPrice,
                Unit = product.Unit,
                LeadTimeDays = product.LeadTimeDays,
                StockQuantity = product.StockQuantity,
                Specifications = product.Specifications,
                IsActive = product.IsActive,
                CreatedAt = product.CreatedAt,
                UpdatedAt = product.UpdatedAt
            });
        }

        // POST: api/products
        [HttpPost]
        public async Task<ActionResult<ProductDto>> CreateProduct([FromBody] CreateProductDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            int targetVendorId = dto.VendorId ?? 0;

            // If caller is vendor, enforce their own vendor ID
            var roleClaim = User.FindFirst(ClaimTypes.Role)?.Value;
            var vendorIdClaim = User.FindFirst("vendorId")?.Value;

            if (roleClaim == UserRole.Vendor.ToString() || !string.IsNullOrEmpty(vendorIdClaim))
            {
                if (int.TryParse(vendorIdClaim, out var claimVid) && claimVid > 0)
                {
                    targetVendorId = claimVid;
                }
                else
                {
                    var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;
                    var appUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == userEmail);
                    if (appUser?.VendorId != null)
                    {
                        targetVendorId = appUser.VendorId.Value;
                    }
                }
            }

            if (targetVendorId == 0)
            {
                return BadRequest(new { message = "Vendor ID is required to create a product." });
            }

            var vendor = await _context.Vendors.FirstOrDefaultAsync(v => v.Id == targetVendorId && !v.IsDeleted);
            if (vendor == null)
            {
                return BadRequest(new { message = $"Vendor with ID {targetVendorId} does not exist." });
            }

            var product = new VendorProduct
            {
                VendorId = targetVendorId,
                Name = dto.Name.Trim(),
                Sku = string.IsNullOrWhiteSpace(dto.Sku) ? $"SKU-{DateTime.UtcNow.Ticks % 1000000}" : dto.Sku.Trim(),
                Description = dto.Description?.Trim() ?? string.Empty,
                Category = string.IsNullOrWhiteSpace(dto.Category) ? (vendor.Category?.Name ?? "General") : dto.Category.Trim(),
                UnitPrice = dto.UnitPrice,
                Unit = string.IsNullOrWhiteSpace(dto.Unit) ? "pcs" : dto.Unit.Trim(),
                LeadTimeDays = dto.LeadTimeDays,
                StockQuantity = dto.StockQuantity,
                Specifications = dto.Specifications?.Trim() ?? string.Empty,
                IsActive = dto.IsActive,
                CreatedAt = DateTime.UtcNow
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            var result = new ProductDto
            {
                Id = product.Id,
                VendorId = product.VendorId,
                VendorName = vendor.CompanyName,
                Name = product.Name,
                Sku = product.Sku,
                Description = product.Description,
                Category = product.Category,
                UnitPrice = product.UnitPrice,
                Unit = product.Unit,
                LeadTimeDays = product.LeadTimeDays,
                StockQuantity = product.StockQuantity,
                Specifications = product.Specifications,
                IsActive = product.IsActive,
                CreatedAt = product.CreatedAt
            };

            return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, result);
        }

        // PUT: api/products/5
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProduct(int id, [FromBody] UpdateProductDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var product = await _context.Products.Include(p => p.Vendor).FirstOrDefaultAsync(p => p.Id == id);
            if (product == null)
            {
                return NotFound(new { message = $"Product with ID {id} not found." });
            }

            // Vendor access validation
            var roleClaim = User.FindFirst(ClaimTypes.Role)?.Value;
            var vendorIdClaim = User.FindFirst("vendorId")?.Value;

            if (roleClaim == UserRole.Vendor.ToString() && int.TryParse(vendorIdClaim, out var claimVid) && claimVid > 0)
            {
                if (product.VendorId != claimVid)
                {
                    return Forbid();
                }
            }

            product.Name = dto.Name.Trim();
            if (!string.IsNullOrWhiteSpace(dto.Sku)) product.Sku = dto.Sku.Trim();
            product.Description = dto.Description?.Trim() ?? string.Empty;
            if (!string.IsNullOrWhiteSpace(dto.Category)) product.Category = dto.Category.Trim();
            product.UnitPrice = dto.UnitPrice;
            product.Unit = string.IsNullOrWhiteSpace(dto.Unit) ? "pcs" : dto.Unit.Trim();
            product.LeadTimeDays = dto.LeadTimeDays;
            product.StockQuantity = dto.StockQuantity;
            product.Specifications = dto.Specifications?.Trim() ?? string.Empty;
            product.IsActive = dto.IsActive;
            product.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new ProductDto
            {
                Id = product.Id,
                VendorId = product.VendorId,
                VendorName = product.Vendor?.CompanyName ?? string.Empty,
                Name = product.Name,
                Sku = product.Sku,
                Description = product.Description,
                Category = product.Category,
                UnitPrice = product.UnitPrice,
                Unit = product.Unit,
                LeadTimeDays = product.LeadTimeDays,
                StockQuantity = product.StockQuantity,
                Specifications = product.Specifications,
                IsActive = product.IsActive,
                CreatedAt = product.CreatedAt,
                UpdatedAt = product.UpdatedAt
            });
        }

        // DELETE: api/products/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.Id == id);
            if (product == null)
            {
                return NotFound(new { message = $"Product with ID {id} not found." });
            }

            // Vendor access validation
            var roleClaim = User.FindFirst(ClaimTypes.Role)?.Value;
            var vendorIdClaim = User.FindFirst("vendorId")?.Value;

            if (roleClaim == UserRole.Vendor.ToString() && int.TryParse(vendorIdClaim, out var claimVid) && claimVid > 0)
            {
                if (product.VendorId != claimVid)
                {
                    return Forbid();
                }
            }

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            return Ok(new { message = $"Product '{product.Name}' (ID {id}) deleted successfully." });
        }
    }
}
