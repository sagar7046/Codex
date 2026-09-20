using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace VendorPortal.API.Models
{
    public class QuoteItem
    {
        public int Id { get; set; }

        public int QuoteId { get; set; }

        [ForeignKey(nameof(QuoteId))]
        [JsonIgnore]
        public Quote? Quote { get; set; }

        public int RFQItemId { get; set; }

        [ForeignKey(nameof(RFQItemId))]
        public RFQItem? RFQItem { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal UnitPrice { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Quantity { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal TotalPrice { get; set; }

        [MaxLength(300)]
        public string Notes { get; set; } = string.Empty;
    }
}
