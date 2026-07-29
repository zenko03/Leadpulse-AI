import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Loader2, AlertCircle, RefreshCw, CheckCircle2, Layers } from 'lucide-react';
import { Button, cn } from '../../ui';

interface SocialScraperModalProps {
    isOpen: boolean;
    onClose: () => void;
    searchNiche: string;
    setSearchNiche: (value: string) => void;
    isScraping: boolean;
    scrapeLogs: string[];
    scrapeError: string;
    scrapeResults: { found: number; withEmail: number } | null;
    suggestions: string[];
    confidence: number;
    discoveryMode: 'single' | 'bulk';
    setDiscoveryMode: (mode: 'single' | 'bulk') => void;
    platform: 'instagram' | 'tiktok';
    setPlatform: (platform: 'instagram' | 'tiktok') => void;
    targetCount: number;
    setTargetCount: (count: number) => void;
    showFilters: boolean;
    setShowFilters: (show: boolean) => void;
    handleScrape: (e: React.FormEvent) => void;
    scraperInputRef: React.RefObject<HTMLInputElement>;
}

export function SocialScraperModal({
    isOpen,
    onClose,
    searchNiche,
    setSearchNiche,
    isScraping,
    scrapeLogs,
    scrapeError,
    scrapeResults,
    suggestions,
    confidence,
    discoveryMode,
    setDiscoveryMode,
    platform,
    setPlatform,
    targetCount,
    setTargetCount,
    showFilters,
    setShowFilters,
    handleScrape,
    scraperInputRef,
}: SocialScraperModalProps) {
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
                                    <Search className="w-5 h-5 text-indigo-600" />
                                    Social Lead Discovery
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">Find targeted brand & creator accounts on Instagram and TikTok</p>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {!isScraping && !scrapeResults ? (
                            <form onSubmit={handleScrape} className="space-y-6">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                                        Target Sector / Username / Hashtag
                                    </label>
                                    <input
                                        ref={scraperInputRef}
                                        type="text"
                                        value={searchNiche}
                                        onChange={(e) => setSearchNiche(e.target.value)}
                                        placeholder="e.g. @brand_name, #fashion, or 'Fitness Coaches'"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                                        Target Platform
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setPlatform('instagram')}
                                            className={cn(
                                                "px-4 py-3 rounded-lg text-xs font-bold transition-all border text-center",
                                                platform === 'instagram'
                                                    ? "bg-indigo-50 text-indigo-700 border-indigo-300 shadow-xs"
                                                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                            )}
                                        >
                                            Instagram
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPlatform('tiktok')}
                                            className={cn(
                                                "px-4 py-3 rounded-lg text-xs font-bold transition-all border text-center",
                                                platform === 'tiktok'
                                                    ? "bg-indigo-50 text-indigo-700 border-indigo-300 shadow-xs"
                                                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                            )}
                                        >
                                            TikTok
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                                        Discovery Mode
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setDiscoveryMode('single')}
                                            className={cn(
                                                "px-4 py-3 rounded-lg text-xs font-bold transition-all border text-center",
                                                discoveryMode === 'single'
                                                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                                                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                            )}
                                        >
                                            Point Extraction (Single)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDiscoveryMode('bulk')}
                                            className={cn(
                                                "px-4 py-3 rounded-lg text-xs font-bold transition-all border text-center",
                                                discoveryMode === 'bulk'
                                                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                                                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                            )}
                                        >
                                            Mass Crawl (Bulk)
                                        </button>
                                    </div>
                                </div>

                                {discoveryMode === 'bulk' && (
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                        <div className="flex justify-between items-center text-xs font-bold text-slate-700 mb-2">
                                            <span>Extraction Target Volume</span>
                                            <span className="text-indigo-600 font-mono font-extrabold">{targetCount} accounts</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="5"
                                            max="50"
                                            value={targetCount}
                                            onChange={(e) => setTargetCount(parseInt(e.target.value))}
                                            className="w-full accent-indigo-600 bg-slate-200"
                                        />
                                    </div>
                                )}

                                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                    <Button type="button" variant="outline" onClick={onClose}>Close</Button>
                                    <Button type="submit" disabled={!searchNiche.trim()} className="px-6 bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-500/20">
                                        <Search className="w-4 h-4 mr-2" />
                                        {discoveryMode === 'bulk' ? `Extract ${targetCount} Leads` : 'Start Discovery'}
                                    </Button>
                                </div>
                            </form>
                        ) : (
                            <div className="flex flex-col gap-5">
                                <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 font-sans text-xs max-h-80 overflow-y-auto">
                                    <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-3 text-slate-600 text-xs font-semibold">
                                        <div className="flex items-center gap-2">
                                            <Layers className="w-4 h-4 text-indigo-600" />
                                            <span>Process Execution Logs</span>
                                        </div>
                                        {isScraping && (
                                            <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold">
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                <span>Extracting...</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        {scrapeLogs.map((log, i) => (
                                            <motion.div
                                                key={i}
                                                initial={{ opacity: 0, y: 2 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="flex items-start gap-2 text-slate-800"
                                            >
                                                <span className="text-slate-400 font-mono text-[11px] whitespace-nowrap">
                                                    [{new Date().toLocaleTimeString([], { hour12: false })}]
                                                </span>
                                                <span className="text-slate-800 font-medium">{log}</span>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>

                                {scrapeError && (
                                    <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
                                        <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-xs font-bold text-red-700 mb-0.5">Execution Failed</p>
                                            <p className="text-xs text-red-600">{scrapeError}</p>
                                        </div>
                                    </div>
                                )}

                                {suggestions.length > 0 && (
                                    <div className="pt-2">
                                        <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Suggested Searches:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {suggestions.map((suggestion, i) => (
                                                <button
                                                    key={i}
                                                    onClick={() => setSearchNiche(suggestion)}
                                                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-xs text-indigo-700 rounded-lg transition-colors font-semibold"
                                                >
                                                    {suggestion}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {!isScraping && (
                                    <div className="flex justify-end gap-3 pt-2">
                                        <Button variant="outline" onClick={onClose}>Close</Button>
                                        {scrapeError && (
                                            <Button variant="primary" onClick={(e: any) => handleScrape(e)} className="bg-indigo-600 text-white">
                                                <RefreshCw className="w-4 h-4 mr-2" />
                                                Retry Discovery
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
