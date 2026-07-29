import { Injectable, Inject } from '@nestjs/common';
import { Logger } from '@/utils/logger';
import { OpenAIProvider } from '@/providers/openai.provider';
import { DiscoveryCandidate, DiscoveryResult, NicheAnalysis, ShopifyDiscoveryStrategy } from '../interfaces/discovery.interface';

@Injectable()
export class ShopifyDiscoveryService {
    private readonly logger = new Logger('ShopifyDiscoveryService');

    constructor(
        @Inject(OpenAIProvider) private readonly openaiProvider: OpenAIProvider,
    ) {
        this.logger.log('✅ ShopifyDiscoveryService initialized');
        this.logger.log('   - OpenAI available:', !!this.openaiProvider);
    }

    /**
     * Main discovery method - analyzes query and finds Shopify stores
     */
    async discoverStores(query: string, targetCount: number = 10): Promise<DiscoveryResult> {
        this.logger.log(`🔍 Discovering Shopify stores for query: "${query}"`);

        // 1. Determine search strategy
        const strategy = this.determineStrategy(query);
        this.logger.log(`📋 Strategy: ${strategy.type} (confidence: ${strategy.confidence}%)`);

        // 2. Execute strategy
        let candidates: DiscoveryCandidate[] = [];

        switch (strategy.type) {
            case 'direct_url':
                candidates = await this.discoverByDirectUrl(query);
                break;
            case 'domain_lookup':
                candidates = await this.discoverByDomain(query);
                break;
            case 'name_search':
                candidates = await this.discoverByName(query, targetCount);
                break;
            case 'google_search':
                candidates = await this.discoverViaGoogle(query, targetCount);
                break;
        }

        // 3. Generate suggestions
        const suggestions = this.generateSuggestions(query, candidates);

        return {
            originalQuery: query,
            candidates,
            totalFound: candidates.length,
            confidence: strategy.confidence,
            suggestions,
            searchStrategy: strategy.type,
        };
    }

    /**
     * Determine best search strategy based on query format
     */
    private determineStrategy(query: string): ShopifyDiscoveryStrategy {
        const lowerQuery = query.toLowerCase().trim();

        // Direct Shopify URL
        if (lowerQuery.includes('.myshopify.com') || lowerQuery.includes('shopify.com/')) {
            return { type: 'direct_url', query, confidence: 95 };
        }

        // Domain (nike.com, stripe.com)
        if (this.isDomain(lowerQuery)) {
            return { type: 'domain_lookup', query, confidence: 85 };
        }

        // URL with http/https
        if (lowerQuery.startsWith('http://') || lowerQuery.startsWith('https://')) {
            return { type: 'domain_lookup', query, confidence: 80 };
        }

        // Brand/company name
        return { type: 'name_search', query, confidence: 70 };
    }

    /**
     * Check if query is a domain
     */
    private isDomain(query: string): boolean {
        const domainRegex = /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i;
        return domainRegex.test(query);
    }

    /**
     * Strategy 1: Direct Shopify URL
     */
    private async discoverByDirectUrl(url: string): Promise<DiscoveryCandidate[]> {
        this.logger.log(`🎯 Direct URL discovery: ${url}`);

        // Validate Shopify URL
        if (!this.isValidShopifyUrl(url)) {
            this.logger.warn(`⚠️ Invalid Shopify URL: ${url}`);
            return [];
        }

        // Extract store name
        const storeName = this.extractStoreName(url);

        return [{
            name: storeName,
            handle: storeName,
            url: this.normalizeShopifyUrl(url),
            platform: 'shopify',
            confidence: 95,
            metadata: {
                category: 'E-commerce',
            },
        }];
    }

    /**
     * Strategy 2: Domain lookup (nike.com → find Shopify store)
     */
    private async discoverByDomain(domain: string): Promise<DiscoveryCandidate[]> {
        this.logger.log(`🌐 Domain lookup: ${domain}`);

        const candidates: DiscoveryCandidate[] = [];

        // Clean domain
        const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '').split('/')[0];

        // Try common Shopify patterns
        const patterns = [
            `${cleanDomain.split('.')[0]}.myshopify.com`,
            `shop.${cleanDomain}`,
            `store.${cleanDomain}`,
            cleanDomain,
        ];

        for (const pattern of patterns) {
            const candidate: DiscoveryCandidate = {
                name: cleanDomain.split('.')[0],
                handle: pattern,
                url: `https://${pattern}`,
                platform: 'shopify',
                confidence: 75,
                metadata: {
                    category: 'E-commerce',
                },
            };
            candidates.push(candidate);
        }

        return candidates;
    }

    /**
     * Strategy 3: Search by brand/company name
     */
    private async discoverByName(name: string, limit: number): Promise<DiscoveryCandidate[]> {
        this.logger.log(`🔎 Name search: ${name} (limit: ${limit})`);

        // Use AI to generate potential Shopify URLs
        const suggestions = await this.generateShopifyUrlSuggestions(name);

        return suggestions.slice(0, limit).map((suggestion, index) => ({
            name: suggestion.name,
            handle: suggestion.handle,
            url: suggestion.url,
            platform: 'shopify' as const,
            confidence: Math.max(50, 80 - (index * 5)), // Decreasing confidence
            metadata: {
                category: suggestion.category || 'E-commerce',
            },
        }));
    }

    /**
     * Strategy 4: Google search for Shopify stores
     */
    private async discoverViaGoogle(query: string, limit: number): Promise<DiscoveryCandidate[]> {
        this.logger.log(`🔍 Google search: ${query}`);

        // This would use Google Custom Search API in production
        // For now, return AI-generated suggestions
        return this.discoverByName(query, limit);
    }

    /**
     * Use AI to generate potential Shopify URLs
     */
    private async generateShopifyUrlSuggestions(brandName: string): Promise<Array<{ name: string; handle: string; url: string; category?: string }>> {
        try {
            const prompt = `Given the brand/company name "${brandName}", generate 5 most likely Shopify store URLs.
            
Consider:
- Common naming patterns (brand.myshopify.com, shopbrand.com)
- Variations (thebrand, brandofficial, brandhq)
- Industry context

Return JSON array with format:
[
  {
    "name": "Brand Name",
    "handle": "brand",
    "url": "https://brand.myshopify.com",
    "category": "Fashion"
  }
]`;

            const response = await this.openaiProvider.generateCompletion(prompt, {
                temperature: 0.3,
                maxTokens: 500,
            });

            // Parse AI response
            const jsonMatch = response.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }

            // Fallback: generate basic suggestions
            return this.generateBasicSuggestions(brandName);
        } catch (error) {
            this.logger.error('AI suggestion generation failed:', error);
            return this.generateBasicSuggestions(brandName);
        }
    }

    /**
     * Fallback: Generate basic URL suggestions without AI
     */
    private generateBasicSuggestions(brandName: string): Array<{ name: string; handle: string; url: string; category?: string }> {
        const handle = brandName.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');

        return [
            {
                name: brandName,
                handle,
                url: `https://${handle}.myshopify.com`,
                category: 'E-commerce',
            },
            {
                name: brandName,
                handle: `shop${handle}`,
                url: `https://shop${handle}.com`,
                category: 'E-commerce',
            },
            {
                name: brandName,
                handle: `the${handle}`,
                url: `https://the${handle}.myshopify.com`,
                category: 'E-commerce',
            },
        ];
    }

    /**
     * Generate search suggestions for user
     */
    private generateSuggestions(originalQuery: string, candidates: DiscoveryCandidate[]): string[] {
        const suggestions: string[] = [];

        // If we found candidates, suggest variations
        if (candidates.length > 0) {
            const topCandidate = candidates[0];
            if (topCandidate.handle !== originalQuery) {
                suggestions.push(`Try: ${topCandidate.handle}`);
            }
            if (topCandidate.url !== originalQuery) {
                suggestions.push(`Try: ${topCandidate.url}`);
            }
        }

        // Suggest adding .myshopify.com if not present
        if (!originalQuery.includes('.myshopify.com')) {
            const handle = originalQuery.toLowerCase().replace(/\s+/g, '');
            suggestions.push(`Try: ${handle}.myshopify.com`);
        }

        return suggestions.slice(0, 3); // Max 3 suggestions
    }

    /**
     * Validate Shopify URL
     */
    private isValidShopifyUrl(url: string): boolean {
        return url.includes('.myshopify.com') || url.includes('shopify.com/');
    }

    /**
     * Extract store name from Shopify URL
     */
    private extractStoreName(url: string): string {
        const match = url.match(/([a-z0-9-]+)\.myshopify\.com/i);
        return match ? match[1] : 'unknown';
    }

    /**
     * Normalize Shopify URL
     */
    private normalizeShopifyUrl(url: string): string {
        if (!url.startsWith('http')) {
            url = 'https://' + url;
        }
        return url.replace(/\/$/, '');
    }
}
