import { ScrapingApiService } from './api.service';

// Create a singleton instance that bypasses NestJS DI
export const scrapingApiService = new ScrapingApiService();

console.log('✅ Singleton ScrapingApiService instance created');
