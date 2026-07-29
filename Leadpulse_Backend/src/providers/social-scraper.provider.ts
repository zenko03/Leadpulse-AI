import { Injectable, Inject } from '@nestjs/common';
import { chromium, Browser, Page } from 'playwright';
import UserAgent from 'user-agents';
import { Logger } from '@/utils/logger';
import { ProxyProvider } from './proxy.provider';

interface SocialScraperOptions {
    useProxy?: boolean;
    timeout?: number;
    platform: 'tiktok' | 'instagram';
}

export interface SocialAccountData {
    username: string;
    displayName: string;
    bio: string;
    email: string | null;
    website: string | null;
    platform: 'tiktok' | 'instagram';
    followers: number;
    following: number;
    posts: number;
    engagementRate: number;
    isVerified: boolean;
    isBusinessAccount: boolean;
    category: string | null;
    contactInfo: {
        email: string | null;
        phone: string | null;
        address: string | null;
    };
    metadata: {
        avgLikes: number;
        avgComments: number;
        lastPostDate: Date | null;
        postingFrequency: string;
    };
    confidenceScore: number;
}

@Injectable()
export class SocialScraperProvider {
    private readonly logger = new Logger('SocialScraper');
    private browser: Browser | null = null;

    constructor(@Inject(ProxyProvider) private proxyProvider: ProxyProvider) {
        this.logger.log('✅ SocialScraperProvider initialized');
        this.logger.log(`   - ProxyProvider available: ${!!proxyProvider}`);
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
            this.logger.log('Browser initialized for social scraping');
        }
    }

    /**
     * Scrape a TikTok or Instagram account
     */
    async scrapeAccount(username: string, options: SocialScraperOptions): Promise<SocialAccountData> {
        await this.initialize();

        const context = await this.createStealthContext(options.useProxy);
        const page = await context.newPage();

        try {
            const cleanUsername = username.replace('@', '');

            if (options.platform === 'tiktok') {
                return await this.scrapeTikTokAccount(page, cleanUsername);
            } else {
                return await this.scrapeInstagramAccount(page, cleanUsername);
            }
        } finally {
            await page.close();
            await context.close();
        }
    }

    /**
     * Scrape TikTok account using $eval to avoid esbuild issues
     */
    private async scrapeTikTokAccount(page: Page, username: string): Promise<SocialAccountData> {
        const url = `https://www.tiktok.com/@${username}`;
        this.logger.log(`🔍 Scraping TikTok: ${url}`);

        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await this.randomDelay(2000, 4000);

        // Wait for profile to load
        try {
            await page.waitForSelector('[data-e2e="user-bio"]', { timeout: 10000 });
        } catch (e) {
            this.logger.warn('Bio element not found, continuing anyway');
        }

        // Extract data using $eval instead of evaluate
        const displayName = await page.$eval('[data-e2e="user-title"]', el => el.textContent?.trim() || '').catch(() => username);
        const bio = await page.$eval('[data-e2e="user-bio"]', el => el.textContent?.trim() || '').catch(() => '');

        const followersText = await page.$eval('[data-e2e="followers-count"]', el => el.textContent?.trim() || '0').catch(() => '0');
        const followingText = await page.$eval('[data-e2e="following-count"]', el => el.textContent?.trim() || '0').catch(() => '0');
        const likesText = await page.$eval('[data-e2e="likes-count"]', el => el.textContent?.trim() || '0').catch(() => '0');

        const isVerified = await page.$('[data-e2e="user-verified-badge"]').then(el => !!el).catch(() => false);

        // Parse numbers with K/M/B suffixes
        const followers = this.parseNumber(followersText);
        const following = this.parseNumber(followingText);
        const likes = this.parseNumber(likesText);

        // Extract email and website from bio
        const content = await page.content();
        const emails = this.extractEmails(bio + ' ' + content);
        const website = this.extractWebsite(bio);

        // Calculate engagement rate (simplified)
        const engagementRate = followers > 0 ? (likes / followers) * 100 : 0;

        return {
            username,
            displayName: displayName || username,
            bio,
            email: emails[0] || null,
            website,
            platform: 'tiktok',
            followers,
            following,
            posts: 0,
            engagementRate: Math.min(engagementRate, 100),
            isVerified,
            isBusinessAccount: false,
            category: null,
            contactInfo: {
                email: emails[0] || null,
                phone: null,
                address: null,
            },
            metadata: {
                avgLikes: likes,
                avgComments: 0,
                lastPostDate: null,
                postingFrequency: 'Unknown',
            },
            confidenceScore: this.calculateConfidence(emails.length, isVerified, !!website),
        };
    }

    /**
     * Scrape Instagram account using meta tags
     */
    private async scrapeInstagramAccount(page: Page, username: string): Promise<SocialAccountData> {
        const url = `https://www.instagram.com/${username}/`;
        this.logger.log(`🔍 Scraping Instagram: ${url}`);

        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await this.randomDelay(2000, 4000);

        // Extract from meta tags
        const description = await page.$eval('meta[property="og:description"]', el => el.getAttribute('content') || '').catch(() => '');
        const title = await page.$eval('meta[property="og:title"]', el => el.getAttribute('content') || '').catch(() => username);

        // Parse description like "1,234 Followers, 567 Following, 89 Posts"
        const followersMatch = description.match(/([\d,]+)\s+Followers/i);
        const followingMatch = description.match(/([\d,]+)\s+Following/i);
        const postsMatch = description.match(/([\d,]+)\s+Posts/i);

        const followers = followersMatch ? parseInt(followersMatch[1].replace(/,/g, '')) : 0;
        const following = followingMatch ? parseInt(followingMatch[1].replace(/,/g, '')) : 0;
        const posts = postsMatch ? parseInt(postsMatch[1].replace(/,/g, '')) : 0;

        // Try to get bio from page content
        const content = await page.content();
        const bioMatch = content.match(/"biography":"([^"]+)"/);
        const bio = bioMatch ? bioMatch[1] : description;

        const emails = this.extractEmails(bio + ' ' + content);
        const website = this.extractWebsite(bio);

        // Calculate engagement
        const engagementRate = followers > 0 ? Math.min((posts / followers) * 100, 10) : 0;

        return {
            username,
            displayName: title || username,
            bio,
            email: emails[0] || null,
            website,
            platform: 'instagram',
            followers,
            following,
            posts,
            engagementRate,
            isVerified: content.includes('"is_verified":true'),
            isBusinessAccount: content.includes('"is_business_account":true'),
            category: null,
            contactInfo: {
                email: emails[0] || null,
                phone: null,
                address: null,
            },
            metadata: {
                avgLikes: 0,
                avgComments: 0,
                lastPostDate: null,
                postingFrequency: 'Unknown',
            },
            confidenceScore: this.calculateConfidence(emails.length, content.includes('"is_verified":true'), !!website),
        };
    }

    /**
     * Search for accounts by hashtag
     */
    async searchByHashtag(hashtag: string, platform: 'tiktok' | 'instagram', limit: number = 10): Promise<string[]> {
        await this.initialize();
        const context = await this.createStealthContext(false);
        const page = await context.newPage();

        try {
            const cleanHashtag = hashtag.replace('#', '');
            const usernames: string[] = [];

            if (platform === 'tiktok') {
                const url = `https://www.tiktok.com/tag/${cleanHashtag}`;
                await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
                await this.randomDelay(3000, 5000);

                // Extract usernames from links
                const links = await page.$$eval('a[href*="/@"]', elements =>
                    elements.map(el => el.getAttribute('href') || '')
                );

                for (const link of links) {
                    const match = link.match(/@([^/?]+)/);
                    if (match) usernames.push(match[1]);
                }
            } else {
                // Instagram hashtag search
                const url = `https://www.instagram.com/explore/tags/${cleanHashtag}/`;
                await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
                await this.randomDelay(3000, 5000);

                // Extract usernames from links
                const links = await page.$$eval('a[href*="/"]', elements =>
                    elements.map(el => el.getAttribute('href') || '')
                );

                for (const link of links) {
                    const match = link.match(/^\/([^/?]+)\//);
                    if (match && match[1] !== 'explore' && match[1] !== 'p' && match[1] !== 'reel' && !match[1].includes('.')) {
                        usernames.push(match[1]);
                    }
                }
            }

            return [...new Set(usernames)].slice(0, limit);
        } finally {
            await page.close();
            await context.close();
        }
    }

    private parseNumber(text: string): number {
        const match = text.match(/([\d.]+)([KMB]?)/);
        if (!match) return 0;

        const num = parseFloat(match[1]);
        const suffix = match[2];

        if (suffix === 'K') return num * 1000;
        if (suffix === 'M') return num * 1000000;
        if (suffix === 'B') return num * 1000000000;
        return num;
    }

    private extractEmails(text: string): string[] {
        const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi;
        const matches = text.match(emailRegex) || [];

        return [...new Set(matches.filter(email =>
            !email.includes('example.com') &&
            !email.includes('test.com') &&
            !email.includes('placeholder.com')
        ))];
    }

    private extractWebsite(text: string): string | null {
        const urlRegex = /(https?:\/\/[^\s]+)/gi;
        const matches = text.match(urlRegex);
        return matches ? matches[0] : null;
    }

    private calculateConfidence(emailCount: number, isVerified: boolean, hasWebsite: boolean): number {
        let score = 0;
        if (emailCount > 0) score += 50;
        if (isVerified) score += 25;
        if (hasWebsite) score += 25;
        return Math.min(score, 100);
    }

    private async createStealthContext(useProxy: boolean = false) {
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
            Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
            Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
            Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
            (window as any).chrome = { runtime: {} };
        });

        return context;
    }

    private async randomDelay(min: number, max: number) {
        const delay = Math.floor(Math.random() * (max - min + 1)) + min;
        await new Promise(resolve => setTimeout(resolve, delay));
    }

    async close() {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
            this.logger.log('Social scraper browser closed');
        }
    }
}
