import { useState, useEffect } from 'react';
import {
    getOverviewStats,
    getPlatformDistribution,
    getLeadVelocity,
    getAnalyticsMetrics
} from '../../../../services/analyticsService';

export function useAnalytics() {
    const [overviewStats, setOverviewStats] = useState({
        totalLeads: 0,
        emailsSent: 0,
        revenuePotentialFormatted: '$0'
    });
    const [platformData, setPlatformData] = useState<Array<{ name: string; value: number }>>([]);
    const [chartData, setChartData] = useState<Array<{ name: string; leads: number }>>([]);
    const [analyticsMetrics, setAnalyticsMetrics] = useState({
        pipelineValue: 0,
        avgClickRate: 0,
        meetingsBooked: 0,
        leadsBySource: [],
        leadsByNiche: []
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadAnalytics = async () => {
            setIsLoading(true);

            try {
                // Load overview stats
                const stats = await getOverviewStats();
                setOverviewStats(stats);
            } catch (error) {
                console.error('Failed to load overview stats:', error);
            }

            try {
                // Load platform distribution
                const platforms = await getPlatformDistribution();
                setPlatformData(platforms);
            } catch (error) {
                console.error('Failed to load platform distribution:', error);
            }

            try {
                // Load lead velocity (last 7 days)
                const velocity = await getLeadVelocity(7);
                // Format for chart (day names)
                const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                const formattedVelocity = velocity.map(v => {
                    const date = new Date(v.date);
                    return {
                        name: days[date.getDay()],
                        leads: v.leads,
                    };
                });
                setChartData(formattedVelocity);
            } catch (error) {
                console.error('Failed to load lead velocity:', error);
            }

            try {
                // Load analytics metrics
                const metrics = await getAnalyticsMetrics();
                setAnalyticsMetrics(metrics);
            } catch (error) {
                console.error('Failed to load analytics metrics:', error);
            }

            setIsLoading(false);
        };

        loadAnalytics();
    }, []);

    return {
        overviewStats,
        platformData,
        chartData,
        analyticsMetrics,
        isLoading,
    };
}
