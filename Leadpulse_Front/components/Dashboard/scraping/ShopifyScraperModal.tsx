import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Loader2, AlertCircle, ShoppingBag, RefreshCw, Layers } from 'lucide-react';
import { Button, cn } from '../../ui';

interface ShopifyScraperModalProps {
    isOpen: boolean;
    onClose: () => void;
    shopifyStoreUrl: string;
    setShopifyStoreUrl: (value: string) => void;
    isShopifyScraping: boolean;
    shopifyScrapeLogs: string[];
    shopifyError: string;
    shopifySuggestions: string[];
    shopifyDiscoveryMode: 'single' | 'bulk';
    setShopifyDiscoveryMode: (mode: 'single' | 'bulk') => void;
    shopifyTargetCount: number;
    setShopifyTargetCount: (count: number) => void;
    handleShopifyScrape: (e: React.FormEvent) => void;
    shopifyInputRef: React.RefObject<HTMLInputElement>;
}

export function ShopifyScraperModal({
    isOpen,
    onClose,
    shopifyStoreUrl,
    setShopifyStoreUrl,
    isShopifyScraping,
    shopifyScrapeLogs,
    shopifyError,
    shopifySuggestions,
    shopifyDiscoveryMode,
    setShopifyDiscoveryMode,
    shopifyTargetCount,
    setShopifyTargetCount,
    handleShopifyScrape,
    shopifyInputRef,
}: ShopifyScraperModalProps) {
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
                                    <ShoppingBag className="w-5 h-5 text-emerald-600" />
                                    Shopify Store Discovery
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">Discover e-commerce stores, tech stack signals, and pitches</p>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {!isShopifyScraping && shopifyScrapeLogs.length === 0 ? (
                            <form onSubmit={handleShopifyScrape} className="space-y-6">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                                        Store Domain or Niche Keyword
                                    </label>
                                    <input
                                        ref={shopifyInputRef}
                                        type="text"
                                        value={shopifyStoreUrl}
                                        onChange={(e) => setShopifyStoreUrl(e.target.value)}
                                        placeholder="e.g., store.myshopify.com or 'sustainable apparel'"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                                        Strategy Mode
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setShopifyDiscoveryMode('single')}
                                            className={cn(
                                                "px-4 py-3 rounded-lg text-xs font-bold transition-all border text-center",
                                                shopifyDiscoveryMode === 'single'
                                                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                                                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                            )}
                                        >
                                            Single Store
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShopifyDiscoveryMode('bulk')}
                                            className={cn(
                                                "px-4 py-3 rounded-lg text-xs font-bold transition-all border text-center",
                                                shopifyDiscoveryMode === 'bulk'
                                                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                                                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                                            )}
                                        >
                                            Bulk Discovery
                                        </button>
                                    </div>
                                </div>

                                {shopifyDiscoveryMode === 'bulk' && (
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                        <div className="flex justify-between items-center text-xs font-bold text-slate-700 mb-2">
                                            <span>Target Store Count</span>
                                            <span className="text-emerald-600 font-mono font-extrabold">{shopifyTargetCount} stores</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="5"
                                            max="50"
                                            value={shopifyTargetCount}
                                            onChange={(e) => setShopifyTargetCount(parseInt(e.target.value))}
                                            className="w-full accent-emerald-600 bg-slate-200"
                                        />
                                    </div>
                                )}

                                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                    <Button type="button" variant="outline" onClick={onClose}>Close</Button>
                                    <Button type="submit" disabled={!shopifyStoreUrl.trim()} className="px-6 bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
                                        <Search className="w-4 h-4 mr-2" />
                                        {shopifyDiscoveryMode === 'bulk' ? `Discover ${shopifyTargetCount} Stores` : 'Start Discovery'}
                                    </Button>
                                </div>
                            </form>
                        ) : (
                            <div className="flex flex-col gap-5">
                                <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 font-sans text-xs max-h-80 overflow-y-auto">
                                    <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-3 text-slate-600 text-xs font-semibold">
                                        <div className="flex items-center gap-2">
                                            <Layers className="w-4 h-4 text-emerald-600" />
                                            <span>Process Execution Logs</span>
                                        </div>
                                        {isShopifyScraping && (
                                            <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold">
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                <span>Scanning...</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        {shopifyScrapeLogs.map((log, i) => (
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

                                {shopifyError && (
                                    <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
                                        <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-xs font-bold text-red-700 mb-0.5">Scraping Error</p>
                                            <p className="text-xs text-red-600">{shopifyError}</p>
                                        </div>
                                    </div>
                                )}

                                {shopifySuggestions.length > 0 && (
                                    <div className="pt-2">
                                        <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Suggested Stores:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {shopifySuggestions.map((suggestion, i) => (
                                                <button
                                                    key={i}
                                                    onClick={() => setShopifyStoreUrl(suggestion)}
                                                    className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs text-emerald-700 rounded-lg transition-colors font-semibold"
                                                >
                                                    {suggestion}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {!isShopifyScraping && (
                                    <div className="flex justify-end gap-3 pt-2">
                                        <Button variant="outline" onClick={onClose}>Close</Button>
                                        {shopifyError && (
                                            <Button variant="primary" onClick={(e: any) => handleShopifyScrape(e)} className="bg-emerald-600 text-white">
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
