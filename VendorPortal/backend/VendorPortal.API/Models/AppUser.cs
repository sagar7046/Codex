using System;

namespace VendorPortal.API.Models
{
    public class AppUser
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        /// <summary>BCrypt hashed password</summary>
        public string PasswordHash { get; set; } = string.Empty;
        public UserRole Role { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? LastLoginAt { get; set; }

        /// <summary>
        /// For Vendor-role users, links to the Vendor record so they see their own data.
        /// Null for Admin and Company roles.
        /// </summary>
        public int? VendorId { get; set; }
        public Vendor? Vendor { get; set; }

        /// <summary>
        /// For Company-role users: stores structured company profile info (name, designation, address, GST, etc.)
        /// collected during self-registration.
        /// </summary>
        public string? CompanyProfile { get; set; }
    }
}
