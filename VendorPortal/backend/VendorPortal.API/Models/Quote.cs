using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace VendorPortal.API.Models
{
    public class Quote
    {
        public int Id { get; set; }

        public int RFQId { get; set; }

        [ForeignKey(nameof(RFQId))]
        public RFQ? RFQ { get; set; }

        public int VendorId { get; set; }

        [ForeignKey(nameof(VendorId))]
        public Vendor? Vendor { get; set; }

        [Required]
        [MaxLength(50)]
        public string QuoteNumber { get; set; } = string.Empty;

        [Column(TypeName = "decimal(18,2)")]
        public decimal TotalAmount { get; set; }

        public int DeliveryDays { get; set; }

        public DateTime ValidUntil { get; set; }

        [MaxLength(100)]
        public string PaymentTerms { get; set; } = "30 Days Net";

        [MaxLength(1000)]
        public string Notes { get; set; } = string.Empty;

        public QuoteStatus Status { get; set; } = QuoteStatus.Submitted;

        public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;

        public ICollection<QuoteItem> Items { get; set; } = new List<QuoteItem>();
    }
}
