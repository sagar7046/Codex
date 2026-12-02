using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using VendorPortal.API.Models;

namespace VendorPortal.API.Data
{
    public static class SeedData
    {
        public static void Initialize(AppDbContext context)
        {
            if (context.Categories.Any())
            {
                return; // DB has been seeded
            }

            // 1. Seed Categories (Industrial & Chemical plant oriented)
            var catFasteners = new Category
            {
                Name = "Industrial Fasteners & Hardware",
                Description = "High-tensile bolts, nuts, stud bolts, washers, structural fixings (SS 316, ASTM A193 B7/B8M)",
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            };

            var catGasketsSeals = new Category
            {
                Name = "Gaskets & Mechanical Seals",
                Description = "Spiral wound gaskets, PTFE sheet gaskets, high-pressure pump mechanical seals for ammonia handling",
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            };

            var catValvesPiping = new Category
            {
                Name = "Industrial Valves & Piping Solutions",
                Description = "Cryogenic ball valves, globe valves, check valves, SS piping spools and ASME B16.5 flanges",
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            };

            var catPumpsSafety = new Category
            {
                Name = "Pumps, Compressors & Safety Instruments",
                Description = "Chemical dosing pumps, ammonia gas leak detectors, pressure gauges and safety relief valves",
                CreatedAt = DateTime.UtcNow.AddMonths(-5)
            };

            context.Categories.AddRange(catFasteners, catGasketsSeals, catValvesPiping, catPumpsSafety);
            context.SaveChanges();

            // 2. Seed Vendors (5 verified vendors in Gujarat/Maharashtra industrial corridors)
            var vendor1 = new Vendor
            {
                CompanyName = "Apex Industrial Fasteners Pvt Ltd",
                ContactPerson = "Rajesh Sharma",
                Email = "sales@apexfasteners.com",
                Phone = "+91 98250 12345",
                Address = "Plot 42, GIDC Industrial Estate, Phase 2",
                City = "Vapi",
                State = "Gujarat",
                GSTNumber = "24AAACA1234F1Z8",
                PAN = "AAACA1234F",
                CategoryId = catFasteners.Id,
                Status = VendorStatus.Active,
                Rating = 4.8m,
                OnboardedAt = DateTime.UtcNow.AddMonths(-5),
                Notes = "ISO 9001 certified. Specializes in ASTM A193 B7 high tensile bolts and SS316 fasteners."
            };

            var vendor2 = new Vendor
            {
                CompanyName = "SealTech Engineering Solutions",
                ContactPerson = "Priya Mehta",
                Email = "pmehta@sealtechengg.in",
                Phone = "+91 98795 67890",
                Address = "Shed No. 18, GIDC Chemical Zone",
                City = "Ankleshwar",
                State = "Gujarat",
                GSTNumber = "24AABCS5678K1ZQ",
                PAN = "AABCS5678K",
                CategoryId = catGasketsSeals.Id,
                Status = VendorStatus.Active,
                Rating = 4.6m,
                OnboardedAt = DateTime.UtcNow.AddMonths(-4),
                Notes = "Approved vendor for corrosive chemical fluid seals, ammonia rated PTFE and graphite spiral gaskets."
            };

            var vendor3 = new Vendor
            {
                CompanyName = "Vapi Valve & Flow Controls LLP",
                ContactPerson = "Kiran Patel",
                Email = "kiran@vapivalves.co.in",
                Phone = "+91 94268 45678",
                Address = "104, Morarji Circle, GIDC Area",
                City = "Vapi",
                State = "Gujarat",
                GSTNumber = "24AACCV9012L1ZT",
                PAN = "AACCV9012L",
                CategoryId = catValvesPiping.Id,
                Status = VendorStatus.Active,
                Rating = 4.5m,
                OnboardedAt = DateTime.UtcNow.AddMonths(-4),
                Notes = "Class 150/300/600 SS304/SS316 valves, fire-safe test certified."
            };

            var vendor4 = new Vendor
            {
                CompanyName = "Gujarat Precision Gaskets & Packings",
                ContactPerson = "Anil Desai",
                Email = "contact@gpgaskets.com",
                Phone = "+91 99042 11223",
                Address = "Plot 112, GIDC Industrial Park",
                City = "Surat",
                State = "Gujarat",
                GSTNumber = "24AADCG3344M1Z5",
                PAN = "AADCG3344M",
                CategoryId = catGasketsSeals.Id,
                Status = VendorStatus.Active,
                Rating = 4.2m,
                OnboardedAt = DateTime.UtcNow.AddMonths(-3),
                Notes = "Fast delivery lead time for custom gasket sizing."
            };

            var vendor5 = new Vendor
            {
                CompanyName = "National Heavy Piping & Fittings Corp",
                ContactPerson = "Sunil Joshi",
                Email = "sjoshi@nationalpiping.com",
                Phone = "+91 98200 88990",
                Address = "C-45, TTC Industrial Area, MIDC Pawane",
                City = "Navi Mumbai",
                State = "Maharashtra",
                GSTNumber = "27AAACN7788P1ZR",
                PAN = "AAACN7788P",
                CategoryId = catValvesPiping.Id,
                Status = VendorStatus.Active,
                Rating = 4.7m,
                OnboardedAt = DateTime.UtcNow.AddMonths(-2),
                Notes = "Seamless SS pipe spools, forged flanges, hydro-tested components."
            };

            context.Vendors.AddRange(vendor1, vendor2, vendor3, vendor4, vendor5);
            context.SaveChanges();

            // 3. Seed RFQ 1: Plant Shutdown Overhaul - Mechanical Seals & Spiral Gaskets (Status: Sent / Open for Quotes)
            var rfq1 = new RFQ
            {
                RFQNumber = "RFQ-2024-001",
                Title = "Annual Shutdown Spares: Ammonia Compressor Seals & Gaskets",
                Description = "Replacement parts required for scheduled preventive maintenance shutdown of Ammonia Synthesis & Refrigeration Unit #2 at Vapi Plant.",
                RequiredDate = DateTime.UtcNow.AddDays(25),
                Status = RFQStatus.Sent,
                CreatedAt = DateTime.UtcNow.AddDays(-12),
                UpdatedAt = DateTime.UtcNow.AddDays(-10)
            };

            var rfq1Item1 = new RFQItem
            {
                RFQ = rfq1,
                ItemName = "Spiral Wound Gasket 4\" Class 300 SS316 with Graphite Filler",
                Description = "ASME B16.20 suitable for anhydrous ammonia line, outer/inner ring SS316",
                Quantity = 120,
                Unit = "pcs",
                TargetPrice = 450.00m
            };

            var rfq1Item2 = new RFQItem
            {
                RFQ = rfq1,
                ItemName = "PTFE Envelope Gasket 2\" ANSI 150",
                Description = "Virgin PTFE envelope with non-asbestos insert for ammonia liquid transfer",
                Quantity = 80,
                Unit = "pcs",
                TargetPrice = 280.00m
            };

            var rfq1Item3 = new RFQItem
            {
                RFQ = rfq1,
                ItemName = "Cartridge Mechanical Seal 50mm Shaft (Ammonia Pump)",
                Description = "Silicon Carbide vs Silicon Carbide faces, Kalrez secondary O-rings, API Plan 53A",
                Quantity = 4,
                Unit = "set",
                TargetPrice = 45000.00m
            };

            var rfq1Item4 = new RFQItem
            {
                RFQ = rfq1,
                ItemName = "High-Tensile Stud Bolts M20x150mm ASTM A193 B7 with 2 Nuts A194 2H",
                Description = "Cadmium coated / fluoropolymer coated for corrosion resistance",
                Quantity = 250,
                Unit = "set",
                TargetPrice = 180.00m
            };

            rfq1.Items.Add(rfq1Item1);
            rfq1.Items.Add(rfq1Item2);
            rfq1.Items.Add(rfq1Item3);
            rfq1.Items.Add(rfq1Item4);

            // Invite vendors to RFQ 1
            var rfq1Vendor1 = new RFQVendor { RFQ = rfq1, VendorId = vendor2.Id, InvitedAt = DateTime.UtcNow.AddDays(-11), ResponseStatus = RFQVendorStatus.QuoteSubmitted };
            var rfq1Vendor2 = new RFQVendor { RFQ = rfq1, VendorId = vendor4.Id, InvitedAt = DateTime.UtcNow.AddDays(-11), ResponseStatus = RFQVendorStatus.QuoteSubmitted };
            var rfq1Vendor3 = new RFQVendor { RFQ = rfq1, VendorId = vendor1.Id, InvitedAt = DateTime.UtcNow.AddDays(-11), ResponseStatus = RFQVendorStatus.QuoteSubmitted };

            rfq1.InvitedVendors.Add(rfq1Vendor1);
            rfq1.InvitedVendors.Add(rfq1Vendor2);
            rfq1.InvitedVendors.Add(rfq1Vendor3);

            context.RFQs.Add(rfq1);
            context.SaveChanges();

            // Seed Quotes for RFQ 1
            // Quote 1 from SealTech Engineering Solutions
            var quote1 = new Quote
            {
                RFQId = rfq1.Id,
                VendorId = vendor2.Id,
                QuoteNumber = "ST-Q-2024-889",
                DeliveryDays = 14,
                ValidUntil = DateTime.UtcNow.AddDays(30),
                PaymentTerms = "30 Days Net from Delivery",
                Notes = "All seals and gaskets are 100% helium leak tested. Test certificates with 3.1 EN 10204 provided.",
                Status = QuoteStatus.Awarded,
                SubmittedAt = DateTime.UtcNow.AddDays(-8)
            };

            var q1Item1 = new QuoteItem { RFQItemId = rfq1Item1.Id, UnitPrice = 420.00m, Quantity = 120, TotalPrice = 50400.00m, Notes = "Original Flexitallic equivalent SS316/Graphite" };
            var q1Item2 = new QuoteItem { RFQItemId = rfq1Item2.Id, UnitPrice = 260.00m, Quantity = 80, TotalPrice = 20800.00m, Notes = "Virgin Dupont PTFE envelope" };
            var q1Item3 = new QuoteItem { RFQItemId = rfq1Item3.Id, UnitPrice = 42500.00m, Quantity = 4, TotalPrice = 170000.00m, Notes = "EagleBurgmann design, genuine Kalrez O-rings" };
            var q1Item4 = new QuoteItem { RFQItemId = rfq1Item4.Id, UnitPrice = 195.00m, Quantity = 250, TotalPrice = 48750.00m, Notes = "B7/2H zinc nickel plated" };

            quote1.Items.Add(q1Item1);
            quote1.Items.Add(q1Item2);
            quote1.Items.Add(q1Item3);
            quote1.Items.Add(q1Item4);
            quote1.TotalAmount = 50400.00m + 20800.00m + 170000.00m + 48750.00m; // 289,950.00

            // Quote 2 from Gujarat Precision Gaskets & Packings
            var quote2 = new Quote
            {
                RFQId = rfq1.Id,
                VendorId = vendor4.Id,
                QuoteNumber = "GPG-2024-1102",
                DeliveryDays = 10,
                ValidUntil = DateTime.UtcNow.AddDays(20),
                PaymentTerms = "15 Days Net, 2% cash discount on 7 days",
                Notes = "Ready ex-stock for gaskets. Mechanical seals lead time 10 days.",
                Status = QuoteStatus.Awarded,
                SubmittedAt = DateTime.UtcNow.AddDays(-7)
            };

            var q2Item1 = new QuoteItem { RFQItemId = rfq1Item1.Id, UnitPrice = 410.00m, Quantity = 120, TotalPrice = 49200.00m, Notes = "In-house manufactured ASME B16.20" };
            var q2Item2 = new QuoteItem { RFQItemId = rfq1Item2.Id, UnitPrice = 250.00m, Quantity = 80, TotalPrice = 20000.00m, Notes = "Grade A PTFE" };
            var q2Item3 = new QuoteItem { RFQItemId = rfq1Item3.Id, UnitPrice = 46000.00m, Quantity = 4, TotalPrice = 184000.00m, Notes = "SiC vs SiC cartridge type" };
            var q2Item4 = new QuoteItem { RFQItemId = rfq1Item4.Id, UnitPrice = 190.00m, Quantity = 250, TotalPrice = 47500.00m, Notes = "A193 B7 Studs" };

            quote2.Items.Add(q2Item1);
            quote2.Items.Add(q2Item2);
            quote2.Items.Add(q2Item3);
            quote2.Items.Add(q2Item4);
            quote2.TotalAmount = 49200.00m + 20000.00m + 184000.00m + 47500.00m; // 300,700.00

            // Quote 3 from Apex Industrial Fasteners Pvt Ltd
            var quote3 = new Quote
            {
                RFQId = rfq1.Id,
                VendorId = vendor1.Id,
                QuoteNumber = "AIF-QUO-994",
                DeliveryDays = 7,
                ValidUntil = DateTime.UtcNow.AddDays(45),
                PaymentTerms = "45 Days Net",
                Notes = "Direct manufacturer pricing for stud bolts. Fast delivery within Vapi GIDC.",
                Status = QuoteStatus.Awarded,
                SubmittedAt = DateTime.UtcNow.AddDays(-6)
            };

            var q3Item1 = new QuoteItem { RFQItemId = rfq1Item1.Id, UnitPrice = 435.00m, Quantity = 120, TotalPrice = 52200.00m, Notes = "Sourced from Champion Seals" };
            var q3Item2 = new QuoteItem { RFQItemId = rfq1Item2.Id, UnitPrice = 275.00m, Quantity = 80, TotalPrice = 22000.00m, Notes = "PTFE gasket" };
            var q3Item3 = new QuoteItem { RFQItemId = rfq1Item3.Id, UnitPrice = 44000.00m, Quantity = 4, TotalPrice = 176000.00m, Notes = "OEM spec seal" };
            var q3Item4 = new QuoteItem { RFQItemId = rfq1Item4.Id, UnitPrice = 165.00m, Quantity = 250, TotalPrice = 41250.00m, Notes = "Direct forge ASTM A193 B7, lowest factory price" };

            quote3.Items.Add(q3Item1);
            quote3.Items.Add(q3Item2);
            quote3.Items.Add(q3Item3);
            quote3.Items.Add(q3Item4);
            quote3.TotalAmount = 52200.00m + 22000.00m + 176000.00m + 41250.00m; // 291,450.00

            context.Quotes.AddRange(quote1, quote2, quote3);
            context.SaveChanges();

            // 4. Seed RFQ 2: High Pressure Ammonia Valves & SS Piping (Status: Awarded)
            var rfq2 = new RFQ
            {
                RFQNumber = "RFQ-2024-002",
                Title = "High-Pressure Cryogenic Ammonia Ball Valves & SS316 Piping Spools",
                Description = "Procurement of specialized Class 800 cryogenic ammonia rated valves and seamless SS316 Schedule 80 pipe segments for Synthesis Loop Expansion.",
                RequiredDate = DateTime.UtcNow.AddDays(40),
                Status = RFQStatus.Awarded,
                CreatedAt = DateTime.UtcNow.AddDays(-28),
                UpdatedAt = DateTime.UtcNow.AddDays(-5)
            };

            var rfq2Item1 = new RFQItem
            {
                RFQ = rfq2,
                ItemName = "3-Piece Trunnion Mounted Ball Valve 3\" Class 300 SS316",
                Description = "Extended bonnet for low temp ammonia, fire-safe API 607, flanged RF",
                Quantity = 12,
                Unit = "pcs",
                TargetPrice = 28000.00m
            };

            var rfq2Item2 = new RFQItem
            {
                RFQ = rfq2,
                ItemName = "Seamless Stainless Steel Pipe 3\" Sch 80 ASTM A312 TP316L",
                Description = "6-meter random length, hydrostatic tested, bevel ends",
                Quantity = 30,
                Unit = "pcs",
                TargetPrice = 14500.00m
            };

            var rfq2Item3 = new RFQItem
            {
                RFQ = rfq2,
                ItemName = "SS316 Weld Neck Flange 3\" Class 300 ASME B16.5",
                Description = "Raised face serrated finish, EN 10204 3.1 MTC included",
                Quantity = 40,
                Unit = "pcs",
                TargetPrice = 2200.00m
            };

            rfq2.Items.Add(rfq2Item1);
            rfq2.Items.Add(rfq2Item2);
            rfq2.Items.Add(rfq2Item3);

            var rfq2Vendor1 = new RFQVendor { RFQ = rfq2, VendorId = vendor3.Id, InvitedAt = DateTime.UtcNow.AddDays(-27), ResponseStatus = RFQVendorStatus.QuoteSubmitted };
            var rfq2Vendor2 = new RFQVendor { RFQ = rfq2, VendorId = vendor5.Id, InvitedAt = DateTime.UtcNow.AddDays(-27), ResponseStatus = RFQVendorStatus.QuoteSubmitted };

            rfq2.InvitedVendors.Add(rfq2Vendor1);
            rfq2.InvitedVendors.Add(rfq2Vendor2);

            context.RFQs.Add(rfq2);
            context.SaveChanges();

            // Seed Quotes for RFQ 2 (Winner: Vapi Valve & Flow Controls)
            var quote4 = new Quote
            {
                RFQId = rfq2.Id,
                VendorId = vendor3.Id,
                QuoteNumber = "VV-QUOTE-2024-401",
                DeliveryDays = 21,
                ValidUntil = DateTime.UtcNow.AddDays(60),
                PaymentTerms = "30 Days Net",
                Notes = "Includes Hydro and pneumatic ammonia leak test certificates with Third-Party Inspection (TUV).",
                Status = QuoteStatus.Awarded,
                SubmittedAt = DateTime.UtcNow.AddDays(-20)
            };

            var q4Item1 = new QuoteItem { RFQItemId = rfq2Item1.Id, UnitPrice = 26500.00m, Quantity = 12, TotalPrice = 318000.00m, Notes = "Manufactured in Vapi plant" };
            var q4Item2 = new QuoteItem { RFQItemId = rfq2Item2.Id, UnitPrice = 13800.00m, Quantity = 30, TotalPrice = 414000.00m, Notes = "Jindal seamless TP316L" };
            var q4Item3 = new QuoteItem { RFQItemId = rfq2Item3.Id, UnitPrice = 2050.00m, Quantity = 40, TotalPrice = 82000.00m, Notes = "Forged SS316 WNRF" };

            quote4.Items.Add(q4Item1);
            quote4.Items.Add(q4Item2);
            quote4.Items.Add(q4Item3);
            quote4.TotalAmount = 318000.00m + 414000.00m + 82000.00m; // 814,000.00

            var quote5 = new Quote
            {
                RFQId = rfq2.Id,
                VendorId = vendor5.Id,
                QuoteNumber = "NHP-2024-RFQ-55",
                DeliveryDays = 28,
                ValidUntil = DateTime.UtcNow.AddDays(30),
                PaymentTerms = "45 Days Net",
                Notes = "Includes standard inspection certificate.",
                Status = QuoteStatus.Rejected,
                SubmittedAt = DateTime.UtcNow.AddDays(-19)
            };

            var q5Item1 = new QuoteItem { RFQItemId = rfq2Item1.Id, UnitPrice = 29000.00m, Quantity = 12, TotalPrice = 348000.00m, Notes = "Class 300 Ball Valves" };
            var q5Item2 = new QuoteItem { RFQItemId = rfq2Item2.Id, UnitPrice = 14200.00m, Quantity = 30, TotalPrice = 426000.00m, Notes = "TP316L Seamless Pipe" };
            var q5Item3 = new QuoteItem { RFQItemId = rfq2Item3.Id, UnitPrice = 2150.00m, Quantity = 40, TotalPrice = 86000.00m, Notes = "Forged Flanges" };

            quote5.Items.Add(q5Item1);
            quote5.Items.Add(q5Item2);
            quote5.Items.Add(q5Item3);
            quote5.TotalAmount = 348000.00m + 426000.00m + 86000.00m; // 860,000.00

            context.Quotes.AddRange(quote4, quote5);
            context.SaveChanges();

            // 4b. Seed RFQ 3: High-Tensile Fasteners & Flange Stud Replacement (Awarded to Vendor 1: Apex Industrial Fasteners)
            var rfq3 = new RFQ
            {
                RFQNumber = "RFQ-2024-003",
                Title = "Critical Ammonia Flange High-Tensile B7/2H Studs & SS316 Hex Bolts",
                Description = "Urgent supply of certified stud bolts for synthesis gas reactor head joint replacement.",
                RequiredDate = DateTime.UtcNow.AddDays(15),
                Status = RFQStatus.Awarded,
                CreatedAt = DateTime.UtcNow.AddDays(-10),
                UpdatedAt = DateTime.UtcNow
            };

            var rfq3Item1 = new RFQItem
            {
                RFQ = rfq3,
                ItemName = "Heavy Hex Head Bolt M24x180mm ASTM A193 B7",
                Description = "Phosphated with 2 heavy hex nuts ASTM A194 2H",
                Quantity = 300,
                Unit = "set",
                TargetPrice = 320.00m
            };

            var rfq3Item2 = new RFQItem
            {
                RFQ = rfq3,
                ItemName = "SS316 Hex Nuts M24 Class 8",
                Description = "DIN 934 Stainless steel hex nuts for corrosive lines",
                Quantity = 600,
                Unit = "pcs",
                TargetPrice = 65.00m
            };

            rfq3.Items.Add(rfq3Item1);
            rfq3.Items.Add(rfq3Item2);

            var rfq3Vendor1 = new RFQVendor { RFQ = rfq3, VendorId = vendor1.Id, InvitedAt = DateTime.UtcNow.AddDays(-9), ResponseStatus = RFQVendorStatus.QuoteSubmitted };
            rfq3.InvitedVendors.Add(rfq3Vendor1);

            context.RFQs.Add(rfq3);
            context.SaveChanges();

            var quote6 = new Quote
            {
                RFQId = rfq3.Id,
                VendorId = vendor1.Id,
                QuoteNumber = "AIF-QUO-2025-01",
                DeliveryDays = 5,
                ValidUntil = DateTime.UtcNow.AddDays(30),
                PaymentTerms = "30 Days Net",
                Notes = "Ready ex-stock in Vapi GIDC. Complete test reports enclosed.",
                Status = QuoteStatus.Awarded,
                SubmittedAt = DateTime.UtcNow // Awarded today for Day KPI
            };

            var q6Item1 = new QuoteItem { RFQItemId = rfq3Item1.Id, UnitPrice = 310.00m, Quantity = 300, TotalPrice = 93000.00m, Notes = "In-house manufacturing" };
            var q6Item2 = new QuoteItem { RFQItemId = rfq3Item2.Id, UnitPrice = 60.00m, Quantity = 600, TotalPrice = 36000.00m, Notes = "SS316 high grade" };

            quote6.Items.Add(q6Item1);
            quote6.Items.Add(q6Item2);
            quote6.TotalAmount = 93000.00m + 36000.00m; // 129,000.00

            // Historical awarded quote for Vendor 1 (Earlier this month)
            var quote7 = new Quote
            {
                RFQId = rfq3.Id,
                VendorId = vendor1.Id,
                QuoteNumber = "AIF-QUO-2024-850",
                DeliveryDays = 7,
                ValidUntil = DateTime.UtcNow.AddDays(30),
                PaymentTerms = "30 Days Net",
                Notes = "Previous batch delivery fulfilled.",
                Status = QuoteStatus.Awarded,
                SubmittedAt = DateTime.UtcNow.AddDays(-15) // Earlier this month for Month KPI
            };
            var q7Item1 = new QuoteItem { RFQItemId = rfq3Item1.Id, UnitPrice = 315.00m, Quantity = 500, TotalPrice = 157500.00m, Notes = "Prior batch" };
            quote7.Items.Add(q7Item1);
            quote7.TotalAmount = 157500.00m;

            // Historical awarded quote for Vendor 1 (Earlier this year)
            var quote8 = new Quote
            {
                RFQId = rfq3.Id,
                VendorId = vendor1.Id,
                QuoteNumber = "AIF-QUO-2024-712",
                DeliveryDays = 10,
                ValidUntil = DateTime.UtcNow.AddDays(30),
                PaymentTerms = "30 Days Net",
                Notes = "Quarter 1 maintenance supply.",
                Status = QuoteStatus.Awarded,
                SubmittedAt = DateTime.UtcNow.AddMonths(-2) // Earlier this year for Year KPI
            };
            var q8Item1 = new QuoteItem { RFQItemId = rfq3Item1.Id, UnitPrice = 300.00m, Quantity = 800, TotalPrice = 240000.00m, Notes = "Annual contract tranche" };
            quote8.Items.Add(q8Item1);
            quote8.TotalAmount = 240000.00m;

            context.Quotes.AddRange(quote6, quote7, quote8);
            context.SaveChanges();

            // 4c. Seed Vendor Products Catalog
            var products = new List<VendorProduct>
            {
                // Vendor 1: Apex Industrial Fasteners
                new VendorProduct
                {
                    VendorId = vendor1.Id,
                    Name = "High-Tensile Stud Bolts M20x150mm ASTM A193 B7 with 2 Nuts A194 2H",
                    Sku = "AIF-B7-M20-150",
                    Description = "High-tensile alloy steel stud bolt with 2 heavy hex nuts for high-pressure plant joints.",
                    Category = "Industrial Fasteners & Hardware",
                    UnitPrice = 185.00m,
                    Unit = "set",
                    LeadTimeDays = 5,
                    StockQuantity = 1200,
                    Specifications = "ASTM A193 B7 / A194 2H, Zinc-Nickel plated",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-3)
                },
                new VendorProduct
                {
                    VendorId = vendor1.Id,
                    Name = "Heavy Hex Head Bolt M24x180mm ASTM A193 B7",
                    Sku = "AIF-B7-M24-180",
                    Description = "Cadmium coated heavy hex structural bolt for ammonia plant synthesis tower flange.",
                    Category = "Industrial Fasteners & Hardware",
                    UnitPrice = 310.00m,
                    Unit = "set",
                    LeadTimeDays = 7,
                    StockQuantity = 650,
                    Specifications = "ASTM A193 B7 with A194 2H nuts, Phosphated",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-3)
                },
                new VendorProduct
                {
                    VendorId = vendor1.Id,
                    Name = "Stainless Steel Hex Nut M24 DIN 934 SS316 Class 8",
                    Sku = "AIF-NUT-SS316-M24",
                    Description = "Corrosion resistant stainless steel heavy nut for acidic and saline atmospheres.",
                    Category = "Industrial Fasteners & Hardware",
                    UnitPrice = 62.00m,
                    Unit = "pcs",
                    LeadTimeDays = 3,
                    StockQuantity = 2500,
                    Specifications = "DIN 934, SS316 / AISI 316, passivated",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-2)
                },
                new VendorProduct
                {
                    VendorId = vendor1.Id,
                    Name = "Structural Hardened Washer M20 ASTM F436",
                    Sku = "AIF-WSH-F436-M20",
                    Description = "Through-hardened circular washer for structural bolted joints.",
                    Category = "Industrial Fasteners & Hardware",
                    UnitPrice = 24.00m,
                    Unit = "pcs",
                    LeadTimeDays = 2,
                    StockQuantity = 5000,
                    Specifications = "ASTM F436 Type 1, Black oxide finish",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-2)
                },

                // Vendor 2: SealTech Engineering Solutions
                new VendorProduct
                {
                    VendorId = vendor2.Id,
                    Name = "Spiral Wound Gasket 4\" Class 300 SS316 with Flexible Graphite",
                    Sku = "ST-SWG-300-4SS",
                    Description = "Engineered ASME B16.20 gasket with inner and outer centering rings for anhydrous ammonia line.",
                    Category = "Gaskets & Mechanical Seals",
                    UnitPrice = 420.00m,
                    Unit = "pcs",
                    LeadTimeDays = 10,
                    StockQuantity = 400,
                    Specifications = "ASME B16.20, SS316/Graphite, ANSI 300#",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-4)
                },
                new VendorProduct
                {
                    VendorId = vendor2.Id,
                    Name = "Virgin PTFE Envelope Gasket 2\" ANSI Class 150",
                    Sku = "ST-PTFE-150-2IN",
                    Description = "Pure Teflon envelope gasket with compressed non-asbestos fiber core.",
                    Category = "Gaskets & Mechanical Seals",
                    UnitPrice = 260.00m,
                    Unit = "pcs",
                    LeadTimeDays = 5,
                    StockQuantity = 300,
                    Specifications = "Virgin Dupont PTFE with CNAF insert, ANSI 150#",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-3)
                },
                new VendorProduct
                {
                    VendorId = vendor2.Id,
                    Name = "Cartridge Mechanical Seal 50mm Shaft Ammonia Service",
                    Sku = "ST-MS-50MM-CARTRIDGE",
                    Description = "Heavy duty cartridge seal with Silicon Carbide vs Silicon Carbide faces and Kalrez secondary O-rings.",
                    Category = "Gaskets & Mechanical Seals",
                    UnitPrice = 42500.00m,
                    Unit = "set",
                    LeadTimeDays = 14,
                    StockQuantity = 15,
                    Specifications = "API Plan 53A, SiC/SiC faces, Kalrez 6375 O-rings",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-3)
                },
                new VendorProduct
                {
                    VendorId = vendor2.Id,
                    Name = "Graphite Sheet Gasket 3mm Reinforced with Tanged SS316",
                    Sku = "ST-GSG-3MM-150",
                    Description = "High temperature expanded flexible graphite sheet with tanged stainless steel core.",
                    Category = "Gaskets & Mechanical Seals",
                    UnitPrice = 550.00m,
                    Unit = "pcs",
                    LeadTimeDays = 4,
                    StockQuantity = 180,
                    Specifications = "Max temp 550°C, SS316 0.1mm insert, 3mm thickness",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-2)
                },

                // Vendor 3: Vapi Valve & Flow Controls LLP
                new VendorProduct
                {
                    VendorId = vendor3.Id,
                    Name = "3-Piece Trunnion Mounted Ball Valve 3\" Class 300 SS316",
                    Sku = "VV-BV-3IN-300-SS",
                    Description = "Cryogenic ammonia rated ball valve, fire-safe API 607 with extended stem bonnet.",
                    Category = "Industrial Valves & Piping Solutions",
                    UnitPrice = 26500.00m,
                    Unit = "pcs",
                    LeadTimeDays = 21,
                    StockQuantity = 25,
                    Specifications = "API 6D, API 607, Class 300 RF, CF8M Body",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-4)
                },
                new VendorProduct
                {
                    VendorId = vendor3.Id,
                    Name = "Seamless Stainless Steel Pipe 3\" Sch 80 ASTM A312 TP316L",
                    Sku = "VV-PIPE-3IN-SCH80",
                    Description = "6-meter lengths seamless pipe, hydrostatic and eddy current tested.",
                    Category = "Industrial Valves & Piping Solutions",
                    UnitPrice = 13800.00m,
                    Unit = "pcs",
                    LeadTimeDays = 15,
                    StockQuantity = 60,
                    Specifications = "ASTM A312 TP316L, 3\" NB, Sch 80, Beveled Ends",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-3)
                },
                new VendorProduct
                {
                    VendorId = vendor3.Id,
                    Name = "SS316 Weld Neck Flange 3\" Class 300 ASME B16.5",
                    Sku = "VV-WNF-3IN-300",
                    Description = "Raised face serrated finish forged flange with 3.1 mill test certificate.",
                    Category = "Industrial Valves & Piping Solutions",
                    UnitPrice = 2050.00m,
                    Unit = "pcs",
                    LeadTimeDays = 7,
                    StockQuantity = 120,
                    Specifications = "ASME B16.5, ASTM A182 F316L, Class 300#",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-2)
                },

                // Vendor 4: Gujarat Precision Gaskets & Packings
                new VendorProduct
                {
                    VendorId = vendor4.Id,
                    Name = "Expanded PTFE Joint Sealant Tape 15mm x 5mm x 10m",
                    Sku = "GPG-PTFE-TAPE-15X5",
                    Description = "100% expanded multidirectional PTFE fluoropolymer gasket tape with self-adhesive strip.",
                    Category = "Gaskets & Mechanical Seals",
                    UnitPrice = 1450.00m,
                    Unit = "roll",
                    LeadTimeDays = 3,
                    StockQuantity = 80,
                    Specifications = "100% pure ePTFE, pH 0-14, -240°C to +260°C",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-2)
                },

                // Vendor 5: National Heavy Piping & Fittings Corp
                new VendorProduct
                {
                    VendorId = vendor5.Id,
                    Name = "High-Pressure Needle Valve 1/2\" NPT Class 6000 SS316",
                    Sku = "NHP-NV-12NPT-6000",
                    Description = "Instrument isolation needle valve rated for 6000 PSI with panel mount option.",
                    Category = "Industrial Valves & Piping Solutions",
                    UnitPrice = 4800.00m,
                    Unit = "pcs",
                    LeadTimeDays = 10,
                    StockQuantity = 45,
                    Specifications = "ASTM A479 SS316, 6000 PSI, 1/2\" NPT Female",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddMonths(-2)
                }
            };

            context.Products.AddRange(products);
            context.SaveChanges();

            // 5. Seed Default Users (one per role)
            // Passwords are BCrypt hashed. Plain-text for dev:
            //   admin@vendorportal.com  / Admin@123
            //   purchase@ammoniaunit.com / Company@123
            //   sales@apexfasteners.com  / Vendor@123  (linked to vendor1)
            //   pmehta@sealtechengg.in   / Vendor@123  (linked to vendor2)
            //   kiran@vapivalves.co.in   / Vendor@123  (linked to vendor3)

            var adminUser = new AppUser
            {
                FullName = "System Administrator",
                Email = "admin@vendorportal.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Role = UserRole.Admin,
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-6)
            };

            var companyUser = new AppUser
            {
                FullName = "Plant Purchase Officer",
                Email = "purchase@ammoniaunit.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Company@123"),
                Role = UserRole.Company,
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-5)
            };

            var vendorUser1 = new AppUser
            {
                FullName = vendor1.ContactPerson,
                Email = vendor1.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Vendor@123"),
                Role = UserRole.Vendor,
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-4),
                VendorId = vendor1.Id
            };

            var vendorUser2 = new AppUser
            {
                FullName = vendor2.ContactPerson,
                Email = vendor2.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Vendor@123"),
                Role = UserRole.Vendor,
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-4),
                VendorId = vendor2.Id
            };

            var vendorUser3 = new AppUser
            {
                FullName = vendor3.ContactPerson,
                Email = vendor3.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Vendor@123"),
                Role = UserRole.Vendor,
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddMonths(-4),
                VendorId = vendor3.Id
            };

            context.Users.AddRange(adminUser, companyUser, vendorUser1, vendorUser2, vendorUser3);
            context.SaveChanges();
        }
    }
}
