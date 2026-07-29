import React from 'react';
import { Search, Bell, Menu } from 'lucide-react';
import { QuotaDisplay } from '../../QuotaDisplay';

interface DashboardHeaderProps {
    title: string;
    subtitle?: string;
    onMenuClick?: () => void;
}

export function DashboardHeader({ title, subtitle, onMenuClick }: DashboardHeaderProps) {
    return (
        <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-4 shadow-sm">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onMenuClick}
                        className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors lg:hidden"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">{title}</h1>
                        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
                    </div>
                </div>

                <div className="flex items-center gap-3 md:gap-4">
                    <div className="hidden sm:block">
                        <QuotaDisplay />
                    </div>

                    <button className="relative p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors">
                        <Bell className="w-4 h-4" />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-600 rounded-full"></span>
                    </button>
                </div>
            </div>
        </header>
    );
}
