using Microsoft.EntityFrameworkCore;
using VendorPortal.API.Models;

namespace VendorPortal.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Category> Categories => Set<Category>();
        public DbSet<Vendor> Vendors => Set<Vendor>();
        public DbSet<RFQ> RFQs => Set<RFQ>();
        public DbSet<RFQItem> RFQItems => Set<RFQItem>();
        public DbSet<RFQVendor> RFQVendors => Set<RFQVendor>();
        public DbSet<Quote> Quotes => Set<Quote>();
        public DbSet<QuoteItem> QuoteItems => Set<QuoteItem>();
        public DbSet<AppUser> Users => Set<AppUser>();
        public DbSet<VendorProduct> Products => Set<VendorProduct>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Category configuration
            modelBuilder.Entity<Category>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            });

            // Vendor configuration
            modelBuilder.Entity<Vendor>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.CompanyName).IsRequired().HasMaxLength(150);
                entity.Property(e => e.Email).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Phone).IsRequired().HasMaxLength(20);
                entity.Property(e => e.GSTNumber).IsRequired().HasMaxLength(20);
                entity.Property(e => e.PAN).IsRequired().HasMaxLength(15);
                entity.Property(e => e.Rating).HasColumnType("decimal(3,2)");

                entity.HasOne(e => e.Category)
                      .WithMany(c => c.Vendors)
                      .HasForeignKey(e => e.CategoryId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            // RFQ configuration
            modelBuilder.Entity<RFQ>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.RFQNumber).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Title).IsRequired().HasMaxLength(200);

                entity.HasMany(e => e.Items)
                      .WithOne(i => i.RFQ)
                      .HasForeignKey(i => i.RFQId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(e => e.InvitedVendors)
                      .WithOne(iv => iv.RFQ)
                      .HasForeignKey(iv => iv.RFQId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(e => e.Quotes)
                      .WithOne(q => q.RFQ)
                      .HasForeignKey(q => q.RFQId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // RFQItem configuration
            modelBuilder.Entity<RFQItem>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Quantity).HasColumnType("decimal(18,2)");
                entity.Property(e => e.TargetPrice).HasColumnType("decimal(18,2)");
            });

            // RFQVendor configuration
            modelBuilder.Entity<RFQVendor>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.Vendor)
                      .WithMany(v => v.RFQVendors)
                      .HasForeignKey(e => e.VendorId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            // Quote configuration
            modelBuilder.Entity<Quote>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.QuoteNumber).IsRequired().HasMaxLength(50);
                entity.Property(e => e.TotalAmount).HasColumnType("decimal(18,2)");

                entity.HasOne(e => e.Vendor)
                      .WithMany(v => v.Quotes)
                      .HasForeignKey(e => e.VendorId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasMany(e => e.Items)
                      .WithOne(i => i.Quote)
                      .HasForeignKey(i => i.QuoteId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // QuoteItem configuration
            modelBuilder.Entity<QuoteItem>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.UnitPrice).HasColumnType("decimal(18,2)");
                entity.Property(e => e.Quantity).HasColumnType("decimal(18,2)");
                entity.Property(e => e.TotalPrice).HasColumnType("decimal(18,2)");

                entity.HasOne(e => e.RFQItem)
                      .WithMany(ri => ri.QuoteItems)
                      .HasForeignKey(e => e.RFQItemId)
                      .OnDelete(DeleteBehavior.Restrict);
            });
            // AppUser configuration
            modelBuilder.Entity<AppUser>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Email).IsRequired().HasMaxLength(100);
                entity.HasIndex(e => e.Email).IsUnique();
                entity.Property(e => e.FullName).IsRequired().HasMaxLength(150);
                entity.Property(e => e.PasswordHash).IsRequired();

                entity.HasOne(e => e.Vendor)
                      .WithMany()
                      .HasForeignKey(e => e.VendorId)
                      .OnDelete(DeleteBehavior.SetNull)
                      .IsRequired(false);

                entity.Property(e => e.CompanyProfile).HasMaxLength(2000).IsRequired(false);
            });

            // VendorProduct configuration
            modelBuilder.Entity<VendorProduct>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(150);
                entity.Property(e => e.Sku).HasMaxLength(50);
                entity.Property(e => e.Category).HasMaxLength(100);
                entity.Property(e => e.Specifications).HasMaxLength(200);
                entity.Property(e => e.UnitPrice).HasColumnType("decimal(18,2)");

                entity.HasOne(e => e.Vendor)
                      .WithMany(v => v.Products)
                      .HasForeignKey(e => e.VendorId)
                      .OnDelete(DeleteBehavior.Cascade);
            });
        }
    }
}
