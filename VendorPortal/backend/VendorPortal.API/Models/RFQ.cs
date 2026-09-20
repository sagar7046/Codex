using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace VendorPortal.API.Models
{
    public class RFQ
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string RFQNumber { get; set; } = string.Empty;

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        public DateTime RequiredDate { get; set; }

        public RFQStatus Status { get; set; } = RFQStatus.Draft;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        public ICollection<RFQItem> Items { get; set; } = new List<RFQItem>();

        public ICollection<RFQVendor> InvitedVendors { get; set; } = new List<RFQVendor>();

        public ICollection<Quote> Quotes { get; set; } = new List<Quote>();
    }
}
