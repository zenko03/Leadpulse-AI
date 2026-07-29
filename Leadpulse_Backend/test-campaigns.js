/**
 * Test script for Campaign API
 * Run with: node test-campaigns.js
 */

const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const API_URL = 'http://localhost:3001/api/v1';

async function testCampaignAPI() {
    console.log('🧪 Testing Campaign API...\n');

    try {
        // Login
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
            throw new Error('Login failed: ' + await loginResponse.text());
        }

        const loginData = await loginResponse.json();
        console.log('✅ Logged in:', loginData.user.email);

        const token = loginData.tokens.accessToken;
        const headers = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        };

        // Create Campaign
        console.log('\n2️⃣ Testing POST /campaigns...');
        const createResponse = await fetch(`${API_URL}/campaigns`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                name: 'Test Campaign ' + Date.now(),
                status: 'DRAFT',
            }),
        });

        if (!createResponse.ok) {
            throw new Error('Create campaign failed: ' + await createResponse.text());
        }

        const newCampaign = await createResponse.json();
        console.log('✅ Campaign created:');
        console.log('   ID:', newCampaign.id);
        console.log('   Name:', newCampaign.name);
        console.log('   Status:', newCampaign.status);

        // Get All Campaigns
        console.log('\n3️⃣ Testing GET /campaigns...');
        const listResponse = await fetch(`${API_URL}/campaigns`, { headers });

        if (!listResponse.ok) {
            throw new Error('List campaigns failed: ' + await listResponse.text());
        }

        const campaigns = await listResponse.json();
        console.log('✅ Campaigns retrieved:', campaigns.length);
        campaigns.slice(0, 3).forEach(c => {
            console.log(`   - ${c.name} (${c.status}) - ${c.sent} sent`);
        });

        // Get Campaign Stats
        console.log('\n4️⃣ Testing GET /campaigns/stats...');
        const statsResponse = await fetch(`${API_URL}/campaigns/stats`, { headers });

        if (!statsResponse.ok) {
            throw new Error('Get stats failed: ' + await statsResponse.text());
        }

        const stats = await statsResponse.json();
        console.log('✅ Campaign Stats:');
        console.log('   Total:', stats.total);
        console.log('   Draft:', stats.draft);
        console.log('   Active:', stats.active);
        console.log('   Completed:', stats.completed);
        console.log('   Total Sent:', stats.totalSent);
        console.log('   Open Rate:', stats.openRate + '%');
        console.log('   Reply Rate:', stats.replyRate + '%');

        // Get Single Campaign
        console.log('\n5️⃣ Testing GET /campaigns/:id...');
        const getResponse = await fetch(`${API_URL}/campaigns/${newCampaign.id}`, { headers });

        if (!getResponse.ok) {
            throw new Error('Get campaign failed: ' + await getResponse.text());
        }

        const campaign = await getResponse.json();
        console.log('✅ Campaign retrieved:', campaign.name);

        // Update Campaign
        console.log('\n6️⃣ Testing PUT /campaigns/:id...');
        const updateResponse = await fetch(`${API_URL}/campaigns/${newCampaign.id}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({
                status: 'ACTIVE',
                sent: 10,
                opened: 5,
                replied: 2,
            }),
        });

        if (!updateResponse.ok) {
            throw new Error('Update campaign failed: ' + await updateResponse.text());
        }

        const updatedCampaign = await updateResponse.json();
        console.log('✅ Campaign updated:');
        console.log('   Status:', updatedCampaign.status);
        console.log('   Sent:', updatedCampaign.sent);
        console.log('   Open Rate:', updatedCampaign.openRate);
        console.log('   Reply Rate:', updatedCampaign.replyRate);

        // Delete Campaign
        console.log('\n7️⃣ Testing DELETE /campaigns/:id...');
        const deleteResponse = await fetch(`${API_URL}/campaigns/${newCampaign.id}`, {
            method: 'DELETE',
            headers,
        });

        if (!deleteResponse.ok) {
            throw new Error('Delete campaign failed: ' + await deleteResponse.text());
        }

        const deleteResult = await deleteResponse.json();
        console.log('✅ Campaign deleted:', deleteResult.message);

        console.log('\n✅ All Campaign API tests passed! 🎉');

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        process.exit(1);
    }
}

testCampaignAPI();
