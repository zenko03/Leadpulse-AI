import React from 'react';
import { Card, Button, Badge, cn } from '../../ui';
import { Mail, Plus, Loader2 } from 'lucide-react';
import type { Campaign } from '../../../services/campaignService';

interface CampaignsViewProps {
    campaigns: Campaign[];
    isLoading: boolean;
    onCreateCampaign: () => void;
}

export function CampaignsView({ campaigns, isLoading, onCreateCampaign }: CampaignsViewProps) {
    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">Active Email Campaigns</h2>
                    <p className="text-xs text-slate-500">Monitor cold outreach campaigns and response rates</p>
                </div>
                <Button onClick={onCreateCampaign} className="bg-indigo-600 hover:bg-indigo-500 text-white">
                    <Plus className="w-4 h-4 mr-2" /> Create Campaign
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {campaigns.map((campaign) => (
                    <Card key={campaign.id} className="bg-white border-slate-200/80 shadow-sm hover:shadow-md transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                <Mail className="w-5 h-5" />
                            </div>
                            <Badge className={cn(
                                "capitalize font-bold text-[10px]",
                                campaign.status === 'ACTIVE' ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                    campaign.status === 'DRAFT' ? "bg-slate-100 text-slate-600 border-slate-200" :
                                        "bg-indigo-50 text-indigo-700 border-indigo-200"
                            )}>
                                {campaign.status}
                            </Badge>
                        </div>

                        <h3 className="font-bold text-slate-900 text-base mb-1">{campaign.name}</h3>
                        <p className="text-xs text-slate-500 mb-4 font-normal">Target: E-commerce Store Owners • Cold Outreach</p>

                        <div className="space-y-1.5 mb-4">
                            <div className="flex justify-between text-xs font-semibold text-slate-600">
                                <span>Progress</span>
                                <span className="text-indigo-600 font-bold">{campaign.progress}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${campaign.progress}%` }} />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 py-3 border-t border-slate-100 bg-slate-50/50 rounded-lg px-2">
                            <div className="text-center">
                                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Sent</p>
                                <p className="text-sm font-extrabold text-slate-900">{campaign.sent}</p>
                            </div>
                            <div className="text-center border-l border-slate-200">
                                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Open Rate</p>
                                <p className="text-sm font-extrabold text-slate-900">{campaign.openRate}</p>
                            </div>
                            <div className="text-center border-l border-slate-200">
                                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Reply Rate</p>
                                <p className="text-sm font-extrabold text-slate-900">{campaign.replyRate}</p>
                            </div>
                        </div>
                    </Card>
                ))}

                <button
                    onClick={onCreateCampaign}
                    className="border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center p-6 text-slate-500 hover:text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50/20 transition-all h-[240px] bg-white/50"
                >
                    <Plus className="w-8 h-8 mb-2 opacity-60 text-indigo-600" />
                    <span className="font-semibold text-sm text-slate-700">New Campaign</span>
                </button>
            </div>
        </div>
    );
}
