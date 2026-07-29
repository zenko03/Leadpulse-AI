-- AlterTable: Add quota fields to workspaces table
ALTER TABLE "workspaces" 
ADD COLUMN "scrapesUsed" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "scrapesLimit" INTEGER NOT NULL DEFAULT 50,
ADD COLUMN "emailsUsed" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "emailsLimit" INTEGER NOT NULL DEFAULT 100,
ADD COLUMN "billingCycle" TEXT DEFAULT 'MONTHLY',
ADD COLUMN "subscriptionId" TEXT,
ADD COLUMN "customerId" TEXT,
ADD COLUMN "lastResetAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateEnum: BillingCycle
CREATE TYPE "BillingCycle" AS ENUM ('MONTHLY', 'YEARLY');

-- AlterColumn: Change billingCycle to use enum
ALTER TABLE "workspaces" 
ALTER COLUMN "billingCycle" TYPE "BillingCycle" USING "billingCycle"::"BillingCycle";

-- Update existing workspaces with plan-based limits
UPDATE "workspaces" 
SET 
    "scrapesLimit" = CASE 
        WHEN "plan" = 'FREE' THEN 50
        WHEN "plan" = 'PRO' THEN 500
        WHEN "plan" = 'ENTERPRISE' THEN -1
        ELSE 50
    END,
    "emailsLimit" = CASE 
        WHEN "plan" = 'FREE' THEN 100
        WHEN "plan" = 'PRO' THEN 1000
        WHEN "plan" = 'ENTERPRISE' THEN -1
        ELSE 100
    END;
