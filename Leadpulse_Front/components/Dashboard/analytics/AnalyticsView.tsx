import React from 'react';
import { Card, Button } from '../../ui';
import { Calendar, Download, DollarSign, MousePointerClick, Megaphone, ArrowUpRight, Loader2 } from 'lucide-react';
import { BarChart, Bar, PieChart as RechartsPie, Pie, Cell, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#64748b'];

interface AnalyticsViewProps {
    overviewStats: { totalLeads: number; emailsSent: number; revenuePotentialFormatted: string };
    platformData: Array<{ name: string; value: number }>;
    chartData: Array<{ name: string; leads: number }>;
    analyticsMetrics: {
        pipelineValue: number;
        avgClickRate: number;
        meetingsBooked: number;
        leadsBySource: any[];
        leadsByNiche: any[];
    };
    isLoading: boolean;
}

export function AnalyticsView({
    overviewStats,
    platformData,
    chartData,
    analyticsMetrics,
    isLoading,
}: AnalyticsViewProps) {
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
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">Performance Analytics</h2>
                    <p className="text-xs text-slate-500">Pipeline metric trends and acquisition breakdown</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                        <Calendar className="w-4 h-4 mr-2" /> Last 30 Days
                    </Button>
                    <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" /> Export Report
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 bg-white border-slate-200/80 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-emerald-50 rounded-lg text-emerald-600 border border-emerald-100">
                            <DollarSign className="w-4 h-4" />
                        </div>
                        <h3 className="text-xs uppercase font-bold tracking-wider text-slate-600">Pipeline Value</h3>
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900 mb-1">
                        ${analyticsMetrics.pipelineValue.toLocaleString()}
                    </p>
                    <p className="text-xs font-semibold text-emerald-600 flex items-center">
                        <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> +12% vs last month
                    </p>
                </Card>

                <Card className="p-6 bg-white border-slate-200/80 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
                            <MousePointerClick className="w-4 h-4" />
                        </div>
                        <h3 className="text-xs uppercase font-bold tracking-wider text-slate-600">Avg. Click Rate</h3>
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900 mb-1">
                        {analyticsMetrics.avgClickRate}%
                    </p>
                    <p className="text-xs font-semibold text-emerald-600 flex items-center">
                        <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> +0.4% vs last month
                    </p>
                </Card>

                <Card className="p-6 bg-white border-slate-200/80 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-600 border border-indigo-100">
                            <Megaphone className="w-4 h-4" />
                        </div>
                        <h3 className="text-xs uppercase font-bold tracking-wider text-slate-600">Meetings Booked</h3>
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900 mb-1">
                        {analyticsMetrics.meetingsBooked}
                    </p>
                    <p className="text-xs text-slate-500 font-medium">Monthly Goal: 30</p>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="h-[350px] p-6 bg-white border-slate-200/80 flex flex-col shadow-sm">
                    <h3 className="font-bold text-slate-900 mb-4 text-xs uppercase tracking-wider">Lead Acquisition Source</h3>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[
                                { name: 'Instagram', value: 65 },
                                { name: 'Shopify Direct', value: 45 },
                                { name: 'TikTok', value: 30 },
                                { name: 'Social Linktree', value: 15 },
                            ]}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="h-[350px] p-6 bg-white border-slate-200/80 flex flex-col shadow-sm">
                    <h3 className="font-bold text-slate-900 mb-4 text-xs uppercase tracking-wider">Lead Niche Distribution</h3>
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
        </div>
    );
}
