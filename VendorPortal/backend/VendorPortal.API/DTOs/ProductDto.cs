using System;
using System.ComponentModel.DataAnnotations;

namespace VendorPortal.API.DTOs
{
    public class ProductDto
    {
        public int Id { get; set; }
        public int VendorId { get; set; }
        public string VendorName { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Sku { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal UnitPrice { get; set; }
        public string Unit { get; set; } = "pcs";
        public int LeadTimeDays { get; set; }
        public int StockQuantity { get; set; }
        public string Specifications { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class CreateProductDto
    {
        public int? VendorId { get; set; }

        [Required]
        [MaxLength(150)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(50)]
        public string Sku { get; set; } = string.Empty;

        [MaxLength(1000)]
        public string Description { get; set; } = string.Empty;

        [MaxLength(100)]
        public string Category { get; set; } = string.Empty;

        [Range(0, double.MaxValue, ErrorMessage = "Price must be non-negative")]
        public decimal UnitPrice { get; set; }

        [MaxLength(30)]
        public string Unit { get; set; } = "pcs";

        [Range(0, 365, ErrorMessage = "Lead time days must be between 0 and 365")]
        public int LeadTimeDays { get; set; } = 7;

        [Range(0, int.MaxValue, ErrorMessage = "Stock quantity cannot be negative")]
        public int StockQuantity { get; set; } = 0;

        [MaxLength(200)]
        public string Specifications { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;
    }

    public class UpdateProductDto : CreateProductDto
    {
    }
}
