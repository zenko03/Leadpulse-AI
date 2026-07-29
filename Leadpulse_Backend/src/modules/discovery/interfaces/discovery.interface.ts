export interface DiscoveryCandidate {
    name: string;
    handle: string;
    url: string;
    platform: 'shopify' | 'tiktok' | 'instagram';
    confidence: number; // 0-100
    metadata: {
        followers?: number;
        verified?: boolean;
        category?: string;
        location?: string;
        bio?: string;
        website?: string;
        estimatedRevenue?: string;
    };
}

export interface DiscoveryResult {
    originalQuery: string;
    candidates: DiscoveryCandidate[];
    totalFound: number;
    confidence: number;
    suggestions: string[]; // "Try also: @nike, nikeofficial.com"
    searchStrategy: string; // "Direct URL", "Domain lookup", "Name search", "Niche discovery"
}

export interface NicheAnalysis {
    keywords: string[];
    hashtags: string[];
    relatedNiches: string[];
    targetAudience: string;
    confidence: number;
}

export interface ShopifyDiscoveryStrategy {
    type: 'direct_url' | 'domain_lookup' | 'name_search' | 'google_search';
    query: string;
    confidence: number;
}

export interface SocialDiscoveryStrategy {
    type: 'username' | 'hashtag_analysis' | 'location_search' | 'competitor_analysis' | 'trend_analysis';
    query: string;
    confidence: number;
}
