import { useState, useRef, useEffect } from 'react';
import { discoveryService, DiscoveryMode, DiscoveryPlatform } from '../../../../services/discoveryService';
import { shopifyService } from '../../../../services/shopifyService';
import { getQuotaUsage } from '../../../../services/quotaService';
import { Lead, LeadStatus } from '../../../../types';
import { useToast } from '../../../../contexts/ToastContext';

export function useShopifyScraper(
    workspaceId: string | undefined,
    onLeadAdded: (lead: Lead) => void,
    onLeadsRefresh: () => Promise<void>
) {
    const toast = useToast();
    const [isShopifyScraperOpen, setIsShopifyScraperOpen] = useState(false);
    const [shopifyStoreUrl, setShopifyStoreUrl] = useState('');
    const [isShopifyScraping, setIsShopifyScraping] = useState(false);
    const [shopifyScrapeLogs, setShopifyScrapeLogs] = useState<string[]>([]);
    const [shopifyError, setShopifyError] = useState('');
    const [shopifyDiscoveryMode, setShopifyDiscoveryMode] = useState<'single' | 'bulk'>('single');
    const [shopifyTargetCount, setShopifyTargetCount] = useState(10);
    const [shopifySuggestions, setShopifySuggestions] = useState<string[]>([]);
    const shopifyInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isShopifyScraperOpen && shopifyInputRef.current) {
            shopifyInputRef.current.focus();
        }
    }, [isShopifyScraperOpen]);

    const addLog = (msg: string) => setShopifyScrapeLogs(prev => [...prev, msg]);

    const handleShopifyScrape = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!shopifyStoreUrl.trim()) return;

        setIsShopifyScraping(true);
        setShopifyScrapeLogs([]);
        setShopifyError('');
        setShopifySuggestions([]);

        try {
            // Check quota BEFORE scraping
            const requiredScrapes = shopifyDiscoveryMode === 'bulk' ? shopifyTargetCount : 1;
            addLog(`🔍 Checking quota (need ${requiredScrapes} scrapes)...`);

            const quota = await getQuotaUsage(workspaceId || '');
            if (!quota.isUnlimited && quota.scrapesRemaining < requiredScrapes) {
                const errorMsg = `Quota exceeded. You need ${requiredScrapes} scrapes but only have ${quota.scrapesRemaining} remaining.`;
                setShopifyError(errorMsg);
                addLog(`❌ ${errorMsg}`);
                addLog(`💡 Upgrade your plan to continue scraping.`);
                setIsShopifyScraping(false);

                toast.error(
                    'Quota Exceeded',
                    `You need ${requiredScrapes} scrapes but only have ${quota.scrapesRemaining} remaining. Upgrade to continue.`
                );
                return;
            }

            addLog(`✅ Quota check passed (${quota.scrapesRemaining} scrapes available)`);
            addLog(`🔍 Analyzing query: "${shopifyStoreUrl}"...`);
            addLog(`📊 Mode: ${shopifyDiscoveryMode === 'bulk' ? `Bulk (${shopifyTargetCount} stores)` : 'Single'}`);

            const jobResponse = await discoveryService.createDiscoveryJob({
                workspaceId: workspaceId || '',
                query: shopifyStoreUrl,
                platform: DiscoveryPlatform.SHOPIFY,
                mode: shopifyDiscoveryMode === 'bulk' ? DiscoveryMode.BULK : DiscoveryMode.SINGLE,
                targetCount: shopifyDiscoveryMode === 'bulk' ? shopifyTargetCount : 1,
            });

            if (jobResponse.mode === 'single' && jobResponse.result) {
                const result = jobResponse.result;

                addLog(`✅ Found ${result.totalFound} store(s)`);
                addLog(`📊 Confidence: ${result.confidence}%`);
                addLog(`🎯 Strategy: ${result.searchStrategy}`);

                setShopifySuggestions(result.suggestions);

                if (result.candidates.length === 0) {
                    addLog(`⚠️ No stores found. Try the suggestions below.`);
                    setIsShopifyScraping(false);
                    return;
                }

                if (result.candidates[0].url) {
                    addLog(`🌐 Scraping store: ${result.candidates[0].url}...`);

                    const scrapedResult = await shopifyService.scrapeSingleStore({
                        workspaceId: workspaceId || '',
                        storeUrl: result.candidates[0].url,
                        deepScan: true,
                    });

                    addLog(`✅ Successfully scraped ${scrapedResult.storeData.storeName}!`);

                    const newLead: Lead = {
                        id: scrapedResult.lead.id,
                        storeName: scrapedResult.lead.storeName,
                        platform: 'Shopify',
                        ownerName: scrapedResult.lead.ownerName || 'Unknown',
                        email: scrapedResult.lead.email,
                        instagram: scrapedResult.lead.instagram || '',
                        niche: scrapedResult.lead.niche,
                        estimatedRevenue: scrapedResult.lead.estimatedRevenue,
                        status: LeadStatus.NEW,
                        avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(scrapedResult.lead.storeName)}&background=6366f1&color=fff`,
                        hasActiveAds: scrapedResult.lead.hasActiveAds,
                        desperationScore: scrapedResult.storeData.desperationScore.score,
                        opportunities: scrapedResult.storeData.desperationScore.opportunities,
                        bestPitch: scrapedResult.storeData.desperationScore.bestPitch,
                        techStack: scrapedResult.storeData.techStack,
                        productCount: scrapedResult.storeData.products.count,
                    };

                    onLeadAdded(newLead);

                    setIsShopifyScraping(false);

                    toast.success(
                        `Shopify store scraped!`,
                        `${scrapedResult.storeData.storeName} - Desperation score: ${scrapedResult.storeData.desperationScore.score}%`
                    );

                    window.dispatchEvent(new CustomEvent('refresh-quota'));

                    setTimeout(() => {
                        setIsShopifyScraperOpen(false);
                        setShopifyStoreUrl('');
                        setShopifyScrapeLogs([]);
                        setShopifySuggestions([]);
                    }, 3000);
                }

            } else {
                addLog(`✅ Job created: ${jobResponse.jobId}`);
                addLog(`⏳ Processing ${shopifyTargetCount} stores in background...`);

                await discoveryService.waitForJobCompletion(
                    jobResponse.jobId,
                    (status) => {
                        addLog(`📊 Progress: ${status.progress}% - Found: ${status.foundLeads} stores`);
                    }
                );

                const results = await discoveryService.getJobResults(jobResponse.jobId);
                addLog(`✅ Completed! Found ${results.totalFound} stores with emails`);

                await onLeadsRefresh();

                setIsShopifyScraping(false);

                toast.success(
                    `Bulk Shopify discovery completed!`,
                    `${results.totalFound} stores found and saved`
                );

                window.dispatchEvent(new CustomEvent('refresh-quota'));

                setTimeout(() => {
                    setIsShopifyScraperOpen(false);
                    setShopifyStoreUrl('');
                    setShopifyScrapeLogs([]);
                }, 3000);
            }

        } catch (error: any) {
            setIsShopifyScraping(false);
            const errorMessage = error.message || 'Failed to discover Shopify stores.';

            // Check if it's a quota error from backend
            const isQuotaError = errorMessage.toLowerCase().includes('quota exceeded');

            setShopifyError(errorMessage);
            setShopifyScrapeLogs(prev => [...prev, `❌ Error: ${errorMessage}`]);

            if (isQuotaError) {
                addLog(`💡 Upgrade your plan to get more scrapes.`);
                toast.error(
                    'Quota Exceeded',
                    'You have reached your scraping limit. Upgrade your plan to continue.'
                );
            } else {
                toast.error('Shopify Discovery Failed', errorMessage);
            }

            window.dispatchEvent(new CustomEvent('refresh-quota'));
            console.error('Shopify discovery failed:', error);
        }
    };

    return {
        isShopifyScraperOpen,
        setIsShopifyScraperOpen,
        shopifyStoreUrl,
        setShopifyStoreUrl,
        isShopifyScraping,
        shopifyScrapeLogs,
        shopifyError,
        shopifyDiscoveryMode,
        setShopifyDiscoveryMode,
        shopifyTargetCount,
        setShopifyTargetCount,
        shopifySuggestions,
        shopifyInputRef,
        handleShopifyScrape,
    };
}
