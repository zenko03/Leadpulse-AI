import { Injectable, Inject } from '@nestjs/common';
import { chromium, Browser, Page } from 'playwright';
import UserAgent from 'user-agents';
import { Logger } from '@/utils/logger';
import { ProxyProvider } from './proxy.provider';

interface ScraperOptions {
    useProxy?: boolean;
    timeout?: number;
}

interface ScrapedProfile {
    name: string;
    username: string;
    platform: 'tiktok' | 'instagram' | 'shopify';
    bio: string;
    website: string | null;
    emails: string[];
    confidenceScore: number;
    metadata?: any;
}

@Injectable()
export class UniversalScraperProvider {
    private readonly logger = new Logger('UniversalScraper');
    private browser: Browser | null = null;

    constructor(@Inject(ProxyProvider) private proxyProvider: ProxyProvider) {
        console.log('✅ UniversalScraperProvider initialized');
        console.log('   - ProxyProvider available:', !!proxyProvider);
    }

    async initialize() {
        if (!this.browser) {
            this.browser = await chromium.launch({
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-blink-features=AutomationControlled',
                    '--disable-dev-shm-usage',
                ],
            });
        }
    }

    async scrapeProfile(input: string, platform: 'tiktok' | 'instagram' | 'shopify', options: ScraperOptions = {}): Promise<ScrapedProfile> {
        await this.initialize();

        const context = await this.createStealthContext(options.useProxy);
        const page = await context.newPage();

        try {
            switch (platform) {
                case 'tiktok':
                    return await this.scrapeTikTok(page, input);
                case 'instagram':
                    return await this.scrapeInstagram(page, input);
                case 'shopify':
                    return await this.scrapeShopify(page, input);
                default:
                    throw new Error(`Unsupported platform: ${platform}`);
            }
        } finally {
            await page.close();
            await context.close();
        }
    }

    private async createStealthContext(useProxy: boolean = true) {
        const userAgent = new UserAgent({ deviceCategory: 'desktop' });
        const proxy = useProxy ? this.proxyProvider.getRandomProxy() : undefined;

        const contextOptions: any = {
            userAgent: userAgent.toString(),
            viewport: { width: 1920, height: 1080 },
            locale: 'en-US',
            timezoneId: 'America/New_York',
            permissions: [],
            extraHTTPHeaders: {
                'Accept-Language': 'en-US,en;q=0.9',
                'Accept-Encoding': 'gzip, deflate, br',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            },
        };

        if (proxy) {
            const [protocol, rest] = proxy.split('://');
            const [auth, server] = rest.split('@');
            const [username, password] = auth.split(':');
            const [host, port] = server.split(':');

            contextOptions.proxy = {
                server: `${protocol}://${host}:${port}`,
                username,
                password,
            };
        }

        const context = await this.browser!.newContext(contextOptions);

        // Anti-detection scripts
        await context.addInitScript(() => {
            // Override navigator.webdriver
            Object.defineProperty(navigator, 'webdriver', { get: () => undefined });

            // Override plugins
            Object.defineProperty(navigator, 'plugins', {
                get: () => [1, 2, 3, 4, 5],
            });

            // Override languages
            Object.defineProperty(navigator, 'languages', {
                get: () => ['en-US', 'en'],
            });

            // Chrome runtime
            (window as any).chrome = { runtime: {} };
        });

        return context;
    }

    private async scrapeTikTok(page: Page, username: string): Promise<ScrapedProfile> {
        const cleanUsername = username.replace('@', '');
        const url = `https://www.tiktok.com/@${cleanUsername}`;

        this.logger.log(`Scraping TikTok: ${url}`);

        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await this.randomDelay(2000, 4000);

        // Wait for profile to load
        await page.waitForSelector('[data-e2e="user-bio"]', { timeout: 10000 }).catch(() => null);

        const data = await page.evaluate(() => {
            const bioEl = document.querySelector('[data-e2e="user-bio"]');
            const nameEl = document.querySelector('[data-e2e="user-title"]');
            const linkEl = document.querySelector('[data-e2e="user-link"]');

            return {
                name: nameEl?.textContent?.trim() || '',
                bio: bioEl?.textContent?.trim() || '',
                website: linkEl?.getAttribute('href') || null,
            };
        });

        const emails = this.extractEmails(data.bio);

        // If website found, scrape it for more emails
        if (data.website) {
            const websiteEmails = await this.scrapeWebsiteForEmails(page, data.website);
            emails.push(...websiteEmails);
        }

        return {
            name: data.name,
            username: cleanUsername,
            platform: 'tiktok',
            bio: data.bio,
            website: data.website,
            emails: [...new Set(emails)],
            confidenceScore: this.calculateConfidence(emails, data.bio, data.website),
        };
    }

    private async scrapeInstagram(page: Page, username: string): Promise<ScrapedProfile> {
        const cleanUsername = username.replace('@', '');
        const url = `https://www.instagram.com/${cleanUsername}/`;

        this.logger.log(`Scraping Instagram: ${url}`);

        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await this.randomDelay(2000, 4000);

        // Instagram often requires scrolling to load bio
        await page.evaluate(() => window.scrollBy(0, 300));
        await this.randomDelay(1000, 2000);

        const data = await page.evaluate(() => {
            // Try multiple selectors (Instagram changes frequently)
            const bioSelectors = [
                'header section div:has(span) span',
                '.-vDIg span',
                'div._aa_c span',
            ];

            let bio = '';
            for (const selector of bioSelectors) {
                const el = document.querySelector(selector);
                if (el?.textContent) {
                    bio = el.textContent.trim();
                    break;
                }
            }

            // Extract name
            const nameEl = document.querySelector('header h2, header h1');
            const name = nameEl?.textContent?.trim() || '';

            // Look for website in bio or link
            const linkEl = document.querySelector('a[href*="http"]');
            const website = linkEl?.getAttribute('href') || null;

            return { name, bio, website };
        });

        const emails = this.extractEmails(data.bio);

        if (data.website) {
            const websiteEmails = await this.scrapeWebsiteForEmails(page, data.website);
            emails.push(...websiteEmails);
        }

        return {
            name: data.name,
            username: cleanUsername,
            platform: 'instagram',
            bio: data.bio,
            website: data.website,
            emails: [...new Set(emails)],
            confidenceScore: this.calculateConfidence(emails, data.bio, data.website),
        };
    }

    private async scrapeShopify(page: Page, storeUrl: string): Promise<ScrapedProfile> {
        const url = storeUrl.startsWith('http') ? storeUrl : `https://${storeUrl}`;

        this.logger.log(`Scraping Shopify: ${url}`);

        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await this.randomDelay(2000, 3000);

        const emails: string[] = [];

        // Scrape homepage
        const homepageContent = await page.content();
        emails.push(...this.extractEmails(homepageContent));

        // Try to visit /pages/about
        try {
            await page.goto(`${url}/pages/about`, { waitUntil: 'domcontentloaded', timeout: 10000 });
            const aboutContent = await page.content();
            emails.push(...this.extractEmails(aboutContent));
        } catch (e) {
            this.logger.debug('No /pages/about found');
        }

        // Try to visit /pages/contact
        try {
            await page.goto(`${url}/pages/contact`, { waitUntil: 'domcontentloaded', timeout: 10000 });
            const contactContent = await page.content();
            emails.push(...this.extractEmails(contactContent));
        } catch (e) {
            this.logger.debug('No /pages/contact found');
        }

        // Extract store name from title
        const storeName = await page.title();

        return {
            name: storeName,
            username: new URL(url).hostname,
            platform: 'shopify',
            bio: '',
            website: url,
            emails: [...new Set(emails)],
            confidenceScore: this.calculateConfidence(emails, '', url),
        };
    }

    private async scrapeWebsiteForEmails(page: Page, websiteUrl: string): Promise<string[]> {
        const emails: string[] = [];

        try {
            await page.goto(websiteUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
            await this.randomDelay(1000, 2000);

            const content = await page.content();
            emails.push(...this.extractEmails(content));

            // Try common contact pages
            const contactPaths = ['/contact', '/about', '/contact-us', '/about-us'];
            for (const path of contactPaths) {
                try {
                    const contactUrl = new URL(path, websiteUrl).href;
                    await page.goto(contactUrl, { waitUntil: 'domcontentloaded', timeout: 10000 });
                    const contactContent = await page.content();
                    emails.push(...this.extractEmails(contactContent));
                } catch (e) {
                    // Ignore 404s
                }
            }
        } catch (error) {
            this.logger.warn(`Failed to scrape website ${websiteUrl}:`, error);
        }

        return emails;
    }

    private extractEmails(text: string): string[] {
        const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi;
        const matches = text.match(emailRegex) || [];

        // Filter out common false positives
        return matches.filter(email =>
            !email.includes('example.com') &&
            !email.includes('test.com') &&
            !email.includes('sentry.io') &&
            !email.includes('wixpress.com')
        );
    }

    private calculateConfidence(emails: string[], bio: string, website: string | null): number {
        let score = 0;

        if (emails.length > 0) score += 40;
        if (emails.length > 1) score += 20;
        if (bio.length > 20) score += 15;
        if (website) score += 25;

        return Math.min(score, 100);
    }

    private async randomDelay(min: number, max: number) {
        const delay = Math.floor(Math.random() * (max - min + 1)) + min;
        await new Promise(resolve => setTimeout(resolve, delay));
    }

    async close() {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }
}
