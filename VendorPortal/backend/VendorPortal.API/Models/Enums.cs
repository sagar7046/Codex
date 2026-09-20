namespace VendorPortal.API.Models
{
    public enum VendorStatus
    {
        Active = 1,
        Inactive = 2,
        Blacklisted = 3
    }

    public enum RFQStatus
    {
        Draft = 1,
        Sent = 2,
        Closed = 3,
        Awarded = 4
    }

    public enum QuoteStatus
    {
        Submitted = 1,
        Shortlisted = 2,
        Awarded = 3,
        Rejected = 4
    }

    public enum RFQVendorStatus
    {
        Invited = 1,
        Viewed = 2,
        QuoteSubmitted = 3,
        Declined = 4
    }

    public enum UserRole
    {
        Admin = 1,
        Company = 2,
        Vendor = 3
    }
}
