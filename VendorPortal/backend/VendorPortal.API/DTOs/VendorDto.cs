using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using VendorPortal.API.Models;

namespace VendorPortal.API.DTOs
{
    public class CategoryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public int VendorCount { get; set; }
    }

    public class CreateCategoryDto
    {
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;
    }

    public class VendorDto
    {
        public int Id { get; set; }
        public string CompanyName { get; set; } = string.Empty;
        public string ContactPerson { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public string GSTNumber { get; set; } = string.Empty;
        public string PAN { get; set; } = string.Empty;
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public VendorStatus Status { get; set; }
        public decimal Rating { get; set; }
        public DateTime OnboardedAt { get; set; }
        public string Notes { get; set; } = string.Empty;
        public int TotalQuotesSubmitted { get; set; }
        public int TotalQuotesAwarded { get; set; }
    }

    public class VendorDetailDto : VendorDto
    {
        public List<VendorQuoteHistoryDto> QuoteHistory { get; set; } = new();
    }

    public class VendorQuoteHistoryDto
    {
        public int QuoteId { get; set; }
        public string QuoteNumber { get; set; } = string.Empty;
        public int RFQId { get; set; }
        public string RFQNumber { get; set; } = string.Empty;
        public string RFQTitle { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public int DeliveryDays { get; set; }
        public QuoteStatus Status { get; set; }
        public DateTime SubmittedAt { get; set; }
    }

    public class CreateVendorDto
    {
        [Required]
        [MaxLength(150)]
        public string CompanyName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string ContactPerson { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(100)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string Phone { get; set; } = string.Empty;

        [Required]
        [MaxLength(250)]
        public string Address { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string City { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string State { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string GSTNumber { get; set; } = string.Empty;

        [Required]
        [MaxLength(15)]
        public string PAN { get; set; } = string.Empty;

        [Required]
        public int CategoryId { get; set; }

        public VendorStatus Status { get; set; } = VendorStatus.Active;

        [Range(1.0, 5.0)]
        public decimal Rating { get; set; } = 4.0m;

        [MaxLength(1000)]
        public string Notes { get; set; } = string.Empty;
    }

    public class UpdateVendorDto : CreateVendorDto
    {
    }
}
