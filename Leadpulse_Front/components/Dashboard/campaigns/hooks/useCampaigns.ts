import { useState, useEffect, useCallback } from 'react';
import { getCampaigns, type Campaign } from '../../../../services/campaignService';

export function useCampaigns() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadCampaigns = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const fetchedCampaigns = await getCampaigns();
            setCampaigns(fetchedCampaigns);
        } catch (err) {
            console.error('Failed to load campaigns:', err);
            setError('Failed to load campaigns');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadCampaigns();
    }, []);

    const handleCampaignCreated = useCallback((campaign: Campaign) => {
        setCampaigns(prev => [campaign, ...prev]);
    }, []);

    return {
        campaigns,
        isLoading,
        error,
        loadCampaigns,
        handleCampaignCreated,
    };
}
