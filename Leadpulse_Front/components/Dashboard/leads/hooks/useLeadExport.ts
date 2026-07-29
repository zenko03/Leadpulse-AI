import { useState } from 'react';
import { Lead } from '../../../../types';

type ExportStatus = 'idle' | 'loading' | 'success';

export function useLeadExport() {
    const [exportStatus, setExportStatus] = useState<ExportStatus>('idle');

    const exportToCSV = (leads: Lead[]) => {
        setExportStatus('loading');

        setTimeout(() => {
            // Define Headers
            const headers = ['ID', 'Store Name', 'Owner', 'Email', 'Platform', 'Niche', 'Revenue', 'Status', 'Active Ads', 'Followers', 'Engagement', 'Instagram'];

            // Map Data Rows
            const rows = leads.map(l => [
                l.id,
                l.storeName,
                l.ownerName,
                l.email,
                l.platform,
                l.niche,
                l.estimatedRevenue,
                l.status,
                l.hasActiveAds ? 'Yes' : 'No',
                l.followerCount || 'N/A',
                l.engagementRate || 'N/A',
                l.instagram
            ]);

            // Create CSV Content with proper escaping
            const csvContent = [
                headers.join(','),
                ...rows.map(e => e.map(cell => {
                    const stringCell = String(cell || '');
                    // Escape quotes and wrap in quotes if contains comma
                    return `"${stringCell.replace(/"/g, '""')}"`;
                }).join(',')),
                '\n"","","","","","","","","","","","Signed, LeadPulse AI"'
            ].join('\n');

            // Trigger Download
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `leadpulse_leads_${new Date().toISOString().slice(0, 10)}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Update UI
            setExportStatus('success');

            // Reset after delay
            setTimeout(() => setExportStatus('idle'), 2500);
        }, 1500);
    };

    return {
        exportStatus,
        exportToCSV,
    };
}
