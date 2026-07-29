// Main Dashboard export
export { default } from './DashboardMain';

// Shared components
export * from './shared';

// Hooks exports (if needed elsewhere)
export { useLeads } from './leads/hooks/useLeads';
export { useLeadExport } from './leads/hooks/useLeadExport';
export { useCampaigns } from './campaigns/hooks/useCampaigns';
export { useAnalytics } from './analytics/hooks/useAnalytics';
export { useSocialScraper } from './scraping/hooks/useSocialScraper';
export { useShopifyScraper } from './scraping/hooks/useShopifyScraper';
export { useEmailGenerator } from './email/hooks/useEmailGenerator';

// View components exports (if needed elsewhere)
export { LeadsView } from './leads/LeadsView';
export { CampaignsView } from './campaigns/CampaignsView';
export { AnalyticsView } from './analytics/AnalyticsView';
export { OverviewView } from './overview/OverviewView';
