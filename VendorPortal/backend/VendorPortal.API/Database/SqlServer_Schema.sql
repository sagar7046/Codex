CREATE TABLE [Categories] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(100) NOT NULL,
    [Description] nvarchar(500) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Categories] PRIMARY KEY ([Id])
);
GO


CREATE TABLE [RFQs] (
    [Id] int NOT NULL IDENTITY,
    [RFQNumber] nvarchar(50) NOT NULL,
    [Title] nvarchar(200) NOT NULL,
    [Description] nvarchar(2000) NOT NULL,
    [RequiredDate] datetime2 NOT NULL,
    [Status] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_RFQs] PRIMARY KEY ([Id])
);
GO


CREATE TABLE [Vendors] (
    [Id] int NOT NULL IDENTITY,
    [CompanyName] nvarchar(150) NOT NULL,
    [ContactPerson] nvarchar(100) NOT NULL,
    [Email] nvarchar(100) NOT NULL,
    [Phone] nvarchar(20) NOT NULL,
    [Address] nvarchar(250) NOT NULL,
    [City] nvarchar(100) NOT NULL,
    [State] nvarchar(100) NOT NULL,
    [GSTNumber] nvarchar(20) NOT NULL,
    [PAN] nvarchar(15) NOT NULL,
    [CategoryId] int NOT NULL,
    [Status] int NOT NULL,
    [Rating] decimal(3,2) NOT NULL,
    [OnboardedAt] datetime2 NOT NULL,
    [Notes] nvarchar(1000) NOT NULL,
    [IsDeleted] bit NOT NULL,
    CONSTRAINT [PK_Vendors] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Vendors_Categories_CategoryId] FOREIGN KEY ([CategoryId]) REFERENCES [Categories] ([Id]) ON DELETE NO ACTION
);
GO


CREATE TABLE [RFQItems] (
    [Id] int NOT NULL IDENTITY,
    [RFQId] int NOT NULL,
    [ItemName] nvarchar(150) NOT NULL,
    [Description] nvarchar(500) NOT NULL,
    [Quantity] decimal(18,2) NOT NULL,
    [Unit] nvarchar(30) NOT NULL,
    [TargetPrice] decimal(18,2) NOT NULL,
    CONSTRAINT [PK_RFQItems] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_RFQItems_RFQs_RFQId] FOREIGN KEY ([RFQId]) REFERENCES [RFQs] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [Products] (
    [Id] int NOT NULL IDENTITY,
    [VendorId] int NOT NULL,
    [Name] nvarchar(150) NOT NULL,
    [Sku] nvarchar(50) NOT NULL,
    [Description] nvarchar(1000) NOT NULL,
    [Category] nvarchar(100) NOT NULL,
    [UnitPrice] decimal(18,2) NOT NULL,
    [Unit] nvarchar(30) NOT NULL,
    [LeadTimeDays] int NOT NULL,
    [StockQuantity] int NOT NULL,
    [Specifications] nvarchar(200) NOT NULL,
    [IsActive] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Products] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Products_Vendors_VendorId] FOREIGN KEY ([VendorId]) REFERENCES [Vendors] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [Quotes] (
    [Id] int NOT NULL IDENTITY,
    [RFQId] int NOT NULL,
    [VendorId] int NOT NULL,
    [QuoteNumber] nvarchar(50) NOT NULL,
    [TotalAmount] decimal(18,2) NOT NULL,
    [DeliveryDays] int NOT NULL,
    [ValidUntil] datetime2 NOT NULL,
    [PaymentTerms] nvarchar(100) NOT NULL,
    [Notes] nvarchar(1000) NOT NULL,
    [Status] int NOT NULL,
    [SubmittedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Quotes] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Quotes_RFQs_RFQId] FOREIGN KEY ([RFQId]) REFERENCES [RFQs] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_Quotes_Vendors_VendorId] FOREIGN KEY ([VendorId]) REFERENCES [Vendors] ([Id]) ON DELETE NO ACTION
);
GO


CREATE TABLE [RFQVendors] (
    [Id] int NOT NULL IDENTITY,
    [RFQId] int NOT NULL,
    [VendorId] int NOT NULL,
    [InvitedAt] datetime2 NOT NULL,
    [ResponseStatus] int NOT NULL,
    CONSTRAINT [PK_RFQVendors] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_RFQVendors_RFQs_RFQId] FOREIGN KEY ([RFQId]) REFERENCES [RFQs] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_RFQVendors_Vendors_VendorId] FOREIGN KEY ([VendorId]) REFERENCES [Vendors] ([Id]) ON DELETE NO ACTION
);
GO


CREATE TABLE [Users] (
    [Id] int NOT NULL IDENTITY,
    [FullName] nvarchar(150) NOT NULL,
    [Email] nvarchar(100) NOT NULL,
    [PasswordHash] nvarchar(max) NOT NULL,
    [Role] int NOT NULL,
    [IsActive] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastLoginAt] datetime2 NULL,
    [VendorId] int NULL,
    [CompanyProfile] nvarchar(2000) NULL,
    CONSTRAINT [PK_Users] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Users_Vendors_VendorId] FOREIGN KEY ([VendorId]) REFERENCES [Vendors] ([Id]) ON DELETE SET NULL
);
GO


CREATE TABLE [QuoteItems] (
    [Id] int NOT NULL IDENTITY,
    [QuoteId] int NOT NULL,
    [RFQItemId] int NOT NULL,
    [UnitPrice] decimal(18,2) NOT NULL,
    [Quantity] decimal(18,2) NOT NULL,
    [TotalPrice] decimal(18,2) NOT NULL,
    [Notes] nvarchar(300) NOT NULL,
    CONSTRAINT [PK_QuoteItems] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_QuoteItems_Quotes_QuoteId] FOREIGN KEY ([QuoteId]) REFERENCES [Quotes] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_QuoteItems_RFQItems_RFQItemId] FOREIGN KEY ([RFQItemId]) REFERENCES [RFQItems] ([Id]) ON DELETE NO ACTION
);
GO


CREATE INDEX [IX_Products_VendorId] ON [Products] ([VendorId]);
GO


CREATE INDEX [IX_QuoteItems_QuoteId] ON [QuoteItems] ([QuoteId]);
GO


CREATE INDEX [IX_QuoteItems_RFQItemId] ON [QuoteItems] ([RFQItemId]);
GO


CREATE INDEX [IX_Quotes_RFQId] ON [Quotes] ([RFQId]);
GO


CREATE INDEX [IX_Quotes_VendorId] ON [Quotes] ([VendorId]);
GO


CREATE INDEX [IX_RFQItems_RFQId] ON [RFQItems] ([RFQId]);
GO


CREATE INDEX [IX_RFQVendors_RFQId] ON [RFQVendors] ([RFQId]);
GO


CREATE INDEX [IX_RFQVendors_VendorId] ON [RFQVendors] ([VendorId]);
GO


CREATE UNIQUE INDEX [IX_Users_Email] ON [Users] ([Email]);
GO


CREATE INDEX [IX_Users_VendorId] ON [Users] ([VendorId]);
GO


CREATE INDEX [IX_Vendors_CategoryId] ON [Vendors] ([CategoryId]);
GO


