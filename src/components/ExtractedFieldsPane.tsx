import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pencil,
  Check,
  Plus,
  Trash2,
  ShieldAlert,
  XCircle,
  RotateCcw,
  FileSpreadsheet,
} from 'lucide-react';
import type {
  ExtractedInvoice,
  LineItem,
  ValidationResult,
} from '../shared/types.ts';
import { roundCurrency } from '../shared/validator.ts';
import { formatINR } from '../utils/currency.ts';

interface ExtractedFieldsPaneProps {
  invoice: ExtractedInvoice | null;
  validation: ValidationResult | null;
  isExtracting: boolean;
  errorMessage: string | null;
  modelName?: string;
  fileName?: string;
  documentViewer: React.ReactNode;
  onUpdateInvoice: (updated: ExtractedInvoice) => void;
  onOpenSamples: () => void;
  onResetUpload: () => void;
}

export const ExtractedFieldsPane: React.FC<ExtractedFieldsPaneProps> = ({
  invoice,
  validation,
  isExtracting,
  errorMessage,
  modelName,
  fileName,
  documentViewer,
  onUpdateInvoice,
  onOpenSamples,
  onResetUpload,
}) => {
  const [isEditing, setIsEditing] = useState(false);

  const handleFieldChange = (
    field: 'vendor' | 'invoice_number' | 'date' | 'currency',
    value: string
  ) => {
    if (!invoice) return;
    onUpdateInvoice({
      ...invoice,
      [field]: field === 'currency' ? value.toUpperCase() : value,
    });
  };

  const handleNumericHeaderChange = (
    field: 'subtotal' | 'tax' | 'total',
    rawValue: string
  ) => {
    if (!invoice) return;
    const parsed = rawValue === '' ? 0 : Number(rawValue);
    onUpdateInvoice({
      ...invoice,
      [field]: Number.isFinite(parsed) ? parsed : 0,
    });
  };

  const handleLineItemChange = (
    index: number,
    field: keyof LineItem,
    rawValue: string
  ) => {
    if (!invoice) return;
    const updatedItems = invoice.line_items.map((item, idx) => {
      if (idx !== index) return item;
      if (field === 'description') {
        return { ...item, description: rawValue };
      }
      const num = rawValue === '' ? 0 : Number(rawValue);
      const safeNum = Number.isFinite(num) ? num : 0;
      const nextItem = { ...item, [field]: safeNum };
      if (field === 'quantity' || field === 'unit_price') {
        nextItem.amount = roundCurrency(nextItem.quantity * nextItem.unit_price);
      }
      return nextItem;
    });

    const newItemsSum = roundCurrency(
      updatedItems.reduce(
        (sum, r) => sum + (Number.isFinite(r.amount) ? r.amount : 0),
        0
      )
    );

    onUpdateInvoice({
      ...invoice,
      line_items: updatedItems,
      subtotal: newItemsSum,
    });
  };

  const handleAddLineItem = () => {
    if (!invoice) return;
    onUpdateInvoice({
      ...invoice,
      line_items: [
        ...invoice.line_items,
        { description: '', quantity: 1, unit_price: 0, amount: 0 },
      ],
    });
  };

  const handleRemoveLineItem = (index: number) => {
    if (!invoice) return;
    const updatedItems = invoice.line_items.filter((_, idx) => idx !== index);
    const newItemsSum = roundCurrency(
      updatedItems.reduce(
        (sum, r) => sum + (Number.isFinite(r.amount) ? r.amount : 0),
        0
      )
    );
    onUpdateInvoice({
      ...invoice,
      line_items: updatedItems,
      subtotal: newItemsSum,
    });
  };

  const sumFailed =
    validation?.issues.some((i) => i.rule === 'SUM_CHECK') ?? false;
  const dateFailed =
    validation?.issues.some((i) => i.rule === 'DATE_FORMAT') ?? false;
  const missingFailed =
    validation?.issues.some((i) => i.rule === 'MISSING_FIELDS') ?? false;

  const passedRulesCount = [
    !sumFailed,
    !dateFailed,
    !missingFailed,
  ].filter(Boolean).length;
  const validationScorePct = Math.round((passedRulesCount / 3) * 100);

  if (isExtracting) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="h-9 w-64 animate-pulse rounded-[10px] bg-[#141414]" />
            <div className="mt-2 h-4 w-48 animate-pulse rounded-[10px] bg-[#141414]" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="h-36 animate-pulse rounded-[30px] bg-[#1c1c1c]" />
          <div className="h-36 animate-pulse rounded-[30px] bg-[#1c1c1c]" />
          <div className="h-36 animate-pulse rounded-[20px] bg-[#141414]" />
          <div className="h-36 animate-pulse rounded-[20px] bg-[#141414]" />
        </div>
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">{documentViewer}</div>
          <div className="space-y-6 lg:col-span-7">
            <div className="h-56 animate-pulse rounded-[20px] bg-[#141414]" />
            <div className="h-72 animate-pulse rounded-[20px] bg-[#141414]" />
          </div>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">{documentViewer}</div>
        <div className="lg:col-span-7">
          <div className="rounded-[20px] border border-[#ef4444]/40 bg-[#141414] p-7">
            <div className="flex items-start gap-3.5">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#ef4444]" />
              <div className="flex-1">
                <h2 className="text-lg font-medium tracking-[-0.8px] text-[#ffffff]">
                  Extraction Error
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#999999]">
                  {errorMessage}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onResetUpload}
                    className="inline-flex items-center gap-2 rounded-full bg-[#ffffff] px-[18px] py-[10px] text-xs font-medium text-[#000000] transition-transform duration-150 hover:opacity-90 active:scale-[0.97]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Try Another Document
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSamples}
                    className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#141414] px-[18px] py-[10px] text-xs font-medium text-[#ffffff] transition-colors hover:bg-[#1c1c1c]"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-[#999999]" />
                    Load 15 Presets
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!invoice || !validation) {
    return (
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">{documentViewer}</div>
        <div className="lg:col-span-7">
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[20px] border border-dashed border-[#262626] bg-[#141414] p-8 text-center">
            <p className="text-sm font-medium text-[#ffffff]">
              Document loaded and ready
            </p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#999999]">
              Start extraction or switch to another preset to inspect structured
              fields alongside the receipt.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onOpenSamples}
                className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#090909] px-[18px] py-[10px] text-xs font-medium text-[#ffffff] transition-colors hover:bg-[#1c1c1c]"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#999999]" />
                Load 15 Presets
              </button>
              <button
                type="button"
                onClick={onResetUpload}
                className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#090909] px-[18px] py-[10px] text-xs font-medium text-[#ffffff] transition-colors hover:bg-[#1c1c1c]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#999999]" />
                Start Over
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header Poster Title & Action Pills */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-1.5px] text-[#ffffff] sm:text-4xl">
            {invoice.vendor.trim() || 'Extracted Invoice'}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs text-[#999999]">
            <span>{fileName || 'Structured Extraction'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {invoice.invoice_number.trim() || 'No Invoice #'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {invoice.date.trim() || 'No Date'}
            </span>
            {modelName && (
              <>
                <span aria-hidden="true">·</span>
                <span>{modelName}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSamples}
            className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#141414] px-[18px] py-[10px] text-xs font-medium whitespace-nowrap text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#999999]" />
            Load 15 Presets
          </button>
          <button
            type="button"
            onClick={onResetUpload}
            className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#141414] px-[18px] py-[10px] text-xs font-medium whitespace-nowrap text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#999999]" />
            Start Over
          </button>
          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-full px-[18px] py-[10px] text-xs font-medium whitespace-nowrap transition-all duration-150 active:scale-[0.97] ${
              isEditing
                ? 'bg-[#ffffff] text-[#000000] hover:opacity-90'
                : 'border border-[#262626] bg-[#141414] text-[#ffffff] hover:bg-[#1c1c1c]'
            }`}
          >
            {isEditing ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Done Editing
              </>
            ) : (
              <>
                <Pencil className="h-3.5 w-3.5 text-[#999999]" />
                Edit Fields
              </>
            )}
          </button>
        </div>
      </div>

      {/* Top KPI Grid: 2 Signature Gradient Spotlight Cards + 2 Surface-1 Metadata/Score Cards */}
      <section
        aria-label="Invoice KPI Summary"
        className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4"
      >
        {/* Spotlight 1: Violet Gradient -> Grand Total (₹) */}
        <div
          style={{
            background: 'linear-gradient(135deg, #6a4cf5, #4f35d8)',
          }}
          className="flex flex-col justify-between rounded-[30px] p-[28px] text-[#ffffff]"
        >
          <div className="flex items-center justify-between text-xs font-medium text-white/80">
            <span>Grand Total ({invoice.currency || 'INR'})</span>
            <span className="tabular-nums">
              {invoice.line_items.length} items
            </span>
          </div>
          <div className="mt-5 text-3xl font-semibold tracking-[-1.2px] tabular-nums text-[#ffffff]">
            {formatINR(invoice.total)}
          </div>
          <div className="mt-2 text-xs text-white/75 tabular-nums">
            Subtotal {formatINR(invoice.subtotal)}
          </div>
        </div>

        {/* Spotlight 2: Magenta-Coral Gradient -> GST / Tax Extracted (₹) */}
        <div
          style={{
            background: 'linear-gradient(135deg, #d44df0, #ff5577)',
          }}
          className="flex flex-col justify-between rounded-[30px] p-[28px] text-[#ffffff]"
        >
          <div className="flex items-center justify-between text-xs font-medium text-white/80">
            <span>GST / Tax Extracted</span>
            <span>Combined</span>
          </div>
          <div className="mt-5 text-3xl font-semibold tracking-[-1.2px] tabular-nums text-[#ffffff]">
            {formatINR(invoice.tax)}
          </div>
          <div className="mt-2 text-xs text-white/75 tabular-nums">
            Computed Total {formatINR(validation.computedTotal)}
          </div>
        </div>

        {/* Surface-1 Card 3: Vendor & Invoice Metadata */}
        <div className="flex flex-col justify-between rounded-[20px] border border-[#262626] bg-[#141414] p-6">
          <div className="text-xs font-medium text-[#999999]">
            Vendor &amp; Reference
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="truncate text-base font-semibold tracking-[-0.5px] text-[#ffffff]">
              {invoice.vendor.trim() || 'Missing Vendor'}
            </div>
            <div className="text-xs tabular-nums text-[#999999]">
              #{invoice.invoice_number.trim() || 'Missing'} ·{' '}
              {invoice.date.trim() || 'Missing Date'}
            </div>
          </div>
          <div className="mt-3 text-xs text-[#999999]">
            Confidence:{' '}
            <span className="font-medium text-[#ffffff]">
              {invoice.extraction_confidence}
            </span>
          </div>
        </div>

        {/* Surface-1 Card 4: Validation Status */}
        <div className="flex flex-col justify-between rounded-[20px] border border-[#262626] bg-[#141414] p-6">
          <div className="flex items-center justify-between text-xs font-medium text-[#999999]">
            <span>Validation Status</span>
            {validation.status === 'VALID' ? (
              <CheckCircle2 className="h-4 w-4 text-[#22c55e]" />
            ) : sumFailed ? (
              <XCircle className="h-4 w-4 text-[#ef4444]" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-[#f59e0b]" />
            )}
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-[-1px] tabular-nums text-[#ffffff]">
              {validationScorePct}%
            </span>
            <span
              className={`text-xs font-medium ${
                validation.status === 'VALID'
                  ? 'text-[#22c55e]'
                  : sumFailed
                    ? 'text-[#ef4444]'
                    : 'text-[#f59e0b]'
              }`}
            >
              {validation.status === 'VALID' ? 'All checks passed' : 'Needs review'}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#999999]">
            <span className={sumFailed ? 'text-[#ef4444]' : 'text-[#22c55e]'}>
              {sumFailed ? 'Sum Mismatch' : 'Sum OK'}
            </span>
            <span aria-hidden="true">·</span>
            <span className={dateFailed ? 'text-[#f59e0b]' : 'text-[#22c55e]'}>
              {dateFailed ? 'Date Invalid' : 'Date OK'}
            </span>
            <span aria-hidden="true">·</span>
            <span className={missingFailed ? 'text-[#f59e0b]' : 'text-[#22c55e]'}>
              {missingFailed ? 'Missing Fields' : 'Fields OK'}
            </span>
          </div>
        </div>
      </section>

      {/* Side-by-Side Split Workspace */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Pane: Original Receipt / Document Viewer */}
        <div className="lg:sticky lg:top-20 lg:col-span-5">{documentViewer}</div>

        {/* Right Pane: Structured Fields, Rule Checks & Line Items */}
        <div className="space-y-6 lg:col-span-7">
          {/* Validation Alert Banner when any rule fails */}
          {validation.status === 'NEEDS_REVIEW' && (
            <div
              role="alert"
              className="rounded-[20px] border border-[#262626] bg-[#1c1c1c] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  {sumFailed ? (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ef4444]" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#f59e0b]" />
                  )}
                  <div>
                    <h2 className="text-sm font-semibold text-[#ffffff]">
                      Validation Flagged Discrepancies
                    </h2>
                    <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#999999]">
                      {validation.issues.map((issue, idx) => (
                        <li key={idx} className="text-[#ffffff]/90">
                          {issue.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="rounded-full border border-[#262626] bg-[#141414] px-[18px] py-[10px] text-xs font-medium text-[#ffffff] transition-colors hover:bg-[#090909]"
                  >
                    Edit Inline to Fix
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Editable Extracted Invoice Fields */}
          <section className="rounded-[20px] border border-[#262626] bg-[#141414] p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#1a1a1a] pb-4">
              <div>
                <h2 className="text-lg font-medium tracking-[-0.8px] text-[#ffffff]">
                  Extracted Invoice Fields
                </h2>
                <p className="mt-0.5 text-xs text-[#999999]">
                  {isEditing
                    ? 'Editing mode active — validation rules recalculate in real time.'
                    : 'Click Edit Fields to adjust any extracted metadata or numeric total.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#999999]">
                  {sumFailed ? (
                    <XCircle className="h-3.5 w-3.5 text-[#ef4444]" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#22c55e]" />
                  )}
                  Sum Check
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#999999]">
                  {dateFailed ? (
                    <AlertTriangle className="h-3.5 w-3.5 text-[#f59e0b]" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#22c55e]" />
                  )}
                  ISO Date
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#999999]">
                  {missingFailed ? (
                    <AlertTriangle className="h-3.5 w-3.5 text-[#f59e0b]" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#22c55e]" />
                  )}
                  Required Fields
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#999999]">
                  Vendor
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={invoice.vendor}
                    onChange={(e) => handleFieldChange('vendor', e.target.value)}
                    placeholder="Vendor name"
                    className="framer-focus mt-1.5 w-full rounded-[10px] border border-[#262626] bg-[#141414] px-3.5 py-2.5 text-sm text-[#ffffff]"
                  />
                ) : (
                  <div className="mt-1.5 rounded-[10px] border border-[#1a1a1a] bg-[#090909] px-3.5 py-2.5 text-sm font-medium text-[#ffffff]">
                    {invoice.vendor.trim() || (
                      <span className="text-[#ef4444]">Missing vendor</span>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#999999]">
                  Invoice Number
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={invoice.invoice_number}
                    onChange={(e) =>
                      handleFieldChange('invoice_number', e.target.value)
                    }
                    placeholder="INV-0000"
                    className="framer-focus mt-1.5 w-full rounded-[10px] border border-[#262626] bg-[#141414] px-3.5 py-2.5 text-sm tabular-nums text-[#ffffff]"
                  />
                ) : (
                  <div className="mt-1.5 rounded-[10px] border border-[#1a1a1a] bg-[#090909] px-3.5 py-2.5 text-sm tabular-nums text-[#ffffff]">
                    {invoice.invoice_number.trim() || (
                      <span className="text-[#f59e0b]">Missing invoice #</span>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#999999]">
                  Date (YYYY-MM-DD)
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={invoice.date}
                    onChange={(e) => handleFieldChange('date', e.target.value)}
                    placeholder="YYYY-MM-DD"
                    className="framer-focus mt-1.5 w-full rounded-[10px] border border-[#262626] bg-[#141414] px-3.5 py-2.5 text-sm tabular-nums text-[#ffffff]"
                  />
                ) : (
                  <div className="mt-1.5 rounded-[10px] border border-[#1a1a1a] bg-[#090909] px-3.5 py-2.5 text-sm tabular-nums text-[#ffffff]">
                    {invoice.date.trim() || (
                      <span className="text-[#f59e0b]">Missing date</span>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#999999]">
                  Currency
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={invoice.currency || 'INR'}
                    onChange={(e) =>
                      handleFieldChange('currency', e.target.value)
                    }
                    placeholder="INR"
                    className="framer-focus mt-1.5 w-full rounded-[10px] border border-[#262626] bg-[#141414] px-3.5 py-2.5 text-sm text-[#ffffff]"
                  />
                ) : (
                  <div className="mt-1.5 rounded-[10px] border border-[#1a1a1a] bg-[#090909] px-3.5 py-2.5 text-sm text-[#ffffff]">
                    {invoice.currency || 'INR'} (₹)
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#999999]">
                  Subtotal (₹)
                </label>
                {isEditing ? (
                  <input
                    type="number"
                    step="0.01"
                    value={invoice.subtotal}
                    onChange={(e) =>
                      handleNumericHeaderChange('subtotal', e.target.value)
                    }
                    className="framer-focus mt-1.5 w-full rounded-[10px] border border-[#262626] bg-[#141414] px-3.5 py-2.5 text-sm tabular-nums text-[#ffffff]"
                  />
                ) : (
                  <div className="mt-1.5 rounded-[10px] border border-[#1a1a1a] bg-[#090909] px-3.5 py-2.5 text-sm tabular-nums text-[#ffffff]">
                    {formatINR(invoice.subtotal)}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#999999]">
                  Tax / GST (₹)
                </label>
                {isEditing ? (
                  <input
                    type="number"
                    step="0.01"
                    value={invoice.tax}
                    onChange={(e) =>
                      handleNumericHeaderChange('tax', e.target.value)
                    }
                    className="framer-focus mt-1.5 w-full rounded-[10px] border border-[#262626] bg-[#141414] px-3.5 py-2.5 text-sm tabular-nums text-[#ffffff]"
                  />
                ) : (
                  <div className="mt-1.5 rounded-[10px] border border-[#1a1a1a] bg-[#090909] px-3.5 py-2.5 text-sm tabular-nums text-[#ffffff]">
                    {formatINR(invoice.tax)}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#999999]">
                  Grand Total (₹)
                </label>
                {isEditing ? (
                  <input
                    type="number"
                    step="0.01"
                    value={invoice.total}
                    onChange={(e) =>
                      handleNumericHeaderChange('total', e.target.value)
                    }
                    className="framer-focus mt-1.5 w-full rounded-[10px] border border-[#262626] bg-[#141414] px-3.5 py-2.5 text-sm tabular-nums text-[#ffffff]"
                  />
                ) : (
                  <div
                    className={`mt-1.5 rounded-[10px] border border-[#1a1a1a] bg-[#090909] px-3.5 py-2.5 text-sm font-semibold tabular-nums ${
                      sumFailed ? 'text-[#ef4444]' : 'text-[#ffffff]'
                    }`}
                  >
                    {formatINR(invoice.total)}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Itemized Line-Items Table */}
          <section className="overflow-hidden rounded-[20px] border border-[#262626] bg-[#141414]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a1a1a] px-6 py-4">
              <div>
                <h2 className="text-lg font-medium tracking-[-0.8px] text-[#ffffff]">
                  Line Items
                </h2>
                <p className="mt-0.5 text-xs tabular-nums text-[#999999]">
                  {invoice.line_items.length} itemized entries · Items sum{' '}
                  {formatINR(validation.itemsSum)}
                </p>
              </div>
              {isEditing && (
                <button
                  type="button"
                  onClick={handleAddLineItem}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#262626] bg-[#1c1c1c] px-[18px] py-[10px] text-xs font-medium text-[#ffffff] transition-all duration-150 hover:bg-[#090909] active:scale-[0.97]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Line Item
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#1a1a1a] text-[#999999]">
                    <th className="px-5 py-3.5 font-medium">#</th>
                    <th className="px-3 py-3.5 font-medium">Description</th>
                    <th className="w-20 px-3 py-3.5 text-right font-medium">
                      Qty
                    </th>
                    <th className="w-28 px-3 py-3.5 text-right font-medium">
                      Unit Price
                    </th>
                    <th className="w-32 px-5 py-3.5 text-right font-medium">
                      Amount
                    </th>
                    {isEditing && (
                      <th className="w-12 px-3 py-3.5 text-center font-medium">
                        <span className="sr-only">Remove</span>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a1a1a]">
                  {invoice.line_items.length === 0 ? (
                    <tr>
                      <td
                        colSpan={isEditing ? 6 : 5}
                        className="px-6 py-8 text-center text-xs text-[#ef4444]"
                      >
                        No line items extracted.
                      </td>
                    </tr>
                  ) : (
                    invoice.line_items.map((item, index) => (
                      <tr
                        key={index}
                        className="transition-colors hover:bg-[#1c1c1c]/60"
                      >
                        <td className="px-5 py-3.5 tabular-nums text-[#999999]">
                          {String(index + 1).padStart(2, '0')}
                        </td>
                        <td className="px-3 py-3.5 text-[#ffffff]">
                          {isEditing ? (
                            <input
                              type="text"
                              value={item.description}
                              onChange={(e) =>
                                handleLineItemChange(
                                  index,
                                  'description',
                                  e.target.value
                                )
                              }
                              className="framer-focus w-full rounded-[10px] border border-[#262626] bg-[#141414] px-3 py-1.5 text-xs text-[#ffffff]"
                            />
                          ) : (
                            <span className="font-medium">
                              {item.description}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-right tabular-nums text-[#999999]">
                          {isEditing ? (
                            <input
                              type="number"
                              step="any"
                              value={item.quantity}
                              onChange={(e) =>
                                handleLineItemChange(
                                  index,
                                  'quantity',
                                  e.target.value
                                )
                              }
                              className="framer-focus w-full rounded-[10px] border border-[#262626] bg-[#141414] px-2 py-1.5 text-right text-xs tabular-nums text-[#ffffff]"
                            />
                          ) : (
                            item.quantity
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-right tabular-nums text-[#999999]">
                          {isEditing ? (
                            <input
                              type="number"
                              step="0.01"
                              value={item.unit_price}
                              onChange={(e) =>
                                handleLineItemChange(
                                  index,
                                  'unit_price',
                                  e.target.value
                                )
                              }
                              className="framer-focus w-full rounded-[10px] border border-[#262626] bg-[#141414] px-2 py-1.5 text-right text-xs tabular-nums text-[#ffffff]"
                            />
                          ) : (
                            formatINR(item.unit_price)
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right font-medium tabular-nums text-[#ffffff]">
                          {isEditing ? (
                            <input
                              type="number"
                              step="0.01"
                              value={item.amount}
                              onChange={(e) =>
                                handleLineItemChange(
                                  index,
                                  'amount',
                                  e.target.value
                                )
                              }
                              className="framer-focus w-full rounded-[10px] border border-[#262626] bg-[#141414] px-2 py-1.5 text-right text-xs tabular-nums text-[#ffffff]"
                            />
                          ) : (
                            formatINR(item.amount)
                          )}
                        </td>
                        {isEditing && (
                          <td className="px-3 py-3.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveLineItem(index)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#999999] transition-colors hover:bg-[#1c1c1c] hover:text-[#ef4444]"
                              aria-label="Remove line item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
