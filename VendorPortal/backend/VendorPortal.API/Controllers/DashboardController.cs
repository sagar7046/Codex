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
    [Authorize(Roles = "Admin,Company")]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DashboardController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/dashboard/stats
        [HttpGet("stats")]
        public async Task<ActionResult<DashboardStatsDto>> GetStats()
        {
            var totalVendors = await _context.Vendors.CountAsync(v => !v.IsDeleted);
            var activeVendors = await _context.Vendors.CountAsync(v => !v.IsDeleted && v.Status == VendorStatus.Active);

            var totalRFQs = await _context.RFQs.CountAsync();
            var activeRFQs = await _context.RFQs.CountAsync(r => r.Status == RFQStatus.Sent);
            var draftRFQs = await _context.RFQs.CountAsync(r => r.Status == RFQStatus.Draft);
            var closedRFQs = await _context.RFQs.CountAsync(r => r.Status == RFQStatus.Closed);
            var awardedRFQs = await _context.RFQs.CountAsync(r => r.Status == RFQStatus.Awarded);

            var totalQuotes = await _context.Quotes.CountAsync();
            var pendingQuotes = await _context.Quotes.CountAsync(q => q.Status == QuoteStatus.Submitted || q.Status == QuoteStatus.Shortlisted);
            var awardedQuotes = await _context.Quotes.CountAsync(q => q.Status == QuoteStatus.Awarded);

            var awardedProcurementValue = await _context.Quotes
                .Where(q => q.Status == QuoteStatus.Awarded)
                .SumAsync(q => q.TotalAmount);

            var recentRFQs = await _context.RFQs
                .Include(r => r.Quotes)
                .OrderByDescending(r => r.CreatedAt)
                .Take(5)
                .Select(r => new RecentRFQSummaryDto
                {
                    Id = r.Id,
                    RFQNumber = r.RFQNumber,
                    Title = r.Title,
                    Status = r.Status,
                    RequiredDate = r.RequiredDate,
                    QuotesReceived = r.Quotes.Count,
                    CreatedAt = r.CreatedAt
                })
                .ToListAsync();

            var recentVendors = await _context.Vendors
                .Include(v => v.Category)
                .Where(v => !v.IsDeleted)
                .OrderByDescending(v => v.OnboardedAt)
                .Take(5)
                .Select(v => new RecentVendorActivityDto
                {
                    Id = v.Id,
                    CompanyName = v.CompanyName,
                    City = v.City,
                    CategoryName = v.Category != null ? v.Category.Name : string.Empty,
                    Rating = v.Rating,
                    Status = v.Status,
                    OnboardedAt = v.OnboardedAt
                })
                .ToListAsync();

            var stats = new DashboardStatsDto
            {
                TotalVendors = totalVendors,
                ActiveVendors = activeVendors,
                TotalRFQs = totalRFQs,
                ActiveRFQs = activeRFQs,
                DraftRFQs = draftRFQs,
                ClosedRFQs = closedRFQs,
                AwardedRFQs = awardedRFQs,
                TotalQuotes = totalQuotes,
                PendingQuotes = pendingQuotes,
                AwardedQuotes = awardedQuotes,
                TotalProcurementValueAwarded = awardedProcurementValue,
                RecentRFQs = recentRFQs,
                RecentVendors = recentVendors
            };

            return Ok(stats);
        }
    }
}
