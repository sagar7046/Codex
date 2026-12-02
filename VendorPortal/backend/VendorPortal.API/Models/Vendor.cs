using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace VendorPortal.API.Models
{
    public class Vendor
    {
        public int Id { get; set; }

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
        [Phone]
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

        public int CategoryId { get; set; }

        [ForeignKey(nameof(CategoryId))]
        public Category? Category { get; set; }

        public VendorStatus Status { get; set; } = VendorStatus.Active;

        [Column(TypeName = "decimal(3,2)")]
        public decimal Rating { get; set; } = 4.0m;

        public DateTime OnboardedAt { get; set; } = DateTime.UtcNow;

        [MaxLength(1000)]
        public string Notes { get; set; } = string.Empty;

        public bool IsDeleted { get; set; } = false;

        [JsonIgnore]
        public ICollection<RFQVendor> RFQVendors { get; set; } = new List<RFQVendor>();

        [JsonIgnore]
        public ICollection<Quote> Quotes { get; set; } = new List<Quote>();

        [JsonIgnore]
        public ICollection<VendorProduct> Products { get; set; } = new List<VendorProduct>();
    }
}
