import { apiClient, Lead as ApiLead } from './apiClient';
import { Lead, LeadStatus } from "../types";

/**
 * REAL SCRAPER using backend API
 * Scrapes TikTok profiles for email addresses
 */
export const scrapeLeads = async (
  niche: string,
  onProgress?: (logs: string[]) => void
): Promise<Lead[]> => {
  const logs: string[] = [];
  const addLog = (message: string) => {
    logs.push(`[${new Date().toLocaleTimeString()}] ${message}`);
    if (onProgress) onProgress([...logs]);
  };

  try {
    addLog(`🔍 Searching TikTok for "${niche}" profiles...`);

    // Convert niche to TikTok usernames (simplified - could be enhanced with search)
    // For demo, we'll use common patterns
    const targets = [
      { platform: 'tiktok' as const, input: `@${niche.toLowerCase().replace(/\s+/g, '')}` }
    ];

    addLog(`📤 Creating scraping job for ${targets.length} target(s)...`);

    // Create job - workspaceId is extracted from JWT token by backend
    const job = await apiClient.createScrapingJob({
      targets
    });

    addLog(`✅ Job created: ${job.id}`);
    addLog(`⏳ Waiting for scraping to complete...`);

    // Wait for completion with progress updates
    const completedJob = await apiClient.waitForJobCompletion(
      job.id,
      (updatedJob) => {
        addLog(`📊 Progress: ${updatedJob.progress}% - Status: ${updatedJob.status}`);
      }
    );

    if (completedJob.status === 'FAILED') {
      addLog(`❌ Job failed: ${completedJob.error || 'Unknown error'}`);
      throw new Error(completedJob.error || 'Scraping failed');
    }

    addLog(`✅ Scraping completed! Found ${completedJob.foundLeads} lead(s)`);
    addLog(`📥 Fetching lead details...`);

    // Get results
    const { leads: apiLeads } = await apiClient.getJobResults(job.id);

    addLog(`✅ Retrieved ${apiLeads.length} lead(s)`);

    // Transform API leads to frontend format
    const transformedLeads: Lead[] = apiLeads.map((apiLead: ApiLead) => ({
      id: apiLead.id,
      storeName: apiLead.storeName,
      platform: 'Shopify', // Default platform for now
      ownerName: apiLead.storeName, // Use storeName as owner for now
      email: apiLead.email,
      instagram: `@${apiLead.storeName}`, // Placeholder
      niche: niche,
      estimatedRevenue: '$0/mo', // Not scraped yet
      status: LeadStatus.NEW,
      avatarUrl: `https://picsum.photos/seed/${apiLead.storeName.replace(/\s/g, '')}/100/100`,
      hasActiveAds: false,
      followerCount: apiLead.followerCount?.toString() || '0',
      engagementRate: '0%',
    }));

    addLog(`🎉 Scraping complete! Total: ${transformedLeads.length} leads`);

    return transformedLeads;

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    addLog(`❌ Error: ${errorMessage}`);
    console.error("Real Scraper Service Error:", error);
    throw error;
  }
};