-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "email" TEXT NOT NULL,
    "emailVerified" DATETIME,
    "image" TEXT,
    "password" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Account" (
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,

    PRIMARY KEY ("provider", "providerAccountId"),
    CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Session" (
    "sessionToken" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "expires" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VerificationToken" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" DATETIME NOT NULL,

    PRIMARY KEY ("identifier", "token")
);

-- Create a default user for existing data
INSERT INTO "User" ("id", "email", "name", "createdAt", "updatedAt")
VALUES ('default-user-id', 'admin@perex.local', 'Default User', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Add userId column to existing tables
ALTER TABLE "Expense" ADD COLUMN "userId" TEXT;
ALTER TABLE "Category" ADD COLUMN "userId" TEXT;
ALTER TABLE "ExpenseMode" ADD COLUMN "userId" TEXT;

-- Assign all existing data to the default user
UPDATE "Expense" SET "userId" = 'default-user-id' WHERE "userId" IS NULL;
UPDATE "Category" SET "userId" = 'default-user-id' WHERE "userId" IS NULL;
UPDATE "ExpenseMode" SET "userId" = 'default-user-id' WHERE "userId" IS NULL;

-- Now make userId NOT NULL (SQLite requires recreating tables)
-- Recreate Expense table
CREATE TABLE "Expense_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL,
    "details" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "remarks" TEXT,
    "userId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "subCategoryId" TEXT,
    "modeId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Expense_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Expense_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON UPDATE CASCADE,
    CONSTRAINT "Expense_subCategoryId_fkey" FOREIGN KEY ("subCategoryId") REFERENCES "SubCategory" ("id") ON UPDATE CASCADE,
    CONSTRAINT "Expense_modeId_fkey" FOREIGN KEY ("modeId") REFERENCES "ExpenseMode" ("id") ON UPDATE CASCADE
);

INSERT INTO "Expense_new" SELECT * FROM "Expense";
DROP TABLE "Expense";
ALTER TABLE "Expense_new" RENAME TO "Expense";

-- Recreate Category table
CREATE TABLE "Category_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    CONSTRAINT "Category_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "Category_new" SELECT * FROM "Category";
DROP TABLE "Category";
ALTER TABLE "Category_new" RENAME TO "Category";

-- Recreate ExpenseMode table
CREATE TABLE "ExpenseMode_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    CONSTRAINT "ExpenseMode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "ExpenseMode_new" SELECT * FROM "ExpenseMode";
DROP TABLE "ExpenseMode";
ALTER TABLE "ExpenseMode_new" RENAME TO "ExpenseMode";

-- Update SubCategory to cascade delete
CREATE TABLE "SubCategory_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    CONSTRAINT "SubCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "SubCategory_new" SELECT * FROM "SubCategory";
DROP TABLE "SubCategory";
ALTER TABLE "SubCategory_new" RENAME TO "SubCategory";

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session"("sessionToken");
CREATE UNIQUE INDEX "Category_name_userId_key" ON "Category"("name", "userId");
CREATE UNIQUE INDEX "SubCategory_name_categoryId_key" ON "SubCategory"("name", "categoryId");
CREATE UNIQUE INDEX "ExpenseMode_name_userId_key" ON "ExpenseMode"("name", "userId");
