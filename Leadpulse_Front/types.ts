export enum LeadStatus {
  NEW = 'New',
  CONTACTED = 'Contacted',
  REPLIED = 'Replied',
  CLOSED = 'Closed',
  LOST = 'Lost'
}

export interface Lead {
  id: string;
  storeName: string;
  platform: 'Shopify' | 'WooCommerce' | 'Magento' | 'BigCommerce';
  ownerName: string;
  email: string;
  emailVerified?: boolean; // Email validation status
  instagram: string;
  niche: string;
  estimatedRevenue: string;
  status: LeadStatus;
  avatarUrl: string;
  // New "Facebook Scraper" fields
  hasActiveAds?: boolean;
  followerCount?: string;
  engagementRate?: string;
  lastPostDate?: string;
  // Shopify scraping enriched data
  desperationScore?: number;
  opportunities?: string[];
  bestPitch?: string;
  techStack?: {
    hasKlaviyo?: boolean;
    hasMailchimp?: boolean;
    hasFacebookPixel?: boolean;
    hasIntercom?: boolean;
  };
  confidenceScore?: number;
  domain?: string;
  productCount?: number;
  avgProductPrice?: number;
}

export interface Metric {
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  icon: any;
}

export interface Plan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  popular?: boolean;
  buttonText: string;
}