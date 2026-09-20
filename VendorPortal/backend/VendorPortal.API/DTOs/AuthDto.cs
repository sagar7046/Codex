using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using VendorPortal.API.Models;

namespace VendorPortal.API.DTOs
{
    // ─── Auth DTOs ───────────────────────────────────────────────────────────────

    public class LoginRequest
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;
    }

    public class LoginResponse
    {
        public string Token { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public int UserId { get; set; }
        public int? VendorId { get; set; }
        public DateTime ExpiresAt { get; set; }
    }

    public class RegisterUserRequest
    {
        [Required]
        [MaxLength(150)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(100)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MinLength(6)]
        public string Password { get; set; } = string.Empty;

        [Required]
        public UserRole Role { get; set; }

        /// <summary>Required only when Role == Vendor. Links this login to a vendor record.</summary>
        public int? VendorId { get; set; }
    }

    public class UserDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int? VendorId { get; set; }
        public string VendorName { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? LastLoginAt { get; set; }
    }

    public class UpdateUserRequest
    {
        [MaxLength(150)]
        public string FullName { get; set; } = string.Empty;

        public bool IsActive { get; set; }

        /// <summary>Leave blank to keep existing password.</summary>
        [MinLength(6)]
        public string? NewPassword { get; set; }
    }

    // ─── Public self-registration DTOs ───────────────────────────────────────────

    /// <summary>
    /// Submitted by a vendor company when they self-register.
    /// Creates a Vendor record + an AppUser in one transaction.
    /// </summary>
    public class SelfRegisterVendorRequest
    {
        // ── Account credentials ──────────────────────────────────────────────────
        [Required]
        [MaxLength(100)]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MinLength(6)]
        public string Password { get; set; } = string.Empty;

        [Required]
        [MinLength(6)]
        [Compare(nameof(Password), ErrorMessage = "Passwords do not match.")]
        public string ConfirmPassword { get; set; } = string.Empty;

        // ── Business / Vendor details ────────────────────────────────────────────
        [Required]
        [MaxLength(150)]
        public string CompanyName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string ContactPerson { get; set; } = string.Empty;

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

        [MaxLength(1000)]
        public string Notes { get; set; } = string.Empty;
    }

    /// <summary>
    /// Submitted by a company/plant user when they self-register.
    /// Creates an AppUser with Role=Company and stores company profile details.
    /// </summary>
    public class SelfRegisterCompanyRequest
    {
        // ── Account credentials ──────────────────────────────────────────────────
        [Required]
        [MaxLength(100)]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MinLength(6)]
        public string Password { get; set; } = string.Empty;

        [Required]
        [MinLength(6)]
        [Compare(nameof(Password), ErrorMessage = "Passwords do not match.")]
        public string ConfirmPassword { get; set; } = string.Empty;

        // ── Company profile details ──────────────────────────────────────────────
        [Required]
        [MaxLength(150)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [MaxLength(150)]
        public string CompanyName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string Designation { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string Phone { get; set; } = string.Empty;

        [Required]
        [MaxLength(250)]
        public string CompanyAddress { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string City { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string State { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string GSTNumber { get; set; } = string.Empty;

        [MaxLength(200)]
        public string Industry { get; set; } = string.Empty;
    }

    /// <summary>Response returned after successful self-registration (auto-login).</summary>
    public class RegisterResponse
    {
        public string Token { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public int UserId { get; set; }
        public int? VendorId { get; set; }
        public DateTime ExpiresAt { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}
