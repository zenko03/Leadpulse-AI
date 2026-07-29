import React from 'react';
import { Card, Button } from '../../ui';
import { Users, Mail, DollarSign, TrendingUp, Plus, Instagram, ShoppingBag } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPie, Pie, Cell } from 'recharts';
import { Lead } from '../../../types';

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#64748b'];

interface OverviewViewProps {
    stats: { totalLeads: number; emailsSent: number; revenuePotentialFormatted: string };
    chartData: Array<{ name: string; leads: number }>;
    platformData: Array<{ name: string; value: number }>;
    recentLeads: Lead[];
    onViewChange: (view: 'leads' | 'campaigns' | 'analytics') => void;
    onOpenSocialScraper: () => void;
    onOpenShopifyScraper: () => void;
}

export function OverviewView({
    stats,
    chartData,
    platformData,
    recentLeads,
    onViewChange,
    onOpenSocialScraper,
    onOpenShopifyScraper,
}: OverviewViewProps) {
    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 bg-white border-slate-200/80 hover:border-indigo-500/40 transition-all cursor-pointer shadow-sm hover:shadow-md" onClick={() => onViewChange('leads')}>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
                            <Users className="w-5 h-5" />
                        </div>
                        <h3 className="text-xs uppercase font-bold tracking-wider text-slate-600">Total Discovered Leads</h3>
                    </div>
                    <p className="text-3xl font-extrabold text-slate-900 mb-1">{stats.totalLeads}</p>
                    <p className="text-xs text-slate-500 font-medium">Click to view lead table</p>
                </Card>

                <Card className="p-6 bg-white border-slate-200/80 hover:border-emerald-500/40 transition-all cursor-pointer shadow-sm hover:shadow-md" onClick={() => onViewChange('campaigns')}>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-emerald-50 rounded-lg text-emerald-600 border border-emerald-100">
                            <Mail className="w-5 h-5" />
                        </div>
                        <h3 className="text-xs uppercase font-bold tracking-wider text-slate-600">Outreach Emails Sent</h3>
                    </div>
                    <p className="text-3xl font-extrabold text-slate-900 mb-1">{stats.emailsSent}</p>
                    <p className="text-xs text-slate-500 font-medium">Manage campaign workflows</p>
                </Card>

                <Card className="p-6 bg-white border-slate-200/80 hover:border-indigo-500/40 transition-all cursor-pointer shadow-sm hover:shadow-md" onClick={() => onViewChange('analytics')}>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
                            <DollarSign className="w-5 h-5" />
                        </div>
                        <h3 className="text-xs uppercase font-bold tracking-wider text-slate-600">Pipeline Revenue Potential</h3>
                    </div>
                    <p className="text-3xl font-extrabold text-slate-900 mb-1">{stats.revenuePotentialFormatted}</p>
                    <p className="text-xs text-slate-500 font-medium">View detailed analytics</p>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="h-[350px] p-6 bg-white border-slate-200/80 flex flex-col shadow-sm">
                    <h3 className="font-bold text-slate-900 mb-4 text-xs uppercase tracking-wider">Lead Extraction Velocity (7 Days)</h3>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                                <Area type="monotone" dataKey="leads" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorLeads)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="h-[350px] p-6 bg-white border-slate-200/80 flex flex-col shadow-sm">
                    <h3 className="font-bold text-slate-900 mb-4 text-xs uppercase tracking-wider">Platform Discovery Breakout</h3>
                    <div className="flex-1 w-full min-h-0 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <RechartsPie width={400} height={400}>
                                <Pie
                                    data={platformData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {platformData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                            </RechartsPie>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center gap-4 text-xs font-semibold text-slate-700 mt-2">
                        {platformData.map((entry, index) => (
                            <div key={entry.name} className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[index] }} />
                                <span>{entry.name}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card className="p-6 bg-white border-slate-200/80 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-4 text-xs uppercase tracking-wider">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button onClick={onOpenSocialScraper} className="justify-start h-auto py-4 px-5 bg-slate-50 border border-slate-200 hover:bg-indigo-50/50 hover:border-indigo-200 text-slate-900 transition-all">
                        <Instagram className="w-5 h-5 mr-3 text-indigo-600 shrink-0" />
                        <div className="text-left">
                            <p className="font-semibold text-sm text-slate-900">Social Media Scraper</p>
                            <p className="text-xs text-slate-500 font-normal">Target creator & brand leads on IG / TikTok</p>
                        </div>
                    </Button>
                    <Button onClick={onOpenShopifyScraper} className="justify-start h-auto py-4 px-5 bg-slate-50 border border-slate-200 hover:bg-emerald-50/50 hover:border-emerald-200 text-slate-900 transition-all">
                        <ShoppingBag className="w-5 h-5 mr-3 text-emerald-600 shrink-0" />
                        <div className="text-left">
                            <p className="font-semibold text-sm text-slate-900">Shopify Store Scraper</p>
                            <p className="text-xs text-slate-500 font-normal">Extract e-commerce store metrics & pitches</p>
                        </div>
                    </Button>
                </div>
            </Card>
        </div>
    );
}
