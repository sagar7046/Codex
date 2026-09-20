using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using VendorPortal.API.Models;

namespace VendorPortal.API.DTOs
{
    public class RFQDto
    {
        public int Id { get; set; }
        public string RFQNumber { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime RequiredDate { get; set; }
        public RFQStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public int ItemsCount { get; set; }
        public int InvitedVendorsCount { get; set; }
        public int QuotesCount { get; set; }
        public decimal TotalTargetPrice { get; set; }
    }

    public class RFQDetailDto : RFQDto
    {
        public List<RFQItemDto> Items { get; set; } = new();
        public List<RFQVendorDto> InvitedVendors { get; set; } = new();
        public List<QuoteSummaryDto> Quotes { get; set; } = new();
    }

    public class RFQItemDto
    {
        public int Id { get; set; }
        public int RFQId { get; set; }
        public string ItemName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
        public string Unit { get; set; } = "pcs";
        public decimal TargetPrice { get; set; }
        public decimal LineTotal => Quantity * TargetPrice;
    }

    public class CreateRFQItemDto
    {
        [Required]
        [MaxLength(150)]
        public string ItemName { get; set; } = string.Empty;

        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Quantity must be greater than 0")]
        public decimal Quantity { get; set; }

        [Required]
        [MaxLength(30)]
        public string Unit { get; set; } = "pcs";

        [Range(0, double.MaxValue)]
        public decimal TargetPrice { get; set; }
    }

    public class RFQVendorDto
    {
        public int Id { get; set; }
        public int VendorId { get; set; }
        public string VendorName { get; set; } = string.Empty;
        public string ContactPerson { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public decimal Rating { get; set; }
        public DateTime InvitedAt { get; set; }
        public RFQVendorStatus ResponseStatus { get; set; }
        public bool HasSubmittedQuote { get; set; }
        public int? QuoteId { get; set; }
    }

    public class CreateRFQDto
    {
        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        public DateTime RequiredDate { get; set; }

        [Required]
        [MinLength(1, ErrorMessage = "At least one item is required in the RFQ")]
        public List<CreateRFQItemDto> Items { get; set; } = new();

        public List<int> InvitedVendorIds { get; set; } = new();
    }

    public class UpdateRFQDto
    {
        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        public DateTime RequiredDate { get; set; }

        public RFQStatus Status { get; set; }

        public List<CreateRFQItemDto> Items { get; set; } = new();

        public List<int> InvitedVendorIds { get; set; } = new();
    }

    public class SendRFQRequestDto
    {
        [Required]
        [MinLength(1, ErrorMessage = "Please select at least one vendor")]
        public List<int> VendorIds { get; set; } = new();
    }
}
