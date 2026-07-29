import { Injectable } from '@nestjs/common';
// import puppeteer from 'puppeteer-extra';
// import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { Logger } from '@/utils/logger';

// puppeteer.use(StealthPlugin());

interface ScraperOptions {
    proxy?: string;
    headless?: boolean;
}

@Injectable()
export class TikTokScraperProvider {
    private readonly logger = new Logger('TikTokScraper');

    async searchProfiles(query: string, options: ScraperOptions = {}) {
        throw new Error('TikTokScraperProvider is deprecated. Use UniversalScraperProvider instead.');
    }

    async getProfileDetails(username: string, options: ScraperOptions = {}) {
        throw new Error('TikTokScraperProvider is deprecated. Use UniversalScraperProvider instead.');
    }

    private parseFollowerCount(text: string): number {
        const num = parseFloat(text.replace(/[^0-9.]/g, ''));
        if (text.includes('M')) return num * 1000000;
        if (text.includes('K')) return num * 1000;
        return num;
    }
}
