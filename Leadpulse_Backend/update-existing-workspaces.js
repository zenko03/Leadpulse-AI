/**
 * Script to update existing workspaces with quota fields
 * Run with: node update-existing-workspaces.js
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function updateExistingWorkspaces() {
    console.log('🔄 Updating existing workspaces with quota fields...\n');

    try {
        // Get all workspaces
        const workspaces = await prisma.$queryRaw`
            SELECT id, name, plan FROM workspaces
        `;

        console.log(`Found ${workspaces.length} workspace(s)\n`);

        for (const workspace of workspaces) {
            console.log(`📝 Updating workspace: ${workspace.name} (${workspace.id})`);
            console.log(`   Plan: ${workspace.plan}`);

            // Determine limits based on plan
            let scrapesLimit, emailsLimit;
            switch (workspace.plan) {
                case 'FREE':
                    scrapesLimit = 50;
                    emailsLimit = 100;
                    break;
                case 'PRO':
                    scrapesLimit = 500;
                    emailsLimit = 1000;
                    break;
                case 'ENTERPRISE':
                    scrapesLimit = -1;
                    emailsLimit = -1;
                    break;
                default:
                    scrapesLimit = 50;
                    emailsLimit = 100;
            }

            // Update workspace with quota fields
            await prisma.$executeRaw`
                UPDATE workspaces
                SET 
                    "scrapesUsed" = COALESCE("scrapesUsed", 0),
                    "scrapesLimit" = COALESCE("scrapesLimit", ${scrapesLimit}),
                    "emailsUsed" = COALESCE("emailsUsed", 0),
                    "emailsLimit" = COALESCE("emailsLimit", ${emailsLimit}),
                    "lastResetAt" = COALESCE("lastResetAt", NOW())
                WHERE id = ${workspace.id}
            `;

            console.log(`   ✅ Updated with limits: ${scrapesLimit} scrapes, ${emailsLimit} emails\n`);
        }

        // Verify updates
        console.log('📊 Verifying updates...\n');
        const updatedWorkspaces = await prisma.$queryRaw`
            SELECT 
                id, 
                name, 
                plan,
                "scrapesUsed",
                "scrapesLimit",
                "emailsUsed",
                "emailsLimit"
            FROM workspaces
        `;

        console.table(updatedWorkspaces);

        console.log('\n✅ All workspaces updated successfully!');

    } catch (error) {
        console.error('❌ Update failed:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

updateExistingWorkspaces();
