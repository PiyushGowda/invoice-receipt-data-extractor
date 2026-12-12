import React, { useMemo, useState } from 'react';
import { X, Search, AlertTriangle, FileText, Sparkles } from 'lucide-react';
import type { SampleInvoice } from '../shared/types.ts';
import { formatINR } from '../utils/currency.ts';

interface SampleDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  samples: SampleInvoice[];
  activeSampleId: string | null;
  onSelectSample: (sample: SampleInvoice, autoExtract: boolean) => void;
}

export const SampleDrawer: React.FC<SampleDrawerProps> = ({
  isOpen,
  onClose,
  samples,
  activeSampleId,
  onSelectSample,
}) => {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'clean' | 'defects'>(
    'all'
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return samples.filter((s) => {
      if (filterMode === 'clean' && s.hasIntentionalDefect) return false;
      if (filterMode === 'defects' && !s.hasIntentionalDefect) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.layoutStyle.toLowerCase().includes(q)
      );
    });
  }, [samples, query, filterMode]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Load Sample Invoices"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#1a1a1a] bg-[#090909]">
        <div className="flex items-center justify-between border-b border-[#1a1a1a] px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.8px] text-[#ffffff]">
              Sample Invoices (15 Presets)
            </h2>
            <p className="mt-0.5 text-xs text-[#999999]">
              12 clean INR/GST receipts and 3 validation defect test cases
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#262626] bg-[#141414] text-[#999999] transition-all duration-150 hover:text-[#ffffff] active:scale-[0.97]"
            aria-label="Close sample drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 border-b border-[#1a1a1a] px-6 py-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#999999]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by vendor, format, or category..."
              className="framer-focus w-full rounded-[10px] border border-[#262626] bg-[#141414] py-2.5 pr-3 pl-10 text-sm text-[#ffffff] placeholder:text-[#999999]"
            />
          </div>
          <div className="flex items-center gap-1 rounded-full border border-[#262626] bg-[#141414] p-1">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`flex-1 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                filterMode === 'all'
                  ? 'bg-[#1c1c1c] text-[#ffffff]'
                  : 'text-[#999999] hover:text-[#ffffff]'
              }`}
            >
              All ({samples.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('clean')}
              className={`flex-1 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                filterMode === 'clean'
                  ? 'bg-[#1c1c1c] text-[#ffffff]'
                  : 'text-[#999999] hover:text-[#ffffff]'
              }`}
            >
              Clean ({samples.filter((s) => !s.hasIntentionalDefect).length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('defects')}
              className={`flex-1 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                filterMode === 'defects'
                  ? 'bg-[#1c1c1c] text-[#ffffff]'
                  : 'text-[#999999] hover:text-[#ffffff]'
              }`}
            >
              Defect Tests ({samples.filter((s) => s.hasIntentionalDefect).length})
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {filtered.map((sample, idx) => {
            const isActive = activeSampleId === sample.id;
            return (
              <div
                key={sample.id}
                className={`rounded-[20px] border p-5 transition-colors ${
                  isActive
                    ? 'border-[#0099ff] bg-[#1c1c1c] shadow-[0_0_0_1px_rgba(0,153,255,0.35)]'
                    : 'border-[#262626] bg-[#141414] hover:bg-[#1c1c1c]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#999999]">
                      <span className="tabular-nums text-[#0099ff]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{sample.category}</span>
                    </div>
                    <h3 className="mt-1 text-sm font-semibold tracking-[-0.3px] text-[#ffffff]">
                      {sample.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#999999]">
                      {sample.layoutStyle}
                    </p>
                    {sample.hasIntentionalDefect && sample.defectSummary && (
                      <div className="mt-2.5 flex items-start gap-2 rounded-[10px] border border-[#f59e0b]/35 bg-[#1c1c1c] px-3 py-2 text-xs text-[#ffffff]">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f59e0b]" />
                        <span>{sample.defectSummary}</span>
                      </div>
                    )}
                    <div className="mt-2.5 flex items-center gap-2 text-xs tabular-nums text-[#999999]">
                      <span className="font-medium text-[#ffffff]">
                        {formatINR(sample.groundTruth.total)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{sample.groundTruth.line_items.length} items</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSample(sample, true);
                        onClose();
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#ffffff] px-[18px] py-[10px] text-xs font-medium whitespace-nowrap text-[#000000] transition-transform duration-150 hover:opacity-90 active:scale-[0.97]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Load &amp; Extract
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSample(sample, false);
                        onClose();
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#262626] bg-[#141414] px-[18px] py-[10px] text-xs font-medium whitespace-nowrap text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97]"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#999999]" />
                      Load Text
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="rounded-[20px] border border-dashed border-[#262626] px-6 py-12 text-center text-sm text-[#999999]">
              No presets match "{query}".
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
