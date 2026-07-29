import { Injectable, Inject } from '@nestjs/common';
import { chromium, Browser, Page } from 'playwright';
import UserAgent from 'user-agents';
import axios from 'axios';
import { Logger } from '@/utils/logger';
import { ProxyProvider } from './proxy.provider';

interface ShopifyScraperOptions {
    useProxy?: boolean;
    timeout?: number;
    deepScan?: boolean;
}

export interface ShopifyStoreData {
    storeName: string;
    domain: string;
    emails: string[];
    socialLinks: {
        instagram?: string;
        facebook?: string;
        tiktok?: string;
        twitter?: string;
        linktree?: string;
    };
    techStack: {
        hasKlaviyo: boolean;
        hasGoogleAnalytics: boolean;
        hasFacebookPixel: boolean;
        hasMailchimp: boolean;
        hasIntercom: boolean;
        apps: string[];
    };
    products: {
        count: number;
        avgPrice: number;
        categories: string[];
    };
    metadata: {
        theme: string;
        hasAboutPage: boolean;
        hasContactPage: boolean;
        hasBlog: boolean;
        lastBlogPost?: Date;
    };
    desperationScore: DesperationScore;
    confidenceScore: number;
}

interface DesperationScore {
    score: number;
    signals: {
        noEmailMarketing: boolean;
        lowSocialEngagement: boolean;
        outdatedTech: boolean;
        noLiveChat: boolean;
        noFacebookPixel: boolean;
        inactiveBlog: boolean;
        fewProducts: boolean;
    };
    opportunities: string[];
    bestPitch: string;
}

@Injectable()
export class ShopifyScraperProvider {
    private readonly logger = new Logger('ShopifyScraper');
    private browser: Browser | null = null;

    constructor(@Inject(ProxyProvider) private proxyProvider: ProxyProvider) {
        this.logger.log('ShopifyScraperProvider initialized');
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
            this.logger.log('Browser initialized');
        }
    }

    // Main entry point - try fast HTTP fetch first before fallback to browser
    async scrapeStore(storeUrl: string, options: ShopifyScraperOptions = {}): Promise<ShopifyStoreData> {
        const url = storeUrl.startsWith('http') ? storeUrl : `https://${storeUrl}`;
        const domain = new URL(url).hostname;

        this.logger.log(`Scraping store: ${domain}`);

        try {
            const httpResult = await this.scrapeStoreHttp(url, domain, options);
            if (httpResult) {
                this.logger.log(`Fast HTTP scraping successful for: ${domain}`);
                return httpResult;
            }
        } catch (error: any) {
            this.logger.log(`HTTP scraping skipped or failed: ${error.message}. Fallback to browser.`);
        }

        return this.scrapeStoreBrowser(url, domain, options);
    }

    // Fast HTTP scraping method using Axios
    private async scrapeStoreHttp(url: string, domain: string, options: ShopifyScraperOptions): Promise<ShopifyStoreData | null> {
        const userAgent = new UserAgent({ deviceCategory: 'desktop' }).toString();
        const headers = {
            'User-Agent': userAgent,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
        };

        const response = await axios.get(url, {
            headers,
            timeout: options.timeout || 10000,
            maxRedirects: 5,
        });

        if (response.status !== 200 || !response.data) {
            return null;
        }

        const html = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);

        if (html.includes('cf-browser-verification') || html.includes('Attention Required! | Cloudflare')) {
            return null;
        }

        const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        const storeName = titleMatch ? titleMatch[1].trim() : domain;

        let emails = this.extractEmails(html);
        const techStack = this.detectTechStackFromText(html);
        const socialLinks = this.extractSocialLinksFromHtml(html);

        // Waterfall enrichment: Parse Linktree or bio links if found
        if (socialLinks.linktree) {
            try {
                const bioRes = await axios.get(socialLinks.linktree, { headers, timeout: 4000 });
                if (bioRes.status === 200 && bioRes.data) {
                    const bioEmails = this.extractEmails(typeof bioRes.data === 'string' ? bioRes.data : JSON.stringify(bioRes.data));
                    emails = [...new Set([...emails, ...bioEmails])];
                }
            } catch {
                // Ignore bio fetch errors
            }
        }

        const products = await this.getProductDataHttp(url, headers);
        const metadata = await this.checkMetadataHttp(url, html, headers);

        const desperationScore = this.calculateDesperationScore({
            techStack,
            products,
            metadata,
            socialLinks,
        });

        const confidenceScore = this.calculateConfidence(emails, techStack, metadata);

        return {
            storeName,
            domain,
            emails,
            socialLinks,
            techStack,
            products,
            metadata,
            desperationScore,
            confidenceScore,
        };
    }

    // Fallback Playwright browser scraper
    private async scrapeStoreBrowser(url: string, domain: string, options: ShopifyScraperOptions): Promise<ShopifyStoreData> {
        await this.initialize();

        const context = await this.createStealthContext(options.useProxy);
        const page = await context.newPage();

        try {
            const homepageData = await this.scrapeHomepage(page, url);
            const techStack = await this.detectTechStack(page);
            const products = await this.getProductData(page, url);
            const metadata = await this.checkMetadata(page, url);
            const socialLinks = await this.extractSocialLinks(page);

            if (options.deepScan) {
                await this.deepScanStore(page, url, homepageData, metadata);
            }

            const desperationScore = this.calculateDesperationScore({
                techStack,
                products,
                metadata,
                socialLinks,
            });

            const confidenceScore = this.calculateConfidence(homepageData.emails, techStack, metadata);

            return {
                storeName: homepageData.storeName,
                domain,
                emails: homepageData.emails,
                socialLinks,
                techStack,
                products,
                metadata,
                desperationScore,
                confidenceScore,
            };
        } finally {
            await page.close();
            await context.close();
        }
    }

    private async scrapeHomepage(page: Page, url: string) {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await this.randomDelay(1000, 2000);

        const storeName = await page.title();
        const content = await page.content();
        const emails = this.extractEmails(content);

        return { storeName, emails };
    }

    private detectTechStackFromText(text: string): ShopifyStoreData['techStack'] {
        return {
            hasKlaviyo: text.includes('klaviyo') || text.includes('static.klaviyo.com'),
            hasGoogleAnalytics: text.includes('google-analytics.com') || text.includes('gtag'),
            hasFacebookPixel: text.includes('facebook.net/en_US/fbevents.js') || text.includes('fbq('),
            hasMailchimp: text.includes('mailchimp') || text.includes('mc.us'),
            hasIntercom: text.includes('intercom') || text.includes('widget.intercom.io'),
            apps: this.detectShopifyApps(text),
        };
    }

    private async detectTechStack(page: Page): Promise<ShopifyStoreData['techStack']> {
        const content = await page.content();
        const scripts = await page.evaluate(() => {
            return Array.from(document.querySelectorAll('script[src]')).map(s => s.getAttribute('src') || '');
        });

        const allText = content + ' ' + scripts.join(' ');
        return this.detectTechStackFromText(allText);
    }

    private detectShopifyApps(content: string): string[] {
        const apps: string[] = [];
        const appSignatures = {
            'Privy': 'privy.com',
            'Yotpo': 'yotpo.com',
            'Judge.me': 'judge.me',
            'Loox': 'loox.io',
            'Smile.io': 'smile.io',
            'Gorgias': 'gorgias.com',
            'ReCharge': 'rechargepayments.com',
            'Bold': 'boldcommerce.com',
            'Oberlo': 'oberlo.com',
        };

        for (const [appName, signature] of Object.entries(appSignatures)) {
            if (content.includes(signature)) {
                apps.push(appName);
            }
        }

        return apps;
    }

    private async getProductDataHttp(url: string, headers: Record<string, string>): Promise<ShopifyStoreData['products']> {
        try {
            const productsUrl = `${url}/products.json?limit=250`;
            const response = await axios.get(productsUrl, { headers, timeout: 5000 });

            if (response.status === 200 && response.data && response.data.products) {
                const products = response.data.products;
                const prices = products
                    .flatMap((p: any) => p.variants || [])
                    .map((v: any) => parseFloat(v.price))
                    .filter((p: number) => !isNaN(p));

                const avgPrice = prices.length > 0 ? prices.reduce((a: number, b: number) => a + b, 0) / prices.length : 0;
                const productTypes = products
                    .map((p: any) => p.product_type)
                    .filter((type: unknown): type is string => typeof type === 'string' && type.length > 0);

                const categories = [...new Set(productTypes)] as string[];

                return {
                    count: products.length,
                    avgPrice: Math.round(avgPrice * 100) / 100,
                    categories: categories.slice(0, 10),
                };
            }
        } catch {
            // Silence error
        }

        return { count: 0, avgPrice: 0, categories: [] };
    }

    private async getProductData(page: Page, url: string): Promise<ShopifyStoreData['products']> {
        try {
            const productsUrl = `${url}/products.json?limit=250`;
            const response = await page.goto(productsUrl, { waitUntil: 'domcontentloaded', timeout: 10000 });

            if (response?.ok()) {
                const data = await response.json();
                const products = data.products || [];

                const prices = products
                    .flatMap((p: { variants?: Array<{ price: string }> }) => p.variants || [])
                    .map((v: { price: string }) => parseFloat(v.price))
                    .filter((p: number) => !isNaN(p));

                const avgPrice = prices.length > 0 ? prices.reduce((a: number, b: number) => a + b, 0) / prices.length : 0;
                const productTypes = products
                    .map((p: { product_type?: string }) => p.product_type)
                    .filter((type: unknown): type is string => typeof type === 'string' && type.length > 0);
                
                const categories = [...new Set(productTypes)] as string[];

                return {
                    count: products.length,
                    avgPrice: Math.round(avgPrice * 100) / 100,
                    categories: categories.slice(0, 10),
                };
            }
        } catch {
            this.logger.debug('Could not fetch products.json, using fallback');
        }

        return { count: 0, avgPrice: 0, categories: [] };
    }

    private async checkMetadataHttp(url: string, html: string, headers: Record<string, string>): Promise<ShopifyStoreData['metadata']> {
        const metadata: ShopifyStoreData['metadata'] = {
            theme: 'Unknown',
            hasAboutPage: false,
            hasContactPage: false,
            hasBlog: false,
        };

        const themeMatch = html.match(/Shopify\.theme\s*=\s*{\s*name:\s*["']([^"']+)["']/);
        if (themeMatch) {
            metadata.theme = themeMatch[1];
        }

        const checkPage = async (pagePath: string) => {
            try {
                const res = await axios.get(`${url}${pagePath}`, { headers, timeout: 4000 });
                return res.status === 200;
            } catch {
                return false;
            }
        };

        const [hasAbout, hasContact] = await Promise.all([
            checkPage('/pages/about'),
            checkPage('/pages/contact'),
        ]);

        metadata.hasAboutPage = hasAbout;
        metadata.hasContactPage = hasContact;

        try {
            const blogRes = await axios.get(`${url}/blogs/news.json`, { headers, timeout: 4000 });
            if (blogRes.status === 200 && blogRes.data && blogRes.data.articles) {
                metadata.hasBlog = true;
                if (blogRes.data.articles.length > 0) {
                    metadata.lastBlogPost = new Date(blogRes.data.articles[0].published_at);
                }
            }
        } catch {
            metadata.hasBlog = false;
        }

        return metadata;
    }

    private async checkMetadata(page: Page, url: string): Promise<ShopifyStoreData['metadata']> {
        const metadata: ShopifyStoreData['metadata'] = {
            theme: 'Unknown',
            hasAboutPage: false,
            hasContactPage: false,
            hasBlog: false,
        };

        const content = await page.content();
        const themeMatch = content.match(/Shopify\.theme\s*=\s*{\s*name:\s*["']([^"']+)["']/);
        if (themeMatch) {
            metadata.theme = themeMatch[1];
        }

        try {
            const aboutResponse = await page.goto(`${url}/pages/about`, { waitUntil: 'domcontentloaded', timeout: 5000 });
            metadata.hasAboutPage = aboutResponse?.ok() || false;
        } catch {
            metadata.hasAboutPage = false;
        }

        try {
            const contactResponse = await page.goto(`${url}/pages/contact`, { waitUntil: 'domcontentloaded', timeout: 5000 });
            metadata.hasContactPage = contactResponse?.ok() || false;
        } catch {
            metadata.hasContactPage = false;
        }

        try {
            const blogResponse = await page.goto(`${url}/blogs/news.json`, { waitUntil: 'domcontentloaded', timeout: 5000 });
            if (blogResponse?.ok()) {
                const blogData = await blogResponse.json();
                metadata.hasBlog = true;
                if (blogData.articles && blogData.articles.length > 0) {
                    metadata.lastBlogPost = new Date(blogData.articles[0].published_at);
                }
            }
        } catch {
            metadata.hasBlog = false;
        }

        return metadata;
    }

    private extractSocialLinksFromHtml(html: string): ShopifyStoreData['socialLinks'] {
        const hrefRegex = /href=["']([^"']+)["']/gi;
        const matches: string[] = [];
        let match;
        while ((match = hrefRegex.exec(html)) !== null) {
            matches.push(match[1]);
        }

        const socialLinks: ShopifyStoreData['socialLinks'] = {};

        for (const link of matches) {
            if (link.includes('instagram.com/')) {
                const m = link.match(/instagram\.com\/([^/?]+)/);
                if (m && !m[1].includes('p/') && !m[1].includes('stories')) socialLinks.instagram = `@${m[1]}`;
            } else if (link.includes('facebook.com/')) {
                const m = link.match(/facebook\.com\/([^/?]+)/);
                if (m) socialLinks.facebook = m[1];
            } else if (link.includes('tiktok.com/@')) {
                const m = link.match(/tiktok\.com\/@([^/?]+)/);
                if (m) socialLinks.tiktok = `@${m[1]}`;
            } else if (link.includes('twitter.com/') || link.includes('x.com/')) {
                const m = link.match(/(?:twitter|x)\.com\/([^/?]+)/);
                if (m) socialLinks.twitter = `@${m[1]}`;
            } else if (link.includes('linktr.ee/') || link.includes('beacons.ai/')) {
                socialLinks.linktree = link;
            }
        }

        return socialLinks;
    }

    private async extractSocialLinks(page: Page): Promise<ShopifyStoreData['socialLinks']> {
        const links = await page.evaluate(() => {
            const anchors = Array.from(document.querySelectorAll('a[href]'));
            return anchors.map(a => a.getAttribute('href') || '');
        });

        const socialLinks: ShopifyStoreData['socialLinks'] = {};

        for (const link of links) {
            if (link.includes('instagram.com/')) {
                const match = link.match(/instagram\.com\/([^/?]+)/);
                if (match) socialLinks.instagram = `@${match[1]}`;
            } else if (link.includes('facebook.com/')) {
                const match = link.match(/facebook\.com\/([^/?]+)/);
                if (match) socialLinks.facebook = match[1];
            } else if (link.includes('tiktok.com/@')) {
                const match = link.match(/tiktok\.com\/@([^/?]+)/);
                if (match) socialLinks.tiktok = `@${match[1]}`;
            } else if (link.includes('twitter.com/') || link.includes('x.com/')) {
                const match = link.match(/(?:twitter|x)\.com\/([^/?]+)/);
                if (match) socialLinks.twitter = `@${match[1]}`;
            } else if (link.includes('linktr.ee/') || link.includes('beacons.ai/')) {
                socialLinks.linktree = link;
            }
        }

        return socialLinks;
    }

    private async deepScanStore(_page: Page, _url: string, _homepageData: any, _metadata: any) {
        this.logger.log('Deep scan enabled - scanning additional pages');
    }

    private calculateDesperationScore(data: {
        techStack: ShopifyStoreData['techStack'];
        products: ShopifyStoreData['products'];
        metadata: ShopifyStoreData['metadata'];
        socialLinks: ShopifyStoreData['socialLinks'];
    }): DesperationScore {
        const signals = {
            noEmailMarketing: !data.techStack.hasKlaviyo && !data.techStack.hasMailchimp,
            lowSocialEngagement: !!data.socialLinks.instagram && !data.socialLinks.tiktok,
            outdatedTech: data.metadata.theme === 'Debut' || data.metadata.theme === 'Brooklyn',
            noLiveChat: !data.techStack.hasIntercom && !data.techStack.apps.includes('Gorgias'),
            noFacebookPixel: !data.techStack.hasFacebookPixel,
            inactiveBlog: data.metadata.hasBlog && (!data.metadata.lastBlogPost ||
                (new Date().getTime() - data.metadata.lastBlogPost.getTime()) > 90 * 24 * 60 * 60 * 1000),
            fewProducts: data.products.count < 10 && data.products.count > 0,
        };

        let score = 0;
        if (signals.noEmailMarketing) score += 25;
        if (signals.lowSocialEngagement) score += 15;
        if (signals.outdatedTech) score += 15;
        if (signals.noLiveChat) score += 10;
        if (signals.noFacebookPixel) score += 15;
        if (signals.inactiveBlog) score += 10;
        if (signals.fewProducts) score += 10;

        const opportunities: string[] = [];
        if (signals.noEmailMarketing) opportunities.push('Email marketing automation (Klaviyo/Mailchimp)');
        if (signals.lowSocialEngagement) opportunities.push('TikTok marketing & content creation');
        if (signals.outdatedTech) opportunities.push('Modern theme redesign');
        if (signals.noLiveChat) opportunities.push('Live chat & customer support tools');
        if (signals.noFacebookPixel) opportunities.push('Facebook/Instagram retargeting ads');
        if (signals.inactiveBlog) opportunities.push('Content marketing & SEO');
        if (signals.fewProducts) opportunities.push('Product sourcing & expansion');

        const bestPitch = this.generateBestPitch(signals, opportunities);

        return {
            score: Math.min(score, 100),
            signals,
            opportunities,
            bestPitch,
        };
    }

    private generateBestPitch(signals: DesperationScore['signals'], opportunities: string[]): string {
        if (signals.noEmailMarketing && signals.noFacebookPixel) {
            return "I noticed you're missing email automation and retargeting - I can help you recover 30% of abandoned carts";
        } else if (signals.lowSocialEngagement) {
            return "Your Instagram looks great, but you're missing out on TikTok's 10x cheaper customer acquisition";
        } else if (signals.outdatedTech) {
            return "Your store has potential, but the design might be costing you 40% of conversions";
        } else if (opportunities.length > 0) {
            return `Quick win: ${opportunities[0]} could boost your revenue by 20-30%`;
        }
        return "I help Shopify stores like yours scale to 6-figures with proven strategies";
    }

    private calculateConfidence(emails: string[], techStack: ShopifyStoreData['techStack'], metadata: ShopifyStoreData['metadata']): number {
        let score = 0;

        if (emails.length > 0) score += 40;
        if (emails.length > 1) score += 20;
        if (metadata.hasContactPage) score += 15;
        if (techStack.hasGoogleAnalytics) score += 10;
        if (techStack.apps.length > 0) score += 15;

        return Math.min(score, 100);
    }

    private extractEmails(text: string): string[] {
        const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi;
        const matches = text.match(emailRegex) || [];

        return [...new Set(matches.filter(email =>
            !email.includes('example.com') &&
            !email.includes('test.com') &&
            !email.includes('sentry.io') &&
            !email.includes('wixpress.com') &&
            !email.includes('shopify.com') &&
            !email.includes('myshopify.com')
        ))];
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
            this.logger.log('Browser closed');
        }
    }
}
