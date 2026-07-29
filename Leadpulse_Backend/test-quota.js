/**
 * Test script for Quota System
 * Run with: node test-quota.js
 */

const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const API_URL = 'http://localhost:3001/api/v1';

async function testQuotaSystem() {
    console.log('🧪 Testing Quota System...\n');

    try {
        // Login with existing user
        console.log('1️⃣ Logging in...');
        const loginResponse = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'test@gmail.com',
                password: 'test1234'
            })
        });

        if (!loginResponse.ok) {
            const errorText = await loginResponse.text();
            throw new Error('Login failed: ' + errorText);
        }

        const loginData = await loginResponse.json();
        console.log('✅ Logged in:', loginData.user.email);

        const token = loginData.tokens.accessToken;
        const workspaceId = loginData.workspace.id;

        console.log(`   Workspace ID: ${workspaceId}`);
        console.log(`   Workspace Name: ${loginData.workspace.name}\n`);

        // Test quota endpoint
        console.log('2️⃣ Testing GET /quotas/:workspaceId...\n');
        const quotaResponse = await fetch(`${API_URL}/quotas/${workspaceId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!quotaResponse.ok) {
            const errorText = await quotaResponse.text();
            throw new Error('Quota request failed: ' + errorText);
        }

        const quotaData = await quotaResponse.json();

        console.log('✅ Quota data retrieved successfully!\n');
        console.log('📊 Quota Usage:');
        console.log('─'.repeat(50));
        console.log(`Plan: ${quotaData.plan}`);
        console.log(`Unlimited: ${quotaData.isUnlimited ? 'Yes' : 'No'}`);
        console.log('\n🔍 Scrapes:');
        console.log(`  Used: ${quotaData.scrapesUsed}/${quotaData.scrapesLimit}`);
        console.log(`  Remaining: ${quotaData.scrapesRemaining}`);
        console.log('\n📧 Emails:');
        console.log(`  Used: ${quotaData.emailsUsed}/${quotaData.emailsLimit}`);
        console.log(`  Remaining: ${quotaData.emailsRemaining}`);
        console.log('─'.repeat(50));

        // Test limits endpoint
        console.log('\n3️⃣ Testing GET /quotas/:workspaceId/limits...\n');
        const limitsResponse = await fetch(`${API_URL}/quotas/${workspaceId}/limits`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!limitsResponse.ok) {
            const errorText = await limitsResponse.text();
            throw new Error('Limits request failed: ' + errorText);
        }

        const limitsData = await limitsResponse.json();
        console.log('✅ Plan limits retrieved:');
        console.log(`  Scrapes: ${limitsData.scrapes === -1 ? 'Unlimited' : limitsData.scrapes}`);
        console.log(`  Emails: ${limitsData.emails === -1 ? 'Unlimited' : limitsData.emails}`);

        console.log('\n✅ All tests passed! 🎉');

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        process.exit(1);
    }
}

testQuotaSystem();
