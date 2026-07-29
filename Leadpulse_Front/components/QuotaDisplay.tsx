import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Mail, AlertCircle, ArrowUpRight } from 'lucide-react';
import { getQuotaUsage, getUsagePercentage, getUsageColor, QuotaUsage } from '../services/quotaService';
import { cn, Button } from './ui';
import { useAuth } from '../contexts/AuthContext';

interface QuotaDisplayProps {
    workspaceId?: string;
}

export const QuotaDisplay: React.FC<QuotaDisplayProps> = ({ workspaceId: propWorkspaceId }) => {
    const { workspace } = useAuth();
    const workspaceId = propWorkspaceId || workspace?.id;

    const [quota, setQuota] = useState<QuotaUsage | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const handleUpgrade = () => {
        import('../services/stripePaymentService')
            .then(async ({ stripePaymentService }) => {
                await stripePaymentService.redirectToCheckout('PRO', workspaceId);
            })
            .catch(err => {
                console.error('Failed to load payment service:', err);
                alert('Payment system temporarily unavailable.');
            });
    };

    const loadQuota = async () => {
        if (!workspaceId) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const data = await getQuotaUsage(workspaceId);
            setQuota(data);
            setError(null);
        } catch (err: any) {
            setError(err.message);
            console.error('Failed to load quota:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadQuota();
    }, [workspaceId, refreshKey]);

    useEffect(() => {
        const handleRefresh = () => {
            setRefreshKey(prev => prev + 1);
        };

        window.addEventListener('refresh-quota', handleRefresh);
        return () => window.removeEventListener('refresh-quota', handleRefresh);
    }, []);

    if (loading) {
        return (
            <div className="flex items-center gap-3">
                <div className="h-7 w-28 bg-slate-100 animate-pulse rounded-lg"></div>
                <div className="h-7 w-28 bg-slate-100 animate-pulse rounded-lg"></div>
            </div>
        );
    }

    if (error || !quota) {
        return null;
    }

    const scrapesPercentage = getUsagePercentage(quota.scrapesUsed, quota.scrapesLimit);
    const emailsPercentage = getUsagePercentage(quota.emailsUsed, quota.emailsLimit);
    const scrapesColor = getUsageColor(scrapesPercentage);
    const emailsColor = getUsageColor(emailsPercentage);

    const colorClasses = {
        green: 'bg-emerald-500',
        yellow: 'bg-amber-500',
        orange: 'bg-orange-500',
        red: 'bg-red-500',
    };

    const textColorClasses = {
        green: 'text-emerald-600',
        yellow: 'text-amber-600',
        orange: 'text-orange-600',
        red: 'text-red-600',
    };

    return (
        <div className="flex items-center gap-2.5">
            <QuotaItem
                icon={<Zap className="w-3.5 h-3.5" />}
                label="Scrapes"
                used={quota.scrapesUsed}
                limit={quota.scrapesLimit}
                percentage={scrapesPercentage}
                color={scrapesColor}
                colorClasses={colorClasses}
                textColorClasses={textColorClasses}
                isUnlimited={quota.isUnlimited}
            />

            <QuotaItem
                icon={<Mail className="w-3.5 h-3.5" />}
                label="Emails"
                used={quota.emailsUsed}
                limit={quota.emailsLimit}
                percentage={emailsPercentage}
                color={emailsColor}
                colorClasses={colorClasses}
                textColorClasses={textColorClasses}
                isUnlimited={quota.isUnlimited}
            />

            <div className="flex items-center gap-2">
                <div className={cn(
                    "px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider border uppercase",
                    quota.plan === 'FREE' && "bg-slate-100 text-slate-600 border-slate-200",
                    quota.plan === 'PRO' && "bg-indigo-50 text-indigo-700 border-indigo-200",
                    quota.plan === 'ENTERPRISE' && "bg-emerald-50 text-emerald-700 border-emerald-200"
                )}>
                    {quota.plan}
                </div>

                {quota.plan === 'FREE' && (
                    <Button
                        size="sm"
                        variant="primary"
                        className="h-7 px-2.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-600 hover:bg-indigo-500 text-white hidden lg:flex items-center gap-1 shadow-sm"
                        onClick={handleUpgrade}
                    >
                        Upgrade
                        <ArrowUpRight className="w-3 h-3" />
                    </Button>
                )}
            </div>
        </div>
    );
};

interface QuotaItemProps {
    icon: React.ReactNode;
    label: string;
    used: number;
    limit: number;
    percentage: number;
    color: string;
    colorClasses: Record<string, string>;
    textColorClasses: Record<string, string>;
    isUnlimited: boolean;
}

const QuotaItem: React.FC<QuotaItemProps> = ({
    icon,
    label,
    used,
    limit,
    percentage,
    color,
    colorClasses,
    textColorClasses,
    isUnlimited,
}) => {
    return (
        <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-100/80 border border-slate-200 hover:bg-slate-100 transition-colors">
            <div className={cn("flex-shrink-0", textColorClasses[color as keyof typeof textColorClasses])}>
                {icon}
            </div>
            <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-600">{label}</span>
                    {percentage >= 90 && !isUnlimited && (
                        <AlertCircle className="w-3 h-3 text-red-500" />
                    )}
                </div>
                <div className="flex items-center gap-1.5">
                    <span className={cn("text-[11px] font-bold", textColorClasses[color as keyof typeof textColorClasses])}>
                        {isUnlimited ? '∞' : `${used}/${limit}`}
                    </span>
                    {!isUnlimited && (
                        <div className="w-12 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 0.5, ease: 'easeOut' }}
                                className={cn("h-full", colorClasses[color as keyof typeof colorClasses])}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
