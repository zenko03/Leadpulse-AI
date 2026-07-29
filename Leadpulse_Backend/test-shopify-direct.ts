/**
 * Direct test of ShopifyScraperProvider (without HTTP API)
 * Run with: npx tsx test-shopify-direct.ts
 */

import 'dotenv/config';
import { ShopifyScraperProvider } from './src/providers/shopify-scraper.provider';
import { ProxyProvider } from './src/providers/proxy.provider';

async function testShopifyDirect() {
    console.log('🧪 Testing Shopify Scraper Provider Directly\n');

    const proxyProvider = new ProxyProvider();
    const scraper = new ShopifyScraperProvider(proxyProvider);

    try {
        // Test with a smaller Shopify store for faster results
        const testStore = 'allbirds.com';

        console.log(`${'='.repeat(60)}`);
        console.log(`📦 Scraping: ${testStore}`);
        console.log('='.repeat(60) + '\n');

        const startTime = Date.now();
        
        const result = await scraper.scrapeStore(testStore, {
            useProxy: false,
            deepScan: false,
        });

        const duration = ((Date.now() - startTime) / 1000).toFixed(2);

        console.log('✅ RESULTS:\n');
        console.log(`📋 Store Name: ${result.storeName}`);
        console.log(`🌐 Domain: ${result.domain}`);
        console.log(`📧 Emails: ${result.emails.length > 0 ? result.emails.join(', ') : 'None found'}`);
        
        console.log('\n📱 SOCIAL LINKS:');
        console.log(`   Instagram: ${result.socialLinks.instagram || 'Not found'}`);
        console.log(`   TikTok: ${result.socialLinks.tiktok || 'Not found'}`);
        console.log(`   Facebook: ${result.socialLinks.facebook || 'Not found'}`);
        console.log(`   Twitter: ${result.socialLinks.twitter || 'Not found'}`);
        
        console.log('\n🔧 TECH STACK:');
        console.log(`   Klaviyo: ${result.techStack.hasKlaviyo ? '✅' : '❌'}`);
        console.log(`   Google Analytics: ${result.techStack.hasGoogleAnalytics ? '✅' : '❌'}`);
        console.log(`   Facebook Pixel: ${result.techStack.hasFacebookPixel ? '✅' : '❌'}`);
        console.log(`   Mailchimp: ${result.techStack.hasMailchimp ? '✅' : '❌'}`);
        console.log(`   Intercom: ${result.techStack.hasIntercom ? '✅' : '❌'}`);
        console.log(`   Apps: ${result.techStack.apps.length > 0 ? result.techStack.apps.join(', ') : 'None detected'}`);
        
        console.log('\n📦 PRODUCTS:');
        console.log(`   Total Count: ${result.products.count}`);
        console.log(`   Average Price: $${result.products.avgPrice.toFixed(2)}`);
        console.log(`   Categories: ${result.products.categories.length > 0 ? result.products.categories.join(', ') : 'None'}`);
        
        console.log('\n📄 METADATA:');
        console.log(`   Theme: ${result.metadata.theme}`);
        console.log(`   About Page: ${result.metadata.hasAboutPage ? '✅' : '❌'}`);
        console.log(`   Contact Page: ${result.metadata.hasContactPage ? '✅' : '❌'}`);
        console.log(`   Blog: ${result.metadata.hasBlog ? '✅' : '❌'}`);
        if (result.metadata.lastBlogPost) {
            console.log(`   Last Blog Post: ${result.metadata.lastBlogPost.toLocaleDateString()}`);
        }
        
        console.log('\n🎯 DESPERATION SCORE:');
        console.log(`   Overall Score: ${result.desperationScore.score}/100`);
        console.log(`   Signals:`);
        console.log(`     • No Email Marketing: ${result.desperationScore.signals.noEmailMarketing ? '🔴' : '✅'}`);
        console.log(`     • Low Social Engagement: ${result.desperationScore.signals.lowSocialEngagement ? '🔴' : '✅'}`);
        console.log(`     • Outdated Tech: ${result.desperationScore.signals.outdatedTech ? '🔴' : '✅'}`);
        console.log(`     • No Live Chat: ${result.desperationScore.signals.noLiveChat ? '🔴' : '✅'}`);
        console.log(`     • No Facebook Pixel: ${result.desperationScore.signals.noFacebookPixel ? '🔴' : '✅'}`);
        console.log(`     • Inactive Blog: ${result.desperationScore.signals.inactiveBlog ? '🔴' : '✅'}`);
        console.log(`     • Few Products: ${result.desperationScore.signals.fewProducts ? '🔴' : '✅'}`);
        
        console.log(`\n💡 OPPORTUNITIES (${result.desperationScore.opportunities.length}):`);
        result.desperationScore.opportunities.forEach((opp, i) => {
            console.log(`   ${i + 1}. ${opp}`);
        });
        
        console.log(`\n💬 BEST PITCH:`);
        console.log(`   "${result.desperationScore.bestPitch}"`);
        
        console.log(`\n📊 Confidence Score: ${result.confidenceScore}/100`);
        console.log(`⏱️  Scraping Duration: ${duration}s`);
        console.log('\n' + '='.repeat(60));

    } catch (error) {
        console.error('\n❌ ERROR:', error);
        if (error instanceof Error) {
            console.error('Message:', error.message);
            console.error('Stack:', error.stack);
        }
    } finally {
        await scraper.close();
        console.log('\n🧹 Browser closed');
    }
}

// Run the test
testShopifyDirect()
    .then(() => {
        console.log('\n✅ Test completed successfully!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Test failed:', error);
        process.exit(1);
    });
