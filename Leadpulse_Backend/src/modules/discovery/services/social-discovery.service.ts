import { Injectable, Inject } from '@nestjs/common';
import { Logger } from '@/utils/logger';
import { SocialScraperProvider } from '@/providers/social-scraper.provider';
import { DiscoveryCandidate, DiscoveryResult } from '../interfaces/discovery.interface';
import { DiscoveryFiltersDto } from '../dto/create-discovery-job.dto';
import { prisma } from '@/config/database.config';

@Injectable()
export class SocialDiscoveryService {
    private readonly logger = new Logger('SocialDiscoveryService');

    constructor(
        @Inject(SocialScraperProvider) private readonly socialScraper: SocialScraperProvider,
    ) {
        this.logger.log('✅ SocialDiscoveryService initialized');
        this.logger.log('   - SocialScraper available:', !!this.socialScraper);
    }

    /**
     * Main discovery method - scrapes real social accounts
     */
    async discoverAccounts(
        query: string,
        platform: 'tiktok' | 'instagram',
        targetCount: number = 10,
        filters?: DiscoveryFiltersDto,
    ): Promise<DiscoveryResult> {
        this.logger.log(`🔍 Discovering ${platform} accounts for query: "${query}"`);

        const candidates: DiscoveryCandidate[] = [];

        // Determine if it's a username or hashtag search
        const isUsername = query.startsWith('@') || this.looksLikeUsername(query);
        const isHashtag = query.startsWith('#');

        if (isUsername) {
            // Direct username lookup
            const username = query.replace('@', '');
            try {
                const accountData = await this.socialScraper.scrapeAccount(username, { platform });

                candidates.push({
                    name: accountData.displayName,
                    handle: `@${accountData.username}`,
                    url: this.buildProfileUrl(accountData.username, platform),
                    platform,
                    confidence: accountData.confidenceScore,
                    metadata: {
                        followers: accountData.followers,
                        verified: accountData.isVerified,
                        category: accountData.category || undefined,
                        bio: accountData.bio,
                        website: accountData.website || undefined,
                    },
                });

                // Save to database if email found
                if (accountData.email) {
                    // We'll save this later in the discovery service
                }
            } catch (error: any) {
                this.logger.error(`Failed to scrape @${username}:`, error.message);
            }
        } else if (isHashtag || !isUsername) {
            // Hashtag or niche search
            const hashtag = isHashtag ? query.replace('#', '') : query;

            try {
                const usernames = await this.socialScraper.searchByHashtag(hashtag, platform, targetCount);
                this.logger.log(`Found ${usernames.length} accounts for #${hashtag}`);

                // Scrape each account (limit to avoid rate limits)
                const limit = Math.min(usernames.length, targetCount);
                for (let i = 0; i < limit; i++) {
                    try {
                        const accountData = await this.socialScraper.scrapeAccount(usernames[i], { platform });

                        // Apply filters
                        if (filters) {
                            if (filters.minFollowers && accountData.followers < filters.minFollowers) continue;
                            if (filters.maxFollowers && accountData.followers > filters.maxFollowers) continue;
                            if (filters.isVerified !== undefined && accountData.isVerified !== filters.isVerified) continue;
                            if (filters.hasEmail && !accountData.email) continue;
                        }

                        candidates.push({
                            name: accountData.displayName,
                            handle: `@${accountData.username}`,
                            url: this.buildProfileUrl(accountData.username, platform),
                            platform,
                            confidence: accountData.confidenceScore,
                            metadata: {
                                followers: accountData.followers,
                                verified: accountData.isVerified,
                                category: accountData.category || undefined,
                                bio: accountData.bio,
                                website: accountData.website || undefined,
                            },
                        });

                        // Small delay to avoid rate limits
                        await this.delay(2000);
                    } catch (error: any) {
                        this.logger.warn(`Failed to scrape ${usernames[i]}:`, error.message);
                    }
                }
            } catch (error: any) {
                this.logger.error(`Hashtag search failed:`, error.message);
            }
        }

        // Generate suggestions
        const suggestions = this.generateSuggestions(query, candidates, platform);

        return {
            originalQuery: query,
            candidates,
            totalFound: candidates.length,
            confidence: candidates.length > 0 ? 85 : 50,
            suggestions,
            searchStrategy: isUsername ? 'username' : 'hashtag_analysis',
        };
    }

    private looksLikeUsername(query: string): boolean {
        return /^[a-z0-9_.]+$/i.test(query) && query.length <= 30;
    }

    private buildProfileUrl(username: string, platform: 'tiktok' | 'instagram'): string {
        const cleanUsername = username.replace('@', '');
        return platform === 'tiktok'
            ? `https://www.tiktok.com/@${cleanUsername}`
            : `https://www.instagram.com/${cleanUsername}`;
    }

    private generateSuggestions(originalQuery: string, candidates: DiscoveryCandidate[], platform: string): string[] {
        const suggestions: string[] = [];

        if (candidates.length > 0) {
            const topCandidate = candidates[0];
            if (topCandidate.handle !== originalQuery) {
                suggestions.push(`Try: ${topCandidate.handle}`);
            }
        }

        // Suggest hashtag search
        if (!originalQuery.startsWith('#')) {
            suggestions.push(`Try: #${originalQuery.replace(/\s+/g, '')}`);
        }

        // Suggest related hashtags
        if (originalQuery.toLowerCase().includes('fitness')) {
            suggestions.push('Try: #fitnessmotivation');
        } else if (originalQuery.toLowerCase().includes('fashion')) {
            suggestions.push('Try: #fashionblogger');
        } else {
            suggestions.push(`Try: #${originalQuery}tips`);
        }

        return suggestions.slice(0, 3);
    }

    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
