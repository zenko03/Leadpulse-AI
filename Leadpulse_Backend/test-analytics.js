/**
 * Test script for Analytics API
 * Run with: node test-analytics.js
 */

const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const API_URL = 'http://localhost:3001/api/v1';

async function testAnalyticsAPI() {
    console.log('🧪 Testing Analytics API...\n');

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

        // Test Overview Stats
        console.log('\n2️⃣ Testing GET /analytics/overview...');
        const overviewResponse = await fetch(`${API_URL}/analytics/overview`, { headers });

        if (!overviewResponse.ok) {
            throw new Error('Overview request failed: ' + await overviewResponse.text());
        }

        const overviewData = await overviewResponse.json();
        console.log('✅ Overview Stats:');
        console.log('   Total Leads:', overviewData.totalLeads);
        console.log('   Emails Sent:', overviewData.emailsSent);
        console.log('   Revenue Potential:', overviewData.revenuePotentialFormatted);

        // Test Platform Distribution
        console.log('\n3️⃣ Testing GET /analytics/platform-distribution...');
        const platformResponse = await fetch(`${API_URL}/analytics/platform-distribution`, { headers });

        if (!platformResponse.ok) {
            throw new Error('Platform distribution request failed: ' + await platformResponse.text());
        }

        const platformData = await platformResponse.json();
        console.log('✅ Platform Distribution:');
        platformData.forEach(p => {
            console.log(`   ${p.name}: ${p.value} leads`);
        });

        // Test Lead Velocity
        console.log('\n4️⃣ Testing GET /analytics/lead-velocity...');
        const velocityResponse = await fetch(`${API_URL}/analytics/lead-velocity?days=7`, { headers });

        if (!velocityResponse.ok) {
            throw new Error('Lead velocity request failed: ' + await velocityResponse.text());
        }

        const velocityData = await velocityResponse.json();
        console.log('✅ Lead Velocity (Last 7 days):');
        velocityData.forEach(v => {
            console.log(`   ${v.date}: ${v.leads} leads`);
        });

        // Test Analytics Metrics
        console.log('\n5️⃣ Testing GET /analytics/metrics...');
        const metricsResponse = await fetch(`${API_URL}/analytics/metrics`, { headers });

        if (!metricsResponse.ok) {
            throw new Error('Metrics request failed: ' + await metricsResponse.text());
        }

        const metricsData = await metricsResponse.json();
        console.log('✅ Analytics Metrics:');
        console.log('   Pipeline Value: $' + metricsData.pipelineValue);
        console.log('   Avg Click Rate:', metricsData.avgClickRate + '%');
        console.log('   Meetings Booked:', metricsData.meetingsBooked);
        console.log('\n   Leads by Source:');
        metricsData.leadsBySource.forEach(s => {
            console.log(`     ${s.source}: ${s.count}`);
        });
        console.log('\n   Leads by Niche:');
        metricsData.leadsByNiche.slice(0, 5).forEach(n => {
            console.log(`     ${n.niche}: ${n.count}`);
        });

        console.log('\n✅ All Analytics API tests passed! 🎉');

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        process.exit(1);
    }
}

testAnalyticsAPI();
