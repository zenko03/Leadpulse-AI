import React from 'react';
import { LayoutDashboard, Users, Mail, BarChart3, Settings, LogOut, Crown, Sparkles } from 'lucide-react';
import { cn, Button } from '../../ui';
import { Logo } from '../../Logo';

type DashboardView = 'overview' | 'leads' | 'campaigns' | 'analytics';

interface SidebarProps {
    currentView: DashboardView;
    onViewChange: (view: DashboardView) => void;
    onLogout: () => void;
    userName?: string;
    userEmail?: string;
    workspaceId?: string;
    currentPlan?: string;
    isOpen: boolean;
    onClose: () => void;
}

export function Sidebar({ currentView, onViewChange, onLogout, userName, userEmail, workspaceId, currentPlan = 'FREE', isOpen, onClose }: SidebarProps) {
    const navItems = [
        { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
        { id: 'leads' as const, label: 'Leads', icon: Users },
        { id: 'campaigns' as const, label: 'Campaigns', icon: Mail },
        { id: 'analytics' as const, label: 'Analytics', icon: BarChart3 },
    ];

    const isPro = currentPlan === 'PRO' || currentPlan === 'ENTERPRISE';

    const handleUpgrade = () => {
        import('../../../services/stripePaymentService')
            .then(async ({ stripePaymentService }) => {
                await stripePaymentService.redirectToCheckout('PRO', workspaceId);
            })
            .catch(err => {
                console.error('Failed to load payment service:', err);
                alert('Payment system temporarily unavailable.');
            });
    };

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside className={cn(
                "fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 flex flex-col z-50 transition-transform duration-300 lg:static lg:translate-x-0 shadow-sm",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                {/* Logo Section */}
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <Logo size="md" />
                    {isPro && (
                        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-50 text-amber-600 border border-amber-200">
                            <Crown className="w-3.5 h-3.5" />
                        </div>
                    )}
                </div>

                {/* Navigation Menu */}
                <nav className="flex-1 p-4 space-y-1.5 mt-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = currentView === item.id;

                        return (
                            <button
                                key={item.id}
                                onClick={() => {
                                    onViewChange(item.id);
                                    onClose();
                                }}
                                className={cn(
                                    "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-semibold transition-all border-l-2",
                                    isActive
                                        ? "bg-indigo-50 text-indigo-600 border-indigo-600 font-bold"
                                        : "text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-50"
                                )}
                            >
                                <Icon className={cn("w-4 h-4 transition-colors", isActive ? "text-indigo-600" : "text-slate-400")} strokeWidth={isActive ? 2.5 : 2} />
                                {item.label}
                            </button>
                        );
                    })}

                    {!isPro && (
                        <div className="mt-6 p-4 bg-gradient-to-br from-indigo-50 to-slate-50 border border-indigo-100 rounded-xl relative overflow-hidden group">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 uppercase tracking-wider mb-1">
                                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                                Upgrade to Pro
                            </div>
                            <p className="text-[11px] text-slate-600 mb-3 font-normal">Unlock 500 scrapes/month & AI email tools.</p>
                            <Button
                                size="sm"
                                className="w-full h-8 text-xs font-bold uppercase tracking-wider bg-indigo-600 hover:bg-indigo-500 text-white"
                                onClick={handleUpgrade}
                            >
                                Upgrade Now
                            </Button>
                        </div>
                    )}
                </nav>

                {/* User Info & Logout */}
                <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-slate-200 bg-white mb-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm">
                            {userName?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5">
                                <p className="text-xs font-bold text-slate-900 truncate">{userName || 'User'}</p>
                                <span className={cn(
                                    "text-[9px] font-extrabold px-1.5 py-0.2 rounded uppercase tracking-wider",
                                    isPro ? "bg-amber-100 text-amber-800 border border-amber-200" : "bg-slate-100 text-slate-600"
                                )}>
                                    {currentPlan}
                                </span>
                            </div>
                            <p className="text-[10px] text-slate-500 truncate">{userEmail || ''}</p>
                        </div>
                    </div>

                    <button
                        onClick={onLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors group"
                    >
                        <LogOut className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                        Log out
                    </button>
                </div>
            </aside>
        </>
    );
}
