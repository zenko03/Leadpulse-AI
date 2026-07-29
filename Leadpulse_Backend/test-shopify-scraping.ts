/**
 * Test script for Shopify Scraping
 * Run with: npx tsx test-shopify-scraping.ts
 */

import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api/v1';

// Test workspace ID (use existing workspace from database)
const TEST_WORKSPACE_ID = 'ws-test-1'; // Changed from 'test-workspace-123'

// Test Shopify stores (public stores for testing)
const TEST_STORES = [
    'https://www.allbirds.com',           // Popular sustainable shoe brand
    'https://www.gymshark.com',           // Fitness apparel
    'https://www.mvmt.com',               // Watches
];

async function testShopifyScraping() {
    console.log('🧪 Testing Shopify Scraping API\n');

    try {
        // Test 1: Scrape a single store
        console.log('📍 Test 1: Scraping single store (Allbirds)');
        const singleStoreResponse = await axios.post(`${API_BASE_URL}/shopify/scrape`, {
            workspaceId: TEST_WORKSPACE_ID,
            storeUrl: TEST_STORES[0],
            deepScan: false,
        });

        console.log('✅ Single store scraped successfully!');
        console.log('   - Store:', singleStoreResponse.data.storeData.storeName);
        console.log('   - Desperation Score:', singleStoreResponse.data.storeData.desperationScore.score);
        console.log('   - Emails found:', singleStoreResponse.data.storeData.emails.length);
        console.log('   - Best Pitch:', singleStoreResponse.data.storeData.desperationScore.bestPitch);
        console.log('   - Opportunities:', singleStoreResponse.data.storeData.desperationScore.opportunities.join(', '));
        console.log('');

        // Test 2: Create bulk scraping job
        console.log('📍 Test 2: Creating bulk scraping job');
        const bulkJobResponse = await axios.post(`${API_BASE_URL}/shopify/bulk`, {
            workspaceId: TEST_WORKSPACE_ID,
            storeUrls: TEST_STORES,
            deepScan: false,
        });

        console.log('✅ Bulk job created successfully!');
        console.log('   - Job ID:', bulkJobResponse.data.jobId);
        console.log('   - Status:', bulkJobResponse.data.status);
        console.log('   - Total stores:', bulkJobResponse.data.totalStores);
        console.log('');

        // Wait a bit for the job to process
        console.log('⏳ Waiting 10 seconds for job to process...');
        await new Promise(resolve => setTimeout(resolve, 10000));

        // Test 3: Get high-desperation leads
        console.log('📍 Test 3: Getting high-desperation leads (score >= 60)');
        const highDesperationResponse = await axios.get(
            `${API_BASE_URL}/shopify/high-desperation/${TEST_WORKSPACE_ID}?minScore=60`
        );

        console.log('✅ High-desperation leads retrieved!');
        console.log('   - Total leads:', highDesperationResponse.data.length);

        if (highDesperationResponse.data.length > 0) {
            const topLead = highDesperationResponse.data[0];
            console.log('   - Top lead:', topLead.storeName);
            console.log('   - Score:', topLead.desperationScore);
            console.log('   - Opportunities:', topLead.opportunities.join(', '));
        }
        console.log('');

        // Test 4: Get analytics
        console.log('📍 Test 4: Getting Shopify analytics');
        const analyticsResponse = await axios.get(
            `${API_BASE_URL}/shopify/analytics/${TEST_WORKSPACE_ID}`
        );

        console.log('✅ Analytics retrieved!');
        console.log('   - Total stores:', analyticsResponse.data.totalStores);
        console.log('   - Avg desperation score:', analyticsResponse.data.avgDesperationScore);
        console.log('   - Top opportunities:');

        const topOpportunities = Object.entries(analyticsResponse.data.topOpportunities)
            .sort((a: any, b: any) => b[1] - a[1])
            .slice(0, 3);

        topOpportunities.forEach(([opp, count]: any) => {
            console.log(`     • ${opp}: ${count} stores`);
        });
        console.log('');

        console.log('🎉 All tests passed!\n');

        // Display summary
        console.log('📊 SUMMARY');
        console.log('='.repeat(50));
        console.log('✅ Single store scraping: Working');
        console.log('✅ Bulk job creation: Working');
        console.log('✅ High-desperation filtering: Working');
        console.log('✅ Analytics: Working');
        console.log('='.repeat(50));

    } catch (error: any) {
        console.error('❌ Test failed:', error.message);

        if (error.response) {
            console.error('   - Status:', error.response.status);
            console.error('   - Data:', JSON.stringify(error.response.data, null, 2));
        }

        throw error;
    }
}

// Run tests
testShopifyScraping();
