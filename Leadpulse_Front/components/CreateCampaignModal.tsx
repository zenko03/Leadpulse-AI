import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Loader2 } from 'lucide-react';
import { Button } from './ui';
import { createCampaign } from '../services/campaignService';
import { useToast } from '../contexts/ToastContext';
import type { Campaign } from '../services/campaignService';

interface CreateCampaignModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCampaignCreated: (campaign: Campaign) => void;
}

export const CreateCampaignModal: React.FC<CreateCampaignModalProps> = ({
    isOpen,
    onClose,
    onCampaignCreated,
}) => {
    const [campaignName, setCampaignName] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const toast = useToast();

    const handleCreate = async () => {
        if (!campaignName.trim()) {
            toast.error('Campaign name required', 'Please enter a campaign name');
            return;
        }

        setIsCreating(true);
        try {
            const campaign = await createCampaign({
                name: campaignName,
                status: 'DRAFT',
            });

            onCampaignCreated(campaign);
            setCampaignName('');
            onClose();

            toast.success('Campaign created!', `"${campaign.name}" has been created`);
        } catch (error: any) {
            toast.error('Failed to create campaign', error.message);
            console.error('Campaign creation failed:', error);
        } finally {
            setIsCreating(false);
        }
    };

    const handleClose = () => {
        setCampaignName('');
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={handleClose}
                >
                    <motion.div
                        initial={{ scale: 0.98, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.98, opacity: 0 }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl"
                    >
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-900">Create New Campaign</h3>
                            <button
                                onClick={handleClose}
                                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                                    Campaign Name
                                </label>
                                <input
                                    type="text"
                                    value={campaignName}
                                    onChange={(e) => setCampaignName(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && !isCreating && handleCreate()}
                                    placeholder="e.g., Q1 Shopify Store Outreach"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                                    autoFocus
                                    disabled={isCreating}
                                />
                            </div>

                            <div className="flex gap-3 pt-4 border-t border-slate-100">
                                <Button
                                    variant="outline"
                                    onClick={handleClose}
                                    className="flex-1"
                                    disabled={isCreating}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleCreate}
                                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-500/20"
                                    disabled={isCreating}
                                >
                                    {isCreating ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Creating...
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="w-4 h-4 mr-2" />
                                            Create Campaign
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
