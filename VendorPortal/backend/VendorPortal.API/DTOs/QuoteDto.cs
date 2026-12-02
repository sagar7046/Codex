using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using VendorPortal.API.Models;

namespace VendorPortal.API.DTOs
{
    public class QuoteDto
    {
        public int Id { get; set; }
        public int RFQId { get; set; }
        public string RFQNumber { get; set; } = string.Empty;
        public string RFQTitle { get; set; } = string.Empty;
        public int VendorId { get; set; }
        public string VendorName { get; set; } = string.Empty;
        public string VendorEmail { get; set; } = string.Empty;
        public decimal VendorRating { get; set; }
        public string QuoteNumber { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public int DeliveryDays { get; set; }
        public DateTime ValidUntil { get; set; }
        public string PaymentTerms { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
        public QuoteStatus Status { get; set; }
        public DateTime SubmittedAt { get; set; }
        public int ItemsCount { get; set; }
    }

    public class QuoteSummaryDto
    {
        public int Id { get; set; }
        public int VendorId { get; set; }
        public string VendorName { get; set; } = string.Empty;
        public decimal VendorRating { get; set; }
        public string QuoteNumber { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public int DeliveryDays { get; set; }
        public DateTime ValidUntil { get; set; }
        public string PaymentTerms { get; set; } = string.Empty;
        public QuoteStatus Status { get; set; }
        public DateTime SubmittedAt { get; set; }
    }

    public class QuoteDetailDto : QuoteDto
    {
        public List<QuoteItemDto> Items { get; set; } = new();
    }

    public class QuoteItemDto
    {
        public int Id { get; set; }
        public int QuoteId { get; set; }
        public int RFQItemId { get; set; }
        public string ItemName { get; set; } = string.Empty;
        public string Unit { get; set; } = string.Empty;
        public decimal UnitPrice { get; set; }
        public decimal Quantity { get; set; }
        public decimal TotalPrice { get; set; }
        public decimal TargetPrice { get; set; }
        public decimal VariancePercentage => TargetPrice > 0 ? ((UnitPrice - TargetPrice) / TargetPrice) * 100 : 0;
        public string Notes { get; set; } = string.Empty;
    }

    public class CreateQuoteDto
    {
        [Required]
        public int RFQId { get; set; }

        [Required]
        public int VendorId { get; set; }

        [MaxLength(50)]
        public string? QuoteNumber { get; set; }

        [Required]
        [Range(1, 365, ErrorMessage = "Delivery days must be at least 1")]
        public int DeliveryDays { get; set; }

        [Required]
        public DateTime ValidUntil { get; set; }

        [Required]
        [MaxLength(100)]
        public string PaymentTerms { get; set; } = "30 Days Net";

        [MaxLength(1000)]
        public string Notes { get; set; } = string.Empty;

        [Required]
        [MinLength(1, ErrorMessage = "At least one item quote is required")]
        public List<CreateQuoteItemDto> Items { get; set; } = new();
    }

    public class CreateQuoteItemDto
    {
        [Required]
        public int RFQItemId { get; set; }

        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Unit price must be greater than 0")]
        public decimal UnitPrice { get; set; }

        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Quantity must be greater than 0")]
        public decimal Quantity { get; set; }

        [MaxLength(300)]
        public string Notes { get; set; } = string.Empty;
    }

    public class QuoteComparisonMatrixDto
    {
        public int RFQId { get; set; }
        public string RFQNumber { get; set; } = string.Empty;
        public string RFQTitle { get; set; } = string.Empty;
        public DateTime RequiredDate { get; set; }
        public RFQStatus RFQStatus { get; set; }
        public List<ComparisonRFQItemDto> Items { get; set; } = new();
        public List<ComparisonVendorQuoteDto> VendorQuotes { get; set; } = new();
        public decimal LowestGrandTotal { get; set; }
        public int? BestVendorId { get; set; }
        public string BestVendorName { get; set; } = string.Empty;
    }

    public class ComparisonRFQItemDto
    {
        public int RFQItemId { get; set; }
        public string ItemName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
        public string Unit { get; set; } = string.Empty;
        public decimal TargetPrice { get; set; }
        public decimal LowestOfferedUnitPrice { get; set; }
        public int LowestVendorId { get; set; }
    }

    public class ComparisonVendorQuoteDto
    {
        public int QuoteId { get; set; }
        public int VendorId { get; set; }
        public string VendorName { get; set; } = string.Empty;
        public decimal VendorRating { get; set; }
        public string QuoteNumber { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public int DeliveryDays { get; set; }
        public string PaymentTerms { get; set; } = string.Empty;
        public QuoteStatus Status { get; set; }
        public DateTime SubmittedAt { get; set; }
        public List<ComparisonItemPriceDto> LinePrices { get; set; } = new();
    }

    public class ComparisonItemPriceDto
    {
        public int RFQItemId { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal Quantity { get; set; }
        public decimal TotalPrice { get; set; }
        public bool IsLowest { get; set; }
        public decimal VarianceFromTarget { get; set; }
    }

    public class DashboardStatsDto
    {
        public int TotalVendors { get; set; }
        public int ActiveVendors { get; set; }
        public int TotalRFQs { get; set; }
        public int ActiveRFQs { get; set; }
        public int DraftRFQs { get; set; }
        public int ClosedRFQs { get; set; }
        public int AwardedRFQs { get; set; }
        public int TotalQuotes { get; set; }
        public int PendingQuotes { get; set; }
        public int AwardedQuotes { get; set; }
        public decimal TotalProcurementValueAwarded { get; set; }
        public List<RecentRFQSummaryDto> RecentRFQs { get; set; } = new();
        public List<RecentVendorActivityDto> RecentVendors { get; set; } = new();
        public List<VendorRevenueSummaryDto> VendorRevenues { get; set; } = new();
    }

    public class VendorRevenueSummaryDto
    {
        public int VendorId { get; set; }
        public string CompanyName { get; set; } = string.Empty;
        public string CategoryName { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public decimal Rating { get; set; }
        public VendorStatus Status { get; set; }
        public decimal TotalRevenue { get; set; }
        public decimal DayRevenue { get; set; }
        public decimal MonthRevenue { get; set; }
        public decimal YearRevenue { get; set; }
        public int AwardedContractsCount { get; set; }
        public int TotalQuotesCount { get; set; }
        public decimal WinRatePercentage { get; set; }
    }

    public class RecentRFQSummaryDto
    {
        public int Id { get; set; }
        public string RFQNumber { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public RFQStatus Status { get; set; }
        public DateTime RequiredDate { get; set; }
        public int QuotesReceived { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class RecentVendorActivityDto
    {
        public int Id { get; set; }
        public string CompanyName { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string CategoryName { get; set; } = string.Empty;
        public decimal Rating { get; set; }
        public VendorStatus Status { get; set; }
        public DateTime OnboardedAt { get; set; }
    }

    public class VendorRevenueKpiDto
    {
        public int VendorId { get; set; }
        public string VendorName { get; set; } = string.Empty;

        // Core Revenue KPIs: Day, Month, Year, and Total
        public decimal DayRevenue { get; set; }
        public decimal MonthRevenue { get; set; }
        public decimal YearRevenue { get; set; }
        public decimal TotalRevenue { get; set; }

        // Contract Counts
        public int DayAwardedCount { get; set; }
        public int MonthAwardedCount { get; set; }
        public int YearAwardedCount { get; set; }
        public int TotalAwardedCount { get; set; }

        // Performance & Quote Metrics
        public decimal AverageOrderValue { get; set; }
        public decimal WinRatePercentage { get; set; }
        public int TotalQuotesSubmitted { get; set; }
        public int PendingQuotesCount { get; set; }
        public int OpenRFQsCount { get; set; }

        // Comparison & Growth
        public decimal PreviousMonthRevenue { get; set; }
        public decimal MonthGrowthPercentage { get; set; }

        // Trend Series
        public List<RevenuePeriodPointDto> DailyTrend { get; set; } = new();
        public List<RevenuePeriodPointDto> MonthlyTrend { get; set; } = new();
        public List<RevenuePeriodPointDto> YearlyTrend { get; set; } = new();

        // Recent Awarded Contracts
        public List<VendorAwardedContractDto> RecentAwardedContracts { get; set; } = new();
    }

    public class RevenuePeriodPointDto
    {
        public string PeriodLabel { get; set; } = string.Empty;
        public string DateKey { get; set; } = string.Empty;
        public decimal Revenue { get; set; }
        public int AwardedCount { get; set; }
    }

    public class VendorAwardedContractDto
    {
        public int QuoteId { get; set; }
        public string QuoteNumber { get; set; } = string.Empty;
        public int RFQId { get; set; }
        public string RFQNumber { get; set; } = string.Empty;
        public string RFQTitle { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public int DeliveryDays { get; set; }
        public DateTime AwardedDate { get; set; }
        public string PaymentTerms { get; set; } = string.Empty;
        public int ItemsCount { get; set; }
    }
}
