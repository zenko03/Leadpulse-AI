import { useState, useEffect } from 'react';
import { Lead, LeadStatus } from '../../../../types';
import { getLeads as fetchLeadsFromBackend } from '../../../../services/leadService';

export function useLeads() {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [newLeadIds, setNewLeadIds] = useState<Set<string>>(new Set());
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadLeads = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const fetchedLeads = await fetchLeadsFromBackend();
            setLeads(fetchedLeads.map(lead => ({
                ...lead,
                status: lead.status as LeadStatus,
                avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(lead.ownerName)}&background=random`,
            })) as Lead[]);
        } catch (err) {
            console.error('Failed to load leads:', err);
            setError('Failed to load leads');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadLeads();
    }, []);

    const addLead = (lead: Lead) => {
        setLeads(prev => [lead, ...prev]);
        setNewLeadIds(new Set([lead.id]));
        setTimeout(() => setNewLeadIds(new Set()), 3000);
    };

    const updateLeadStatus = (leadId: string, status: LeadStatus) => {
        setLeads(prev => prev.map(lead =>
            lead.id === leadId ? { ...lead, status } : lead
        ));
    };

    return {
        leads,
        newLeadIds,
        isLoading,
        error,
        loadLeads,
        addLead,
        updateLeadStatus,
    };
}
