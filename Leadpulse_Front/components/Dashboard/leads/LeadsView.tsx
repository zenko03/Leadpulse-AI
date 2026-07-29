import React from 'react';
import { Lead } from '../../../types';
import { Button, Badge, cn } from '../../ui';
import { Search, Filter, Download, Instagram, ShoppingBag, Sparkles, MoreHorizontal, Zap, ChevronLeft, ChevronRight, Loader2, Check } from 'lucide-react';
import { useLeadExport } from './hooks/useLeadExport';

interface LeadsViewProps {
    leads: Lead[];
    newLeadIds: Set<string>;
    isLoading: boolean;
    onGenerateEmail: (lead: Lead) => void;
    onOpenSocialScraper: () => void;
    onOpenShopifyScraper: () => void;
    socialScraperHook: any;
    shopifyScraperHook: any;
    emailHook: any;
}

export function LeadsView({
    leads,
    newLeadIds,
    isLoading,
    onGenerateEmail,
    onOpenSocialScraper,
    onOpenShopifyScraper,
}: LeadsViewProps) {
    const { exportStatus, exportToCSV } = useLeadExport();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            {/* Top Toolbar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="relative flex-1 w-full md:max-w-md">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search leads by store, handle, or email..."
                        className="w-full bg-white border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all"
                    />
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <Button variant="outline" size="sm" className="flex-1 md:flex-none">
                        <Filter className="w-4 h-4 mr-2" />
                        Filters
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        className={cn(
                            "flex-1 md:flex-none transition-all duration-300",
                            exportStatus === 'success' && "border-emerald-500 text-emerald-700 bg-emerald-50"
                        )}
                        onClick={() => exportToCSV(leads)}
                        disabled={exportStatus === 'loading'}
                    >
                        {exportStatus === 'loading' ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : exportStatus === 'success' ? (
                            <Check className="w-4 h-4 mr-2" />
                        ) : (
                            <Download className="w-4 h-4 mr-2" />
                        )}
                        {exportStatus === 'loading' ? 'Exporting...' : exportStatus === 'success' ? 'Exported!' : 'Export CSV'}
                    </Button>
                    <Button size="sm" onClick={onOpenSocialScraper} className="flex-1 md:flex-none" variant="outline">
                        <Instagram className="w-4 h-4 mr-1 text-indigo-600" />
                        Social Scraper
                    </Button>
                    <Button size="sm" onClick={onOpenShopifyScraper} className="flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-500 text-white">
                        <ShoppingBag className="w-4 h-4 mr-1" />
                        Shopify Scraper
                    </Button>
                </div>
            </div>

            {/* Status Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1">
                {['All Leads', 'New', 'Contacted', 'Replied', 'Qualified', 'Lost'].map((status, i) => (
                    <button
                        key={status}
                        className={cn(
                            "px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors border shadow-xs",
                            i === 0
                                ? "bg-indigo-600 text-white border-indigo-600"
                                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900"
                        )}
                    >
                        {status}
                    </button>
                ))}
            </div>

            {/* Main Lead Table */}
            <div className="rounded-xl border border-slate-200/80 overflow-hidden bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-3.5 text-xs uppercase tracking-wider">Store & Owner Info</th>
                                <th className="px-6 py-3.5 text-xs uppercase tracking-wider">Metrics & Signals</th>
                                <th className="px-6 py-3.5 text-xs uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3.5 text-xs uppercase tracking-wider">Last Activity</th>
                                <th className="px-6 py-3.5 text-xs uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {leads.map((lead) => (
                                <tr key={lead.id} className="hover:bg-slate-50/80 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden relative shrink-0">
                                                <img src={lead.avatarUrl} alt={lead.ownerName} className="w-full h-full object-cover" />
                                                {lead.desperationScore && lead.desperationScore >= 70 && (
                                                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center border-2 border-white">
                                                        <Zap className="w-2.5 h-2.5 text-white" />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="font-bold text-slate-900">{lead.storeName}</p>
                                                    {lead.desperationScore && (
                                                        <Badge className={cn(
                                                            "text-[10px] px-2 py-0.5 font-bold border",
                                                            lead.desperationScore >= 80 ? "bg-red-50 text-red-700 border-red-200" :
                                                                lead.desperationScore >= 70 ? "bg-amber-50 text-amber-700 border-amber-200" :
                                                                    "bg-slate-100 text-slate-700 border-slate-200"
                                                        )}>
                                                            {lead.desperationScore}% Score
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <a href={`mailto:${lead.email}`} className="text-xs font-semibold text-slate-600 hover:text-indigo-600">
                                                        {lead.email}
                                                    </a>
                                                    {lead.emailVerified !== undefined && (
                                                        <span className={cn(
                                                            "text-[10px] px-1.5 py-0.2 font-bold rounded",
                                                            lead.emailVerified
                                                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                                : "bg-slate-100 text-slate-600 border border-slate-200"
                                                        )}>
                                                            {lead.emailVerified ? "MX Verified" : "Unverified"}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1">
                                            <div className="text-xs font-bold text-slate-800">
                                                {lead.estimatedRevenue}
                                            </div>
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <Badge className={cn("text-[10px] px-2 py-0.5 font-bold", lead.hasActiveAds ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200")}>
                                                    {lead.hasActiveAds ? "Ads Active" : "No Ads"}
                                                </Badge>
                                                {lead.techStack?.hasKlaviyo && (
                                                    <Badge className="text-[10px] px-2 py-0.5 bg-indigo-50 text-indigo-700 border-indigo-200">
                                                        Klaviyo
                                                    </Badge>
                                                )}
                                                {lead.productCount && lead.productCount > 0 && (
                                                    <span className="text-[10px] font-semibold text-slate-500">{lead.productCount} products</span>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={cn(
                                            "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border",
                                            lead.status === 'New' && "bg-blue-50 text-blue-700 border-blue-200",
                                            lead.status === 'Contacted' && "bg-amber-50 text-amber-700 border-amber-200",
                                            lead.status === 'Replied' && "bg-emerald-50 text-emerald-700 border-emerald-200",
                                            lead.status === 'Lost' && "bg-slate-100 text-slate-600 border-slate-200",
                                        )}>
                                            {lead.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 text-xs font-medium">
                                        {lead.status === 'New' ? 'Never' : '2 days ago'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => onGenerateEmail(lead)}>
                                                <Sparkles className="w-4 h-4 text-indigo-600" />
                                            </Button>
                                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                                                <MoreHorizontal className="w-4 h-4 text-slate-500" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>Showing {leads.length} leads</span>
                    <div className="flex gap-1.5">
                        <button className="p-1 hover:bg-slate-200 rounded text-slate-600"><ChevronLeft className="w-4 h-4" /></button>
                        <button className="p-1 hover:bg-slate-200 rounded text-slate-600"><ChevronRight className="w-4 h-4" /></button>
                    </div>
                </div>
            </div>
        </div>
    );
}
