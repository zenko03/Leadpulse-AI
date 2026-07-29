import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Sidebar, DashboardHeader } from './shared';
import { useStripePaymentCallback } from '../../hooks/useStripePaymentCallback';
import { useLeads } from './leads/hooks/useLeads';
import { useCampaigns } from './campaigns/hooks/useCampaigns';
import { useAnalytics } from './analytics/hooks/useAnalytics';
import { useSocialScraper } from './scraping/hooks/useSocialScraper';
import { useShopifyScraper } from './scraping/hooks/useShopifyScraper';
import { useEmailGenerator } from './email/hooks/useEmailGenerator';
import { CreateCampaignModal } from '../CreateCampaignModal';
import { SocialScraperModal } from './scraping/SocialScraperModal';
import { ShopifyScraperModal } from './scraping/ShopifyScraperModal';
import { EmailGeneratorModal } from './email/EmailGeneratorModal';

import { LeadsView } from './leads/LeadsView';
import { CampaignsView } from './campaigns/CampaignsView';
import { AnalyticsView } from './analytics/AnalyticsView';
import { OverviewView } from './overview/OverviewView';

interface DashboardProps {
    onNavigate: (page: string) => void;
}

type DashboardView = 'overview' | 'leads' | 'campaigns' | 'analytics';

export default function Dashboard({ onNavigate }: DashboardProps) {
    const { user, workspace, logout } = useAuth();
    const [currentView, setCurrentView] = useState<DashboardView>('overview');
    const [isCreatingCampaign, setIsCreatingCampaign] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useStripePaymentCallback();

    const leadsHook = useLeads();
    const campaignsHook = useCampaigns();
    const analyticsHook = useAnalytics();

    const socialScraperHook = useSocialScraper(workspace?.id, leadsHook.loadLeads);
    const shopifyScraperHook = useShopifyScraper(
        workspace?.id,
        leadsHook.addLead,
        leadsHook.loadLeads
    );
    const emailHook = useEmailGenerator(workspace?.id, leadsHook.updateLeadStatus);

    const viewTitles: Record<DashboardView, { title: string; subtitle: string }> = {
        overview: { title: 'Dashboard Overview', subtitle: 'Welcome back! Track your real-time leads and campaign performance.' },
        leads: { title: 'Lead Management', subtitle: 'Manage, search, and extract contacts from discovered store leads.' },
        campaigns: { title: 'Email Campaigns', subtitle: 'Create and monitor automated cold outreach campaigns.' },
        analytics: { title: 'Analytics & Insights', subtitle: 'Pipeline metrics, discovery breakout, and conversion trends.' },
    };

    const renderView = () => {
        switch (currentView) {
            case 'overview':
                return (
                    <OverviewView
                        stats={analyticsHook.overviewStats}
                        chartData={analyticsHook.chartData}
                        platformData={analyticsHook.platformData}
                        recentLeads={leadsHook.leads.slice(0, 5)}
                        onViewChange={setCurrentView}
                        onOpenSocialScraper={() => socialScraperHook.setIsScraperOpen(true)}
                        onOpenShopifyScraper={() => shopifyScraperHook.setIsShopifyScraperOpen(true)}
                    />
                );
            case 'leads':
                return (
                    <LeadsView
                        leads={leadsHook.leads}
                        newLeadIds={leadsHook.newLeadIds}
                        isLoading={leadsHook.isLoading}
                        onGenerateEmail={emailHook.handleGenerateEmail}
                        onOpenSocialScraper={() => socialScraperHook.setIsScraperOpen(true)}
                        onOpenShopifyScraper={() => shopifyScraperHook.setIsShopifyScraperOpen(true)}
                        socialScraperHook={socialScraperHook}
                        shopifyScraperHook={shopifyScraperHook}
                        emailHook={emailHook}
                    />
                );
            case 'campaigns':
                return (
                    <CampaignsView
                        campaigns={campaignsHook.campaigns}
                        isLoading={campaignsHook.isLoading}
                        onCreateCampaign={() => setIsCreatingCampaign(true)}
                    />
                );
            case 'analytics':
                return (
                    <AnalyticsView
                        overviewStats={analyticsHook.overviewStats}
                        platformData={analyticsHook.platformData}
                        chartData={analyticsHook.chartData}
                        analyticsMetrics={analyticsHook.analyticsMetrics}
                        isLoading={analyticsHook.isLoading}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900 antialiased">
            {/* Sidebar Navigation */}
            <Sidebar
                currentView={currentView}
                onViewChange={setCurrentView}
                onLogout={logout}
                userName={user?.name}
                userEmail={user?.email}
                workspaceId={workspace?.id}
                currentPlan={workspace?.plan}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col overflow-hidden w-full bg-slate-50">
                <DashboardHeader
                    title={viewTitles[currentView].title}
                    subtitle={viewTitles[currentView].subtitle}
                    onMenuClick={() => setIsSidebarOpen(true)}
                />

                <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50">
                    {renderView()}
                </div>
            </main>

            {/* Modals */}
            <CreateCampaignModal
                isOpen={isCreatingCampaign}
                onClose={() => setIsCreatingCampaign(false)}
                onCampaignCreated={campaignsHook.handleCampaignCreated}
            />

            <SocialScraperModal
                isOpen={socialScraperHook.isScraperOpen}
                onClose={() => socialScraperHook.setIsScraperOpen(false)}
                searchNiche={socialScraperHook.searchNiche}
                setSearchNiche={socialScraperHook.setSearchNiche}
                isScraping={socialScraperHook.isScraping}
                scrapeLogs={socialScraperHook.scrapeLogs}
                scrapeError={socialScraperHook.scrapeError}
                scrapeResults={socialScraperHook.scrapeResults}
                suggestions={socialScraperHook.suggestions}
                confidence={socialScraperHook.confidence}
                discoveryMode={socialScraperHook.discoveryMode}
                setDiscoveryMode={socialScraperHook.setDiscoveryMode}
                platform={socialScraperHook.platform}
                setPlatform={socialScraperHook.setPlatform}
                targetCount={socialScraperHook.targetCount}
                setTargetCount={socialScraperHook.setTargetCount}
                showFilters={socialScraperHook.showFilters}
                setShowFilters={socialScraperHook.setShowFilters}
                handleScrape={socialScraperHook.handleScrape}
                scraperInputRef={socialScraperHook.scraperInputRef}
            />

            <ShopifyScraperModal
                isOpen={shopifyScraperHook.isShopifyScraperOpen}
                onClose={() => shopifyScraperHook.setIsShopifyScraperOpen(false)}
                shopifyStoreUrl={shopifyScraperHook.shopifyStoreUrl}
                setShopifyStoreUrl={shopifyScraperHook.setShopifyStoreUrl}
                isShopifyScraping={shopifyScraperHook.isShopifyScraping}
                shopifyScrapeLogs={shopifyScraperHook.shopifyScrapeLogs}
                shopifyError={shopifyScraperHook.shopifyError}
                shopifySuggestions={shopifyScraperHook.shopifySuggestions}
                shopifyDiscoveryMode={shopifyScraperHook.shopifyDiscoveryMode}
                setShopifyDiscoveryMode={shopifyScraperHook.setShopifyDiscoveryMode}
                shopifyTargetCount={shopifyScraperHook.shopifyTargetCount}
                setShopifyTargetCount={shopifyScraperHook.setShopifyTargetCount}
                handleShopifyScrape={shopifyScraperHook.handleShopifyScrape}
                shopifyInputRef={shopifyScraperHook.shopifyInputRef}
            />

            <EmailGeneratorModal
                isOpen={!!emailHook.selectedLead}
                onClose={emailHook.closeEmailModal}
                selectedLead={emailHook.selectedLead}
                generatedEmail={emailHook.generatedEmail}
                isGeneratingEmail={emailHook.isGeneratingEmail}
                isSendingEmail={emailHook.isSendingEmail}
                emailSendStatus={emailHook.emailSendStatus}
                emailErrorMessage={emailHook.emailErrorMessage}
                onSendEmail={emailHook.handleSendEmail}
                onRegenerate={() => emailHook.selectedLead && emailHook.handleGenerateEmail(emailHook.selectedLead)}
            />
        </div>
    );
}
