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
    public class RFQController : ControllerBase
    {
        private readonly AppDbContext _context;

        public RFQController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/rfq
        [HttpGet]
        public async Task<ActionResult<IEnumerable<RFQDto>>> GetRFQs(
            [FromQuery] RFQStatus? status,
            [FromQuery] string? search)
        {
            var query = _context.RFQs
                .Include(r => r.Items)
                .Include(r => r.InvitedVendors)
                .Include(r => r.Quotes)
                .AsQueryable();

            if (status.HasValue)
            {
                query = query.Where(r => r.Status == status.Value);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim().ToLower();
                query = query.Where(r =>
                    r.RFQNumber.ToLower().Contains(term) ||
                    r.Title.ToLower().Contains(term) ||
                    r.Description.ToLower().Contains(term));
            }

            var rfqs = await query
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new RFQDto
                {
                    Id = r.Id,
                    RFQNumber = r.RFQNumber,
                    Title = r.Title,
                    Description = r.Description,
                    RequiredDate = r.RequiredDate,
                    Status = r.Status,
                    CreatedAt = r.CreatedAt,
                    UpdatedAt = r.UpdatedAt,
                    ItemsCount = r.Items.Count,
                    InvitedVendorsCount = r.InvitedVendors.Count,
                    QuotesCount = r.Quotes.Count,
                    TotalTargetPrice = r.Items.Sum(i => i.Quantity * i.TargetPrice)
                })
                .ToListAsync();

            return Ok(rfqs);
        }

        // GET: api/rfq/5
        [HttpGet("{id}")]
        public async Task<ActionResult<RFQDetailDto>> GetRFQ(int id)
        {
            var rfq = await _context.RFQs
                .Include(r => r.Items)
                .Include(r => r.InvitedVendors)
                    .ThenInclude(iv => iv.Vendor)
                .Include(r => r.Quotes)
                    .ThenInclude(q => q.Vendor)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (rfq == null)
            {
                return NotFound(new { message = $"RFQ with ID {id} not found." });
            }

            var detail = new RFQDetailDto
            {
                Id = rfq.Id,
                RFQNumber = rfq.RFQNumber,
                Title = rfq.Title,
                Description = rfq.Description,
                RequiredDate = rfq.RequiredDate,
                Status = rfq.Status,
                CreatedAt = rfq.CreatedAt,
                UpdatedAt = rfq.UpdatedAt,
                ItemsCount = rfq.Items.Count,
                InvitedVendorsCount = rfq.InvitedVendors.Count,
                QuotesCount = rfq.Quotes.Count,
                TotalTargetPrice = rfq.Items.Sum(i => i.Quantity * i.TargetPrice),
                Items = rfq.Items.Select(i => new RFQItemDto
                {
                    Id = i.Id,
                    RFQId = i.RFQId,
                    ItemName = i.ItemName,
                    Description = i.Description,
                    Quantity = i.Quantity,
                    Unit = i.Unit,
                    TargetPrice = i.TargetPrice
                }).ToList(),
                InvitedVendors = rfq.InvitedVendors.Select(iv =>
                {
                    var vendorQuote = rfq.Quotes.FirstOrDefault(q => q.VendorId == iv.VendorId);
                    return new RFQVendorDto
                    {
                        Id = iv.Id,
                        VendorId = iv.VendorId,
                        VendorName = iv.Vendor?.CompanyName ?? string.Empty,
                        ContactPerson = iv.Vendor?.ContactPerson ?? string.Empty,
                        Email = iv.Vendor?.Email ?? string.Empty,
                        Phone = iv.Vendor?.Phone ?? string.Empty,
                        Rating = iv.Vendor?.Rating ?? 0,
                        InvitedAt = iv.InvitedAt,
                        ResponseStatus = iv.ResponseStatus,
                        HasSubmittedQuote = vendorQuote != null,
                        QuoteId = vendorQuote?.Id
                    };
                }).ToList(),
                Quotes = rfq.Quotes.Select(q => new QuoteSummaryDto
                {
                    Id = q.Id,
                    VendorId = q.VendorId,
                    VendorName = q.Vendor?.CompanyName ?? string.Empty,
                    VendorRating = q.Vendor?.Rating ?? 0,
                    QuoteNumber = q.QuoteNumber,
                    TotalAmount = q.TotalAmount,
                    DeliveryDays = q.DeliveryDays,
                    ValidUntil = q.ValidUntil,
                    PaymentTerms = q.PaymentTerms,
                    Status = q.Status,
                    SubmittedAt = q.SubmittedAt
                }).OrderBy(q => q.TotalAmount).ToList()
            };

            return Ok(detail);
        }

        // POST: api/rfq
        [HttpPost]
        public async Task<ActionResult<RFQDto>> CreateRFQ([FromBody] CreateRFQDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var year = DateTime.UtcNow.Year;
            var currentYearRfqsCount = await _context.RFQs
                .Where(r => r.CreatedAt.Year == year)
                .CountAsync();

            var rfqNumber = $"RFQ-{year}-{(currentYearRfqsCount + 1):D3}";

            var rfq = new RFQ
            {
                RFQNumber = rfqNumber,
                Title = dto.Title.Trim(),
                Description = dto.Description?.Trim() ?? string.Empty,
                RequiredDate = dto.RequiredDate,
                Status = dto.InvitedVendorIds.Any() ? RFQStatus.Sent : RFQStatus.Draft,
                CreatedAt = DateTime.UtcNow
            };

            foreach (var itemDto in dto.Items)
            {
                rfq.Items.Add(new RFQItem
                {
                    ItemName = itemDto.ItemName.Trim(),
                    Description = itemDto.Description?.Trim() ?? string.Empty,
                    Quantity = itemDto.Quantity,
                    Unit = itemDto.Unit.Trim(),
                    TargetPrice = itemDto.TargetPrice
                });
            }

            if (dto.InvitedVendorIds != null && dto.InvitedVendorIds.Any())
            {
                var validVendorIds = await _context.Vendors
                    .Where(v => dto.InvitedVendorIds.Contains(v.Id) && !v.IsDeleted)
                    .Select(v => v.Id)
                    .ToListAsync();

                foreach (var vendorId in validVendorIds)
                {
                    rfq.InvitedVendors.Add(new RFQVendor
                    {
                        VendorId = vendorId,
                        InvitedAt = DateTime.UtcNow,
                        ResponseStatus = RFQVendorStatus.Invited
                    });
                }
            }

            _context.RFQs.Add(rfq);
            await _context.SaveChangesAsync();

            var result = new RFQDto
            {
                Id = rfq.Id,
                RFQNumber = rfq.RFQNumber,
                Title = rfq.Title,
                Description = rfq.Description,
                RequiredDate = rfq.RequiredDate,
                Status = rfq.Status,
                CreatedAt = rfq.CreatedAt,
                UpdatedAt = rfq.UpdatedAt,
                ItemsCount = rfq.Items.Count,
                InvitedVendorsCount = rfq.InvitedVendors.Count,
                QuotesCount = 0,
                TotalTargetPrice = rfq.Items.Sum(i => i.Quantity * i.TargetPrice)
            };

            return CreatedAtAction(nameof(GetRFQ), new { id = rfq.Id }, result);
        }

        // PUT: api/rfq/5
        [HttpPut("{id}")]
        public async Task<ActionResult<RFQDto>> UpdateRFQ(int id, [FromBody] UpdateRFQDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var rfq = await _context.RFQs
                .Include(r => r.Items)
                .Include(r => r.InvitedVendors)
                .Include(r => r.Quotes)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (rfq == null)
            {
                return NotFound(new { message = $"RFQ with ID {id} not found." });
            }

            rfq.Title = dto.Title.Trim();
            rfq.Description = dto.Description?.Trim() ?? string.Empty;
            rfq.RequiredDate = dto.RequiredDate;
            rfq.Status = dto.Status;
            rfq.UpdatedAt = DateTime.UtcNow;

            // Update items
            _context.RFQItems.RemoveRange(rfq.Items);
            foreach (var itemDto in dto.Items)
            {
                rfq.Items.Add(new RFQItem
                {
                    RFQId = rfq.Id,
                    ItemName = itemDto.ItemName.Trim(),
                    Description = itemDto.Description?.Trim() ?? string.Empty,
                    Quantity = itemDto.Quantity,
                    Unit = itemDto.Unit.Trim(),
                    TargetPrice = itemDto.TargetPrice
                });
            }

            // Update invitations if provided
            if (dto.InvitedVendorIds != null)
            {
                var existingVendorIds = rfq.InvitedVendors.Select(iv => iv.VendorId).ToList();
                var newVendorIds = dto.InvitedVendorIds.Except(existingVendorIds).ToList();

                foreach (var vendorId in newVendorIds)
                {
                    rfq.InvitedVendors.Add(new RFQVendor
                    {
                        RFQId = rfq.Id,
                        VendorId = vendorId,
                        InvitedAt = DateTime.UtcNow,
                        ResponseStatus = RFQVendorStatus.Invited
                    });
                }
            }

            await _context.SaveChangesAsync();

            var result = new RFQDto
            {
                Id = rfq.Id,
                RFQNumber = rfq.RFQNumber,
                Title = rfq.Title,
                Description = rfq.Description,
                RequiredDate = rfq.RequiredDate,
                Status = rfq.Status,
                CreatedAt = rfq.CreatedAt,
                UpdatedAt = rfq.UpdatedAt,
                ItemsCount = rfq.Items.Count,
                InvitedVendorsCount = rfq.InvitedVendors.Count,
                QuotesCount = rfq.Quotes.Count,
                TotalTargetPrice = rfq.Items.Sum(i => i.Quantity * i.TargetPrice)
            };

            return Ok(result);
        }

        // POST: api/rfq/5/send
        [HttpPost("{id}/send")]
        public async Task<IActionResult> SendRFQToVendors(int id, [FromBody] SendRFQRequestDto request)
        {
            var rfq = await _context.RFQs
                .Include(r => r.InvitedVendors)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (rfq == null)
            {
                return NotFound(new { message = $"RFQ with ID {id} not found." });
            }

            var validVendorIds = await _context.Vendors
                .Where(v => request.VendorIds.Contains(v.Id) && !v.IsDeleted)
                .Select(v => v.Id)
                .ToListAsync();

            if (!validVendorIds.Any())
            {
                return BadRequest(new { message = "None of the selected vendors are valid or active." });
            }

            var existingVendorIds = rfq.InvitedVendors.Select(iv => iv.VendorId).ToHashSet();

            foreach (var vendorId in validVendorIds)
            {
                if (!existingVendorIds.Contains(vendorId))
                {
                    rfq.InvitedVendors.Add(new RFQVendor
                    {
                        RFQId = rfq.Id,
                        VendorId = vendorId,
                        InvitedAt = DateTime.UtcNow,
                        ResponseStatus = RFQVendorStatus.Invited
                    });
                }
            }

            rfq.Status = RFQStatus.Sent;
            rfq.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = $"RFQ {rfq.RFQNumber} sent successfully to {validVendorIds.Count} vendors.",
                rfqStatus = rfq.Status,
                invitedCount = rfq.InvitedVendors.Count
            });
        }

        // POST: api/rfq/5/close
        [HttpPost("{id}/close")]
        public async Task<IActionResult> CloseRFQ(int id)
        {
            var rfq = await _context.RFQs.FindAsync(id);
            if (rfq == null)
            {
                return NotFound(new { message = $"RFQ with ID {id} not found." });
            }

            rfq.Status = RFQStatus.Closed;
            rfq.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { message = $"RFQ {rfq.RFQNumber} has been closed." });
        }
    }
}
