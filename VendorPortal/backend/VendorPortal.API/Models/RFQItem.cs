using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace VendorPortal.API.Models
{
    public class RFQItem
    {
        public int Id { get; set; }

        public int RFQId { get; set; }

        [ForeignKey(nameof(RFQId))]
        [JsonIgnore]
        public RFQ? RFQ { get; set; }

        [Required]
        [MaxLength(150)]
        public string ItemName { get; set; } = string.Empty;

        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;

        [Column(TypeName = "decimal(18,2)")]
        public decimal Quantity { get; set; }

        [Required]
        [MaxLength(30)]
        public string Unit { get; set; } = "pcs"; // kg, pcs, litre, set, meter

        [Column(TypeName = "decimal(18,2)")]
        public decimal TargetPrice { get; set; }

        [JsonIgnore]
        public ICollection<QuoteItem> QuoteItems { get; set; } = new List<QuoteItem>();
    }
}
