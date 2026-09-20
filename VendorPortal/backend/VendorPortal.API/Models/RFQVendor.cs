using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace VendorPortal.API.Models
{
    public class RFQVendor
    {
        public int Id { get; set; }

        public int RFQId { get; set; }

        [ForeignKey(nameof(RFQId))]
        [JsonIgnore]
        public RFQ? RFQ { get; set; }

        public int VendorId { get; set; }

        [ForeignKey(nameof(VendorId))]
        public Vendor? Vendor { get; set; }

        public DateTime InvitedAt { get; set; } = DateTime.UtcNow;

        public RFQVendorStatus ResponseStatus { get; set; } = RFQVendorStatus.Invited;
    }
}
