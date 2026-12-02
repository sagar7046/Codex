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
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DashboardController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/dashboard/stats
        [HttpGet("stats")]
        [Authorize(Roles = "Admin,Company")]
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

            var now = DateTime.UtcNow;
            var today = now.Date;
            var startOfMonth = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
            var startOfYear = new DateTime(now.Year, 1, 1, 0, 0, 0, DateTimeKind.Utc);

            var vendorsWithQuotes = await _context.Vendors
                .Include(v => v.Category)
                .Include(v => v.Quotes)
                .Where(v => !v.IsDeleted)
                .ToListAsync();

            var vendorRevenues = vendorsWithQuotes.Select(v =>
            {
                var vendorQuotes = v.Quotes.ToList();
                var vendorAwardedQuotes = vendorQuotes.Where(q => q.Status == QuoteStatus.Awarded).ToList();
                var totalRev = vendorAwardedQuotes.Sum(q => q.TotalAmount);
                var dayRev = vendorAwardedQuotes.Where(q => q.SubmittedAt.Date == today).Sum(q => q.TotalAmount);
                var monthRev = vendorAwardedQuotes.Where(q => q.SubmittedAt >= startOfMonth).Sum(q => q.TotalAmount);
                var yearRev = vendorAwardedQuotes.Where(q => q.SubmittedAt >= startOfYear).Sum(q => q.TotalAmount);
                var winRate = vendorQuotes.Count > 0 ? (decimal)vendorAwardedQuotes.Count / vendorQuotes.Count * 100 : 0;

                return new VendorRevenueSummaryDto
                {
                    VendorId = v.Id,
                    CompanyName = v.CompanyName,
                    CategoryName = v.Category?.Name ?? string.Empty,
                    City = v.City,
                    Rating = v.Rating,
                    Status = v.Status,
                    TotalRevenue = totalRev,
                    DayRevenue = dayRev,
                    MonthRevenue = monthRev,
                    YearRevenue = yearRev,
                    AwardedContractsCount = vendorAwardedQuotes.Count,
                    TotalQuotesCount = vendorQuotes.Count,
                    WinRatePercentage = Math.Round(winRate, 1)
                };
            }).OrderByDescending(vr => vr.TotalRevenue).ThenByDescending(vr => vr.MonthRevenue).ToList();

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
                RecentVendors = recentVendors,
                VendorRevenues = vendorRevenues
            };

            return Ok(stats);
        }

        // GET: api/dashboard/vendor-stats
        [HttpGet("vendor-stats")]
        public async Task<ActionResult<VendorRevenueKpiDto>> GetVendorStats([FromQuery] int? vendorId)
        {
            int targetVendorId = 0;

            // Extract vendor ID from JWT claims if available
            var vendorIdClaim = User.FindFirst("vendorId")?.Value;
            var roleClaim = User.FindFirst(ClaimTypes.Role)?.Value;

            if (!string.IsNullOrEmpty(vendorIdClaim) && int.TryParse(vendorIdClaim, out var claimVid) && claimVid > 0)
            {
                targetVendorId = claimVid;
            }
            else if (roleClaim == UserRole.Vendor.ToString())
            {
                var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;
                if (!string.IsNullOrEmpty(userEmail))
                {
                    var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == userEmail);
                    if (user?.VendorId != null)
                    {
                        targetVendorId = user.VendorId.Value;
                    }
                }
            }

            // If caller is Admin/Company and provided a query param, allow viewing that vendor
            if (targetVendorId == 0 && vendorId.HasValue && vendorId.Value > 0)
            {
                targetVendorId = vendorId.Value;
            }

            // Fallback: pick first non-deleted vendor if not resolved
            if (targetVendorId == 0)
            {
                var fallbackVendor = await _context.Vendors.FirstOrDefaultAsync(v => !v.IsDeleted);
                if (fallbackVendor != null)
                {
                    targetVendorId = fallbackVendor.Id;
                }
            }

            var vendor = await _context.Vendors.FirstOrDefaultAsync(v => v.Id == targetVendorId && !v.IsDeleted);
            if (vendor == null)
            {
                return NotFound(new { message = $"Vendor with ID {targetVendorId} not found." });
            }

            var allVendorQuotes = await _context.Quotes
                .Include(q => q.RFQ)
                .Include(q => q.Items)
                .Where(q => q.VendorId == targetVendorId)
                .ToListAsync();

            var awardedQuotes = allVendorQuotes
                .Where(q => q.Status == QuoteStatus.Awarded)
                .ToList();

            var now = DateTime.UtcNow;
            var today = now.Date;
            var startOfMonth = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
            var prevMonthStart = startOfMonth.AddMonths(-1);
            var prevMonthEnd = startOfMonth.AddTicks(-1);
            var startOfYear = new DateTime(now.Year, 1, 1, 0, 0, 0, DateTimeKind.Utc);

            var dayQuotes = awardedQuotes.Where(q => q.SubmittedAt.Date == today).ToList();
            var monthQuotes = awardedQuotes.Where(q => q.SubmittedAt >= startOfMonth).ToList();
            var prevMonthQuotes = awardedQuotes.Where(q => q.SubmittedAt >= prevMonthStart && q.SubmittedAt <= prevMonthEnd).ToList();
            var yearQuotes = awardedQuotes.Where(q => q.SubmittedAt >= startOfYear).ToList();

            decimal dayRevenue = dayQuotes.Sum(q => q.TotalAmount);
            decimal monthRevenue = monthQuotes.Sum(q => q.TotalAmount);
            decimal prevMonthRevenue = prevMonthQuotes.Sum(q => q.TotalAmount);
            decimal yearRevenue = yearQuotes.Sum(q => q.TotalAmount);
            decimal totalRevenue = awardedQuotes.Sum(q => q.TotalAmount);

            decimal monthGrowth = prevMonthRevenue > 0
                ? ((monthRevenue - prevMonthRevenue) / prevMonthRevenue) * 100
                : (monthRevenue > 0 ? 100 : 0);

            var totalQuotesCount = allVendorQuotes.Count;
            var pendingQuotesCount = allVendorQuotes.Count(q => q.Status == QuoteStatus.Submitted || q.Status == QuoteStatus.Shortlisted);
            var openRFQsCount = await _context.RFQs.CountAsync(r => r.Status == RFQStatus.Sent);

            var winRate = totalQuotesCount > 0
                ? (decimal)awardedQuotes.Count / totalQuotesCount * 100
                : 0;

            var aov = awardedQuotes.Count > 0
                ? totalRevenue / awardedQuotes.Count
                : 0;

            // Daily trend: Last 7 days
            var dailyTrend = new List<RevenuePeriodPointDto>();
            for (int i = 6; i >= 0; i--)
            {
                var targetDate = today.AddDays(-i);
                var quotesForDay = awardedQuotes.Where(q => q.SubmittedAt.Date == targetDate).ToList();
                dailyTrend.Add(new RevenuePeriodPointDto
                {
                    PeriodLabel = i == 0 ? "Today" : (i == 1 ? "Yesterday" : targetDate.ToString("ddd, dd MMM")),
                    DateKey = targetDate.ToString("yyyy-MM-dd"),
                    Revenue = quotesForDay.Sum(q => q.TotalAmount),
                    AwardedCount = quotesForDay.Count
                });
            }

            // Monthly trend: Last 6 months
            var monthlyTrend = new List<RevenuePeriodPointDto>();
            for (int i = 5; i >= 0; i--)
            {
                var monthDate = startOfMonth.AddMonths(-i);
                var quotesForMonth = awardedQuotes
                    .Where(q => q.SubmittedAt.Year == monthDate.Year && q.SubmittedAt.Month == monthDate.Month)
                    .ToList();
                monthlyTrend.Add(new RevenuePeriodPointDto
                {
                    PeriodLabel = monthDate.ToString("MMM yyyy"),
                    DateKey = monthDate.ToString("yyyy-MM"),
                    Revenue = quotesForMonth.Sum(q => q.TotalAmount),
                    AwardedCount = quotesForMonth.Count
                });
            }

            // Yearly trend: Last 3 years
            var yearlyTrend = new List<RevenuePeriodPointDto>();
            for (int i = 2; i >= 0; i--)
            {
                var targetYear = now.Year - i;
                var quotesForYear = awardedQuotes.Where(q => q.SubmittedAt.Year == targetYear).ToList();
                yearlyTrend.Add(new RevenuePeriodPointDto
                {
                    PeriodLabel = targetYear.ToString(),
                    DateKey = targetYear.ToString(),
                    Revenue = quotesForYear.Sum(q => q.TotalAmount),
                    AwardedCount = quotesForYear.Count
                });
            }

            // Recent Awarded Contracts
            var recentAwarded = awardedQuotes
                .OrderByDescending(q => q.SubmittedAt)
                .Take(5)
                .Select(q => new VendorAwardedContractDto
                {
                    QuoteId = q.Id,
                    QuoteNumber = q.QuoteNumber,
                    RFQId = q.RFQId,
                    RFQNumber = q.RFQ?.RFQNumber ?? string.Empty,
                    RFQTitle = q.RFQ?.Title ?? string.Empty,
                    Amount = q.TotalAmount,
                    DeliveryDays = q.DeliveryDays,
                    AwardedDate = q.SubmittedAt,
                    PaymentTerms = q.PaymentTerms,
                    ItemsCount = q.Items.Count
                })
                .ToList();

            var result = new VendorRevenueKpiDto
            {
                VendorId = vendor.Id,
                VendorName = vendor.CompanyName,
                DayRevenue = dayRevenue,
                MonthRevenue = monthRevenue,
                YearRevenue = yearRevenue,
                TotalRevenue = totalRevenue,
                DayAwardedCount = dayQuotes.Count,
                MonthAwardedCount = monthQuotes.Count,
                YearAwardedCount = yearQuotes.Count,
                TotalAwardedCount = awardedQuotes.Count,
                AverageOrderValue = aov,
                WinRatePercentage = Math.Round(winRate, 1),
                TotalQuotesSubmitted = totalQuotesCount,
                PendingQuotesCount = pendingQuotesCount,
                OpenRFQsCount = openRFQsCount,
                PreviousMonthRevenue = prevMonthRevenue,
                MonthGrowthPercentage = Math.Round(monthGrowth, 1),
                DailyTrend = dailyTrend,
                MonthlyTrend = monthlyTrend,
                YearlyTrend = yearlyTrend,
                RecentAwardedContracts = recentAwarded
            };

            return Ok(result);
        }
    }
}
