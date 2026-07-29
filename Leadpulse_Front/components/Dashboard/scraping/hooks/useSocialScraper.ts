import { useState, useRef, useEffect } from 'react';
import { discoveryService, DiscoveryMode, DiscoveryPlatform, type DiscoveryFilters } from '../../../../services/discoveryService';
import { getQuotaUsage } from '../../../../services/quotaService';
import { useToast } from '../../../../contexts/ToastContext';

export function useSocialScraper(workspaceId: string | undefined, onLeadsRefresh: () => Promise<void>) {
    const toast = useToast();
    const [isScraperOpen, setIsScraperOpen] = useState(false);
    const [searchNiche, setSearchNiche] = useState('');
    const [isScraping, setIsScraping] = useState(false);
    const [scrapeLogs, setScrapeLogs] = useState<string[]>([]);
    const [scrapeError, setScrapeError] = useState('');
    const [scrapeResults, setScrapeResults] = useState<{ found: number; withEmail: number } | null>(null);
    const [discoveryMode, setDiscoveryMode] = useState<'single' | 'bulk'>('single');
    const [platform, setPlatform] = useState<'instagram' | 'tiktok'>('instagram');
    const [targetCount, setTargetCount] = useState(10);
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState<DiscoveryFilters>({});
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [confidence, setConfidence] = useState<number>(0);
    const scraperInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isScraperOpen && scraperInputRef.current) {
            scraperInputRef.current.focus();
        }
    }, [isScraperOpen]);

    const addLog = (msg: string) => setScrapeLogs(prev => [...prev, msg]);

    const handleScrape = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchNiche.trim()) return;

        setIsScraping(true);
        setScrapeLogs([]);
        setScrapeError('');
        setScrapeResults(null);
        setSuggestions([]);
        setConfidence(0);

        try {
            const requiredScrapes = discoveryMode === 'bulk' ? targetCount : 1;
            addLog(`Checking workspace quota (${requiredScrapes} scrape required)...`);

            const quota = await getQuotaUsage(workspaceId || '');
            if (!quota.isUnlimited && quota.scrapesRemaining < requiredScrapes) {
                const errorMsg = `Quota exceeded. You need ${requiredScrapes} scrapes but only have ${quota.scrapesRemaining} remaining.`;
                setScrapeError(errorMsg);
                addLog(`Quota exceeded (${quota.scrapesRemaining} remaining).`);
                addLog(`Please upgrade your subscription plan to continue.`);
                setIsScraping(false);

                toast.error(
                    'Quota Exceeded',
                    `You need ${requiredScrapes} scrapes but only have ${quota.scrapesRemaining} remaining. Upgrade to continue.`
                );
                return;
            }

            addLog(`Quota verified (${quota.scrapesRemaining} scrapes available)`);
            addLog(`Analyzing query parameters: "${searchNiche}"`);
            addLog(`Execution mode: ${discoveryMode === 'bulk' ? `Bulk (${targetCount} accounts)` : 'Single Account'}`);

            const jobResponse = await discoveryService.createDiscoveryJob({
                workspaceId: workspaceId || '',
                query: searchNiche,
                platform: platform === 'instagram' ? DiscoveryPlatform.INSTAGRAM : DiscoveryPlatform.TIKTOK,
                mode: discoveryMode === 'bulk' ? DiscoveryMode.BULK : DiscoveryMode.SINGLE,
                targetCount: discoveryMode === 'bulk' ? targetCount : 1,
                filters: showFilters ? filters : undefined,
            });

            if (jobResponse.mode === 'single' && jobResponse.result) {
                const result = jobResponse.result;

                addLog(`Discovered ${result.totalFound} profile candidate(s)`);
                addLog(`Confidence Score: ${result.confidence}%`);
                addLog(`Applied Strategy: ${result.searchStrategy}`);

                setSuggestions(result.suggestions);
                setConfidence(result.confidence);

                if (result.candidates.length === 0) {
                    addLog(`No accounts matching search criteria.`);
                    setIsScraping(false);
                    return;
                }

                addLog(`Discovery sequence completed successfully.`);

                setScrapeResults({
                    found: result.totalFound,
                    withEmail: result.candidates.length,
                });

                // Refresh leads and dispatch quota update event immediately
                await onLeadsRefresh();
                window.dispatchEvent(new CustomEvent('refresh-quota'));

                setIsScraping(false);

                toast.success(
                    `Found ${result.totalFound} profile(s)`,
                    `Confidence: ${result.confidence}%. Workspace quota updated.`
                );

                setTimeout(() => {
                    setIsScraperOpen(false);
                    setSearchNiche('');
                    setScrapeLogs([]);
                    setScrapeResults(null);
                    setSuggestions([]);
                    setConfidence(0);
                }, 4000);

            } else {
                addLog(`Discovery job registered: ${jobResponse.jobId}`);
                addLog(`Processing ${targetCount} profiles in background worker...`);

                await discoveryService.waitForJobCompletion(
                    jobResponse.jobId,
                    (status) => {
                        addLog(`Progress: ${status.progress}% - Found ${status.foundLeads} profiles`);
                    }
                );

                const results = await discoveryService.getJobResults(jobResponse.jobId);
                addLog(`Bulk process complete: Found ${results.totalFound} profiles`);

                await onLeadsRefresh();
                window.dispatchEvent(new CustomEvent('refresh-quota'));

                setScrapeResults({
                    found: results.totalFound,
                    withEmail: results.totalFound,
                });

                setIsScraping(false);

                toast.success(
                    `Bulk discovery completed`,
                    `${results.totalFound} profiles found and saved.`
                );

                setTimeout(() => {
                    setIsScraperOpen(false);
                    setSearchNiche('');
                    setScrapeLogs([]);
                    setScrapeResults(null);
                }, 3000);
            }

        } catch (error: any) {
            setIsScraping(false);
            const errorMessage = error.message || 'Failed to discover leads. Please try again.';
            const isQuotaError = errorMessage.toLowerCase().includes('quota exceeded');

            setScrapeError(errorMessage);
            setScrapeLogs(prev => [...prev, `Error: ${errorMessage}`]);

            if (isQuotaError) {
                addLog(`Upgrade plan to get additional scrapes.`);
                toast.error(
                    'Quota Exceeded',
                    'You have reached your scraping limit. Upgrade your plan to continue.'
                );
            } else {
                toast.error('Discovery Failed', errorMessage);
            }

            window.dispatchEvent(new CustomEvent('refresh-quota'));
            console.error('Discovery failed:', error);
        }
    };

    return {
        isScraperOpen,
        setIsScraperOpen,
        searchNiche,
        setSearchNiche,
        isScraping,
        scrapeLogs,
        scrapeError,
        scrapeResults,
        discoveryMode,
        setDiscoveryMode,
        platform,
        setPlatform,
        targetCount,
        setTargetCount,
        showFilters,
        setShowFilters,
        filters,
        setFilters,
        suggestions,
        confidence,
        scraperInputRef,
        handleScrape,
    };
}
