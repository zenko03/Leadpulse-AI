import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Loader2, Sparkles, Copy, Check, RefreshCw } from 'lucide-react';
import { Button } from '../../ui';
import { Lead } from '../../../types';

interface EmailGeneratorModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedLead: Lead | null;
    generatedEmail: string;
    isGeneratingEmail: boolean;
    isSendingEmail: boolean;
    emailSendStatus: 'idle' | 'success' | 'error';
    emailErrorMessage: string;
    onSendEmail: () => void;
    onRegenerate: () => void;
}

export function EmailGeneratorModal({
    isOpen,
    onClose,
    selectedLead,
    generatedEmail,
    isGeneratingEmail,
    isSendingEmail,
    emailSendStatus,
    emailErrorMessage,
    onSendEmail,
    onRegenerate,
}: EmailGeneratorModalProps) {
    const [copied, setCopied] = React.useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(generatedEmail);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!selectedLead) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.98, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.98, opacity: 0 }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
                    >
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-indigo-600" />
                                    AI Cold Outreach Email
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    To: {selectedLead.ownerName} ({selectedLead.email})
                                </p>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {isGeneratingEmail ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
                                <p className="text-slate-900 font-bold text-sm">Generating personalized cold email...</p>
                                <p className="text-slate-500 text-xs mt-1">Analyzing store signals for {selectedLead.storeName}</p>
                            </div>
                        ) : emailErrorMessage ? (
                            <div className="p-4 bg-red-50 border border-red-200 rounded-xl mb-4">
                                <p className="text-red-600 text-xs font-semibold">{emailErrorMessage}</p>
                            </div>
                        ) : (
                            <>
                                <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 mb-4 max-h-96 overflow-y-auto">
                                    <pre className="whitespace-pre-wrap font-sans text-slate-800 text-xs leading-relaxed">
                                        {generatedEmail}
                                    </pre>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl mb-4">
                                    <div className="flex items-center gap-2 text-xs font-semibold text-indigo-900">
                                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                                        <span>Personalized pitch based on e-commerce store analysis</span>
                                    </div>
                                    <button
                                        onClick={handleCopy}
                                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors shadow-xs"
                                    >
                                        {copied ? (
                                            <>
                                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                Copied!
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="w-3.5 h-3.5 text-slate-500" />
                                                Copy Pitch
                                            </>
                                        )}
                                    </button>
                                </div>

                                {emailSendStatus === 'success' && (
                                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl mb-4">
                                        <p className="text-emerald-700 text-xs font-bold flex items-center gap-2">
                                            <Check className="w-4 h-4 text-emerald-600" />
                                            Email sent successfully to {selectedLead.email}!
                                        </p>
                                    </div>
                                )}

                                {emailSendStatus === 'error' && (
                                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl mb-4">
                                        <p className="text-red-600 text-xs font-bold">
                                            Failed to send email. Please verify configuration and retry.
                                        </p>
                                    </div>
                                )}

                                <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                                    <Button
                                        variant="outline"
                                        onClick={onRegenerate}
                                        disabled={isSendingEmail || isGeneratingEmail}
                                    >
                                        <RefreshCw className="w-4 h-4 mr-2" />
                                        Regenerate Pitch
                                    </Button>
                                    <div className="flex gap-3">
                                        <Button
                                            variant="outline"
                                            onClick={onClose}
                                            disabled={isSendingEmail}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            onClick={onSendEmail}
                                            disabled={isSendingEmail || emailSendStatus === 'success'}
                                            className="bg-indigo-600 hover:bg-indigo-500 text-white"
                                        >
                                            {isSendingEmail ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                    Sending...
                                                </>
                                            ) : emailSendStatus === 'success' ? (
                                                <>
                                                    <Check className="w-4 h-4 mr-2" />
                                                    Sent
                                                </>
                                            ) : (
                                                <>
                                                    <Send className="w-4 h-4 mr-2" />
                                                    Send Email
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
