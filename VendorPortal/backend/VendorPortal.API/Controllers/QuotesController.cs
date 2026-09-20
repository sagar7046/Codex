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
    public class QuotesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public QuotesController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/quotes
        [HttpGet]
        public async Task<ActionResult<IEnumerable<QuoteDto>>> GetQuotes([FromQuery] QuoteStatus? status)
        {
            var query = _context.Quotes
                .Include(q => q.RFQ)
                .Include(q => q.Vendor)
                .Include(q => q.Items)
                .AsQueryable();

            if (status.HasValue)
            {
                query = query.Where(q => q.Status == status.Value);
            }

            var quotes = await query
                .OrderByDescending(q => q.SubmittedAt)
                .Select(q => new QuoteDto
                {
                    Id = q.Id,
                    RFQId = q.RFQId,
                    RFQNumber = q.RFQ != null ? q.RFQ.RFQNumber : string.Empty,
                    RFQTitle = q.RFQ != null ? q.RFQ.Title : string.Empty,
                    VendorId = q.VendorId,
                    VendorName = q.Vendor != null ? q.Vendor.CompanyName : string.Empty,
                    VendorEmail = q.Vendor != null ? q.Vendor.Email : string.Empty,
                    VendorRating = q.Vendor != null ? q.Vendor.Rating : 0,
                    QuoteNumber = q.QuoteNumber,
                    TotalAmount = q.TotalAmount,
                    DeliveryDays = q.DeliveryDays,
                    ValidUntil = q.ValidUntil,
                    PaymentTerms = q.PaymentTerms,
                    Notes = q.Notes,
                    Status = q.Status,
                    SubmittedAt = q.SubmittedAt,
                    ItemsCount = q.Items.Count
                })
                .ToListAsync();

            return Ok(quotes);
        }

        // GET: api/quotes/5
        [HttpGet("{id}")]
        public async Task<ActionResult<QuoteDetailDto>> GetQuote(int id)
        {
            var quote = await _context.Quotes
                .Include(q => q.RFQ)
                .Include(q => q.Vendor)
                .Include(q => q.Items)
                    .ThenInclude(i => i.RFQItem)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quote == null)
            {
                return NotFound(new { message = $"Quote with ID {id} not found." });
            }

            var detail = new QuoteDetailDto
            {
                Id = quote.Id,
                RFQId = quote.RFQId,
                RFQNumber = quote.RFQ?.RFQNumber ?? string.Empty,
                RFQTitle = quote.RFQ?.Title ?? string.Empty,
                VendorId = quote.VendorId,
                VendorName = quote.Vendor?.CompanyName ?? string.Empty,
                VendorEmail = quote.Vendor?.Email ?? string.Empty,
                VendorRating = quote.Vendor?.Rating ?? 0,
                QuoteNumber = quote.QuoteNumber,
                TotalAmount = quote.TotalAmount,
                DeliveryDays = quote.DeliveryDays,
                ValidUntil = quote.ValidUntil,
                PaymentTerms = quote.PaymentTerms,
                Notes = quote.Notes,
                Status = quote.Status,
                SubmittedAt = quote.SubmittedAt,
                ItemsCount = quote.Items.Count,
                Items = quote.Items.Select(i => new QuoteItemDto
                {
                    Id = i.Id,
                    QuoteId = i.QuoteId,
                    RFQItemId = i.RFQItemId,
                    ItemName = i.RFQItem?.ItemName ?? string.Empty,
                    Unit = i.RFQItem?.Unit ?? string.Empty,
                    UnitPrice = i.UnitPrice,
                    Quantity = i.Quantity,
                    TotalPrice = i.TotalPrice,
                    TargetPrice = i.RFQItem?.TargetPrice ?? 0,
                    Notes = i.Notes
                }).ToList()
            };

            return Ok(detail);
        }

        // GET: api/rfq/{rfqId}/quotes
        [HttpGet("/api/rfq/{rfqId}/quotes")]
        public async Task<ActionResult<IEnumerable<QuoteDetailDto>>> GetQuotesForRFQ(int rfqId)
        {
            var rfqExists = await _context.RFQs.AnyAsync(r => r.Id == rfqId);
            if (!rfqExists)
            {
                return NotFound(new { message = $"RFQ with ID {rfqId} not found." });
            }

            var quotes = await _context.Quotes
                .Include(q => q.RFQ)
                .Include(q => q.Vendor)
                .Include(q => q.Items)
                    .ThenInclude(i => i.RFQItem)
                .Where(q => q.RFQId == rfqId)
                .OrderBy(q => q.TotalAmount)
                .Select(quote => new QuoteDetailDto
                {
                    Id = quote.Id,
                    RFQId = quote.RFQId,
                    RFQNumber = quote.RFQ != null ? quote.RFQ.RFQNumber : string.Empty,
                    RFQTitle = quote.RFQ != null ? quote.RFQ.Title : string.Empty,
                    VendorId = quote.VendorId,
                    VendorName = quote.Vendor != null ? quote.Vendor.CompanyName : string.Empty,
                    VendorEmail = quote.Vendor != null ? quote.Vendor.Email : string.Empty,
                    VendorRating = quote.Vendor != null ? quote.Vendor.Rating : 0,
                    QuoteNumber = quote.QuoteNumber,
                    TotalAmount = quote.TotalAmount,
                    DeliveryDays = quote.DeliveryDays,
                    ValidUntil = quote.ValidUntil,
                    PaymentTerms = quote.PaymentTerms,
                    Notes = quote.Notes,
                    Status = quote.Status,
                    SubmittedAt = quote.SubmittedAt,
                    ItemsCount = quote.Items.Count,
                    Items = quote.Items.Select(i => new QuoteItemDto
                    {
                        Id = i.Id,
                        QuoteId = i.QuoteId,
                        RFQItemId = i.RFQItemId,
                        ItemName = i.RFQItem != null ? i.RFQItem.ItemName : string.Empty,
                        Unit = i.RFQItem != null ? i.RFQItem.Unit : string.Empty,
                        UnitPrice = i.UnitPrice,
                        Quantity = i.Quantity,
                        TotalPrice = i.TotalPrice,
                        TargetPrice = i.RFQItem != null ? i.RFQItem.TargetPrice : 0,
                        Notes = i.Notes
                    }).ToList()
                })
                .ToListAsync();

            return Ok(quotes);
        }

        // POST: api/quotes
        [HttpPost]
        public async Task<ActionResult<QuoteDto>> SubmitQuote([FromBody] CreateQuoteDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var rfq = await _context.RFQs
                .Include(r => r.Items)
                .Include(r => r.InvitedVendors)
                .FirstOrDefaultAsync(r => r.Id == dto.RFQId);

            if (rfq == null)
            {
                return BadRequest(new { message = "Specified RFQ does not exist." });
            }

            var vendor = await _context.Vendors.FirstOrDefaultAsync(v => v.Id == dto.VendorId && !v.IsDeleted);
            if (vendor == null)
            {
                return BadRequest(new { message = "Specified Vendor does not exist or is inactive." });
            }

            var quoteNumber = !string.IsNullOrWhiteSpace(dto.QuoteNumber)
                ? dto.QuoteNumber.Trim()
                : $"Q-{DateTime.UtcNow.Year}-{new Random().Next(1000, 9999)}";

            decimal totalAmount = 0;
            var quote = new Quote
            {
                RFQId = dto.RFQId,
                VendorId = dto.VendorId,
                QuoteNumber = quoteNumber,
                DeliveryDays = dto.DeliveryDays,
                ValidUntil = dto.ValidUntil,
                PaymentTerms = dto.PaymentTerms.Trim(),
                Notes = dto.Notes?.Trim() ?? string.Empty,
                Status = QuoteStatus.Submitted,
                SubmittedAt = DateTime.UtcNow
            };

            foreach (var itemDto in dto.Items)
            {
                var rfqItem = rfq.Items.FirstOrDefault(i => i.Id == itemDto.RFQItemId);
                if (rfqItem == null)
                {
                    return BadRequest(new { message = $"Item ID {itemDto.RFQItemId} does not belong to RFQ {rfq.RFQNumber}." });
                }

                var itemTotal = itemDto.UnitPrice * itemDto.Quantity;
                totalAmount += itemTotal;

                quote.Items.Add(new QuoteItem
                {
                    RFQItemId = itemDto.RFQItemId,
                    UnitPrice = itemDto.UnitPrice,
                    Quantity = itemDto.Quantity,
                    TotalPrice = itemTotal,
                    Notes = itemDto.Notes?.Trim() ?? string.Empty
                });
            }

            quote.TotalAmount = totalAmount;
            _context.Quotes.Add(quote);

            // Update RFQVendor status if invitation exists
            var invitation = rfq.InvitedVendors.FirstOrDefault(iv => iv.VendorId == dto.VendorId);
            if (invitation != null)
            {
                invitation.ResponseStatus = RFQVendorStatus.QuoteSubmitted;
            }
            else
            {
                // If not formally invited, add to invited list as submitted
                rfq.InvitedVendors.Add(new RFQVendor
                {
                    RFQId = rfq.Id,
                    VendorId = dto.VendorId,
                    InvitedAt = DateTime.UtcNow,
                    ResponseStatus = RFQVendorStatus.QuoteSubmitted
                });
            }

            await _context.SaveChangesAsync();

            var result = new QuoteDto
            {
                Id = quote.Id,
                RFQId = quote.RFQId,
                RFQNumber = rfq.RFQNumber,
                RFQTitle = rfq.Title,
                VendorId = vendor.Id,
                VendorName = vendor.CompanyName,
                VendorEmail = vendor.Email,
                VendorRating = vendor.Rating,
                QuoteNumber = quote.QuoteNumber,
                TotalAmount = quote.TotalAmount,
                DeliveryDays = quote.DeliveryDays,
                ValidUntil = quote.ValidUntil,
                PaymentTerms = quote.PaymentTerms,
                Notes = quote.Notes,
                Status = quote.Status,
                SubmittedAt = quote.SubmittedAt,
                ItemsCount = quote.Items.Count
            };

            return CreatedAtAction(nameof(GetQuote), new { id = quote.Id }, result);
        }

        // PUT: api/quotes/5/award
        [HttpPut("{id}/award")]
        public async Task<IActionResult> AwardQuote(int id)
        {
            var quote = await _context.Quotes
                .Include(q => q.RFQ)
                .Include(q => q.Vendor)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quote == null)
            {
                return NotFound(new { message = $"Quote with ID {id} not found." });
            }

            // Set this quote as Awarded
            quote.Status = QuoteStatus.Awarded;

            // Reject all other quotes for this RFQ
            var otherQuotes = await _context.Quotes
                .Where(q => q.RFQId == quote.RFQId && q.Id != id)
                .ToListAsync();

            foreach (var oq in otherQuotes)
            {
                oq.Status = QuoteStatus.Rejected;
            }

            // Update RFQ status to Awarded
            if (quote.RFQ != null)
            {
                quote.RFQ.Status = RFQStatus.Awarded;
                quote.RFQ.UpdatedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = $"Quote {quote.QuoteNumber} awarded to {quote.Vendor?.CompanyName}.",
                awardedQuoteId = quote.Id,
                rfqId = quote.RFQId,
                rfqStatus = quote.RFQ?.Status
            });
        }

        // GET: api/rfq/{rfqId}/comparison
        [HttpGet("/api/rfq/{rfqId}/comparison")]
        public async Task<ActionResult<QuoteComparisonMatrixDto>> GetQuoteComparison(int rfqId)
        {
            var rfq = await _context.RFQs
                .Include(r => r.Items)
                .Include(r => r.Quotes)
                    .ThenInclude(q => q.Vendor)
                .Include(r => r.Quotes)
                    .ThenInclude(q => q.Items)
                .FirstOrDefaultAsync(r => r.Id == rfqId);

            if (rfq == null)
            {
                return NotFound(new { message = $"RFQ with ID {rfqId} not found." });
            }

            var quotes = rfq.Quotes.ToList();
            var items = rfq.Items.ToList();

            var comparisonItems = new List<ComparisonRFQItemDto>();

            foreach (var item in items)
            {
                var lineQuotes = quotes
                    .SelectMany(q => q.Items.Where(qi => qi.RFQItemId == item.Id).Select(qi => new { q.VendorId, qi.UnitPrice }))
                    .ToList();

                decimal lowestPrice = lineQuotes.Any() ? lineQuotes.Min(l => l.UnitPrice) : 0;
                int lowestVendorId = lineQuotes.Any() ? lineQuotes.First(l => l.UnitPrice == lowestPrice).VendorId : 0;

                comparisonItems.Add(new ComparisonRFQItemDto
                {
                    RFQItemId = item.Id,
                    ItemName = item.ItemName,
                    Description = item.Description,
                    Quantity = item.Quantity,
                    Unit = item.Unit,
                    TargetPrice = item.TargetPrice,
                    LowestOfferedUnitPrice = lowestPrice,
                    LowestVendorId = lowestVendorId
                });
            }

            var vendorQuotes = quotes.Select(q => new ComparisonVendorQuoteDto
            {
                QuoteId = q.Id,
                VendorId = q.VendorId,
                VendorName = q.Vendor?.CompanyName ?? string.Empty,
                VendorRating = q.Vendor?.Rating ?? 0,
                QuoteNumber = q.QuoteNumber,
                TotalAmount = q.TotalAmount,
                DeliveryDays = q.DeliveryDays,
                PaymentTerms = q.PaymentTerms,
                Status = q.Status,
                SubmittedAt = q.SubmittedAt,
                LinePrices = items.Select(item =>
                {
                    var qi = q.Items.FirstOrDefault(i => i.RFQItemId == item.Id);
                    var compItem = comparisonItems.FirstOrDefault(ci => ci.RFQItemId == item.Id);
                    var isLowest = qi != null && compItem != null && qi.UnitPrice > 0 && qi.UnitPrice == compItem.LowestOfferedUnitPrice;
                    var variance = (qi != null && item.TargetPrice > 0)
                        ? ((qi.UnitPrice - item.TargetPrice) / item.TargetPrice) * 100
                        : 0;

                    return new ComparisonItemPriceDto
                    {
                        RFQItemId = item.Id,
                        UnitPrice = qi?.UnitPrice ?? 0,
                        Quantity = qi?.Quantity ?? item.Quantity,
                        TotalPrice = qi?.TotalPrice ?? 0,
                        IsLowest = isLowest,
                        VarianceFromTarget = variance
                    };
                }).ToList()
            }).OrderBy(vq => vq.TotalAmount).ToList();

            var bestQuote = vendorQuotes.FirstOrDefault();

            var matrix = new QuoteComparisonMatrixDto
            {
                RFQId = rfq.Id,
                RFQNumber = rfq.RFQNumber,
                RFQTitle = rfq.Title,
                RequiredDate = rfq.RequiredDate,
                RFQStatus = rfq.Status,
                Items = comparisonItems,
                VendorQuotes = vendorQuotes,
                LowestGrandTotal = bestQuote?.TotalAmount ?? 0,
                BestVendorId = bestQuote?.VendorId,
                BestVendorName = bestQuote?.VendorName ?? string.Empty
            };

            return Ok(matrix);
        }
    }
}
