/**
 * Migration script to add quota system to workspaces
 * Run with: node prisma/migrations/run-quota-migration.js
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
    console.log('🚀 Starting quota system migration...\n');

    try {
        console.log('📝 Adding quota columns to workspaces table...');

        // Execute raw SQL to add columns (IF NOT EXISTS handles already existing columns)
        await prisma.$executeRawUnsafe(`
            ALTER TABLE "workspaces" 
            ADD COLUMN IF NOT EXISTS "scrapesUsed" INTEGER NOT NULL DEFAULT 0,
            ADD COLUMN IF NOT EXISTS "scrapesLimit" INTEGER NOT NULL DEFAULT 50,
            ADD COLUMN IF NOT EXISTS "emailsUsed" INTEGER NOT NULL DEFAULT 0,
            ADD COLUMN IF NOT EXISTS "emailsLimit" INTEGER NOT NULL DEFAULT 100,
            ADD COLUMN IF NOT EXISTS "billingCycle" TEXT DEFAULT 'MONTHLY',
            ADD COLUMN IF NOT EXISTS "subscriptionId" TEXT,
            ADD COLUMN IF NOT EXISTS "customerId" TEXT,
            ADD COLUMN IF NOT EXISTS "lastResetAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
        `);

        console.log('✅ Quota columns added successfully\n');

        console.log('📝 Creating BillingCycle enum...');

        // Create enum if it doesn't exist
        await prisma.$executeRawUnsafe(`
            DO $$ BEGIN
                CREATE TYPE "BillingCycle" AS ENUM ('MONTHLY', 'YEARLY');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;
        `);

        console.log('✅ BillingCycle enum created\n');

        console.log('📝 Updating billingCycle column type...');

        // First, update all NULL values to 'MONTHLY'
        await prisma.$executeRawUnsafe(`
            UPDATE "workspaces" 
            SET "billingCycle" = 'MONTHLY' 
            WHERE "billingCycle" IS NULL;
        `);

        // Update column type to use enum with explicit cast
        await prisma.$executeRawUnsafe(`
            ALTER TABLE "workspaces" 
            ALTER COLUMN "billingCycle" DROP DEFAULT,
            ALTER COLUMN "billingCycle" TYPE "BillingCycle" 
            USING CAST("billingCycle" AS "BillingCycle"),
            ALTER COLUMN "billingCycle" SET DEFAULT 'MONTHLY'::"BillingCycle";
        `);

        console.log('✅ Column type updated\n');

        console.log('📝 Setting plan-based limits for existing workspaces...');

        // Update limits based on plan
        await prisma.$executeRawUnsafe(`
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
        `);

        console.log('✅ Plan-based limits set\n');

        console.log('\n✅ Migration completed successfully!');
        console.log('📊 Run "npx prisma generate" to update Prisma Client with new types.');

    } catch (error) {
        console.error('❌ Migration failed:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

main()
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
