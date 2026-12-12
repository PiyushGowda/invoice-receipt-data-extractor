import React, { useMemo, useState } from 'react';
import {
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  RotateCcw,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import type {
  BenchmarkSampleResult,
  ExtractedInvoice,
  SampleInvoice,
  ValidationResult,
} from '../shared/types.ts';
import { formatINR } from '../utils/currency.ts';

interface AccuracyBenchmarkTabProps {
  samples: SampleInvoice[];
  currentInvoice: ExtractedInvoice | null;
  currentValidation: ValidationResult | null;
  onGoToOverview: () => void;
}

export const AccuracyBenchmarkTab: React.FC<AccuracyBenchmarkTabProps> = ({
  samples,
  currentInvoice,
  currentValidation,
  onGoToOverview,
}) => {
  const [results, setResults] = useState<Record<string, BenchmarkSampleResult>>(
    {}
  );
  const [isRunning, setIsRunning] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [totalTargetCount, setTotalTargetCount] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [benchmarkError, setBenchmarkError] = useState<string | null>(null);

  const runBenchmark = async (targetSamples: SampleInvoice[]) => {
    if (isRunning) return;
    setIsRunning(true);
    setBenchmarkError(null);
    setCompletedCount(0);
    setTotalTargetCount(targetSamples.length);

    if (targetSamples.length === samples.length) {
      setResults({});
    }

    const queue = [...targetSamples];
    const concurrency = 3;

    const worker = async () => {
      while (queue.length > 0) {
        const sample = queue.shift();
        if (!sample) break;
        try {
          const response = await fetch('/api/benchmark/run-one', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sampleId: sample.id }),
          });
          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.error || 'Benchmark request failed');
          }
          setResults((prev) => ({
            ...prev,
            [sample.id]: data as BenchmarkSampleResult,
          }));
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : 'Unexpected benchmark error';
          setBenchmarkError(msg);
          setResults((prev) => ({
            ...prev,
            [sample.id]: {
              sampleId: sample.id,
              title: sample.title,
              category: sample.category,
              hasIntentionalDefect: sample.hasIntentionalDefect,
              extracted: {
                vendor: '',
                invoice_number: '',
                date: '',
                currency: 'INR',
                line_items: [],
                subtotal: 0,
                tax: 0,
                total: 0,
                extraction_confidence: 'LOW',
              },
              validation: {
                status: 'NEEDS_REVIEW',
                itemsSum: 0,
                computedTotal: 0,
                discrepancy: 0,
                issues: [],
              },
              scores: {
                vendor: false,
                invoice_number: false,
                date: false,
                line_items: false,
                tax: false,
                total: false,
                validation_status: false,
              },
              fieldAccuracyPct: 0,
              latencyMs: 0,
              error: msg,
            },
          }));
        } finally {
          setCompletedCount((prev) => prev + 1);
        }
      }
    };

    await Promise.all(Array.from({ length: concurrency }, () => worker()));
    setIsRunning(false);
  };

  const evaluatedList = useMemo(
    () =>
      samples
        .map((s) => results[s.id])
        .filter((r): r is BenchmarkSampleResult => Boolean(r)),
    [samples, results]
  );

  const metrics = useMemo(() => {
    const count = evaluatedList.length;
    if (count === 0) return null;

    const pct = (fn: (r: BenchmarkSampleResult) => boolean) =>
      Math.round((evaluatedList.filter(fn).length / count) * 100);

    const vendorPct = pct((r) => r.scores.vendor);
    const invoiceNoPct = pct((r) => r.scores.invoice_number);
    const datePct = pct((r) => r.scores.date);
    const lineItemsPct = pct((r) => r.scores.line_items);
    const taxPct = pct((r) => r.scores.tax);
    const totalPct = pct((r) => r.scores.total);
    const validationPct = pct((r) => r.scores.validation_status);
    const overallPct = Math.round(
      (vendorPct +
        invoiceNoPct +
        datePct +
        lineItemsPct +
        taxPct +
        totalPct) /
        6
    );
    const avgLatencyMs = Math.round(
      evaluatedList.reduce((acc, r) => acc + r.latencyMs, 0) / count
    );

    return {
      count,
      vendorPct,
      invoiceNoPct,
      datePct,
      lineItemsPct,
      taxPct,
      totalPct,
      validationPct,
      overallPct,
      avgLatencyMs,
    };
  }, [evaluatedList]);

  const renderScoreStatus = (passed: boolean | undefined) => {
    if (passed === undefined) {
      return <span className="text-xs text-[#999999]/40">—</span>;
    }
    return passed ? (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#22c55e]">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Pass
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ef4444]">
        <XCircle className="h-3.5 w-3.5" />
        Fail
      </span>
    );
  };

  const sumFailed =
    currentValidation?.issues.some((i) => i.rule === 'SUM_CHECK') ?? false;
  const dateFailed =
    currentValidation?.issues.some((i) => i.rule === 'DATE_FORMAT') ?? false;
  const missingFailed =
    currentValidation?.issues.some((i) => i.rule === 'MISSING_FIELDS') ?? false;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-1.5px] text-[#ffffff]">
            Validation &amp; Audit
          </h1>
          <p className="mt-1.5 text-sm text-[#999999]">
            Deterministic arithmetic reconciliation, schema rule audit, JSON
            payload inspection, and 15-preset accuracy evaluation.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToOverview}
          className="rounded-full border border-[#262626] bg-[#141414] px-[18px] py-[10px] text-xs font-medium text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97]"
        >
          ← Back to Overview
        </button>
      </div>

      {/* Deterministic Rule Checks & Schema Payload for Current Document */}
      {currentInvoice && currentValidation ? (
        <section className="space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Sum Check Card */}
            <div className="rounded-[20px] border border-[#262626] bg-[#141414] p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium tracking-[-0.4px] text-[#ffffff]">
                  Subtotal + Tax == Total
                </span>
                {sumFailed ? (
                  <XCircle className="h-4 w-4 text-[#ef4444]" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-[#22c55e]" />
                )}
              </div>
              <div className="mt-4 space-y-1.5 text-xs tabular-nums">
                <div className="flex justify-between text-[#999999]">
                  <span>Items Sum</span>
                  <span className="text-[#ffffff]">
                    {formatINR(currentValidation.itemsSum)}
                  </span>
                </div>
                <div className="flex justify-between text-[#999999]">
                  <span>GST / Tax</span>
                  <span className="text-[#ffffff]">
                    {formatINR(currentInvoice.tax)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#1a1a1a] pt-1.5 text-[#999999]">
                  <span>Computed Total</span>
                  <span className="font-medium text-[#ffffff]">
                    {formatINR(currentValidation.computedTotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#999999]">
                  <span>Printed Total</span>
                  <span
                    className={`font-medium ${
                      sumFailed ? 'text-[#ef4444]' : 'text-[#22c55e]'
                    }`}
                  >
                    {formatINR(currentInvoice.total)}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-xs text-[#999999]">
                {sumFailed
                  ? `Discrepancy of ${formatINR(currentValidation.discrepancy)} exceeds ±₹0.02 tolerance.`
                  : 'Reconciled within ±₹0.02 floating-point tolerance.'}
              </p>
            </div>

            {/* ISO Date Format Check */}
            <div className="rounded-[20px] border border-[#262626] bg-[#141414] p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium tracking-[-0.4px] text-[#ffffff]">
                  ISO Date Validation
                </span>
                {dateFailed ? (
                  <AlertTriangle className="h-4 w-4 text-[#f59e0b]" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-[#22c55e]" />
                )}
              </div>
              <div className="mt-4 rounded-[10px] border border-[#1a1a1a] bg-[#090909] px-3.5 py-2.5 text-sm tabular-nums text-[#ffffff]">
                {currentInvoice.date.trim() || 'Empty / Unparsed'}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#999999]">
                {dateFailed
                  ? 'Date failed strict YYYY-MM-DD format or calendar validity verification.'
                  : 'Verified strict YYYY-MM-DD calendar date.'}
              </p>
            </div>

            {/* Required Fields Check */}
            <div className="rounded-[20px] border border-[#262626] bg-[#141414] p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium tracking-[-0.4px] text-[#ffffff]">
                  Required Schema Fields
                </span>
                {missingFailed ? (
                  <AlertTriangle className="h-4 w-4 text-[#f59e0b]" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-[#22c55e]" />
                )}
              </div>
              <div className="mt-4 space-y-1.5 text-xs">
                {[
                  {
                    label: 'Vendor',
                    ok: Boolean(currentInvoice.vendor.trim()),
                  },
                  {
                    label: 'Invoice Number',
                    ok: Boolean(currentInvoice.invoice_number.trim()),
                  },
                  {
                    label: 'Date',
                    ok: Boolean(currentInvoice.date.trim()),
                  },
                  {
                    label: 'Total > 0',
                    ok:
                      Number.isFinite(currentInvoice.total) &&
                      currentInvoice.total > 0,
                  },
                  {
                    label: 'Line Items',
                    ok: currentInvoice.line_items.length > 0,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between"
                  >
                    <span className="text-[#999999]">{row.label}</span>
                    <span
                      className={
                        row.ok ? 'text-[#22c55e]' : 'text-[#ef4444]'
                      }
                    >
                      {row.ok ? 'Present' : 'Missing'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Structured JSON Schema Payload Preview */}
          <div className="rounded-[20px] border border-[#262626] bg-[#141414] p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-medium tracking-[-0.8px] text-[#ffffff]">
                Structured Schema Payload
              </h2>
              <span className="text-xs text-[#999999]">
                Status: {currentValidation.status}
              </span>
            </div>
            <pre className="overflow-x-auto rounded-[10px] border border-[#1a1a1a] bg-[#090909] p-4 font-mono text-xs leading-relaxed text-[#ffffff]">
              {JSON.stringify(
                {
                  ...currentInvoice,
                  validation: currentValidation,
                },
                null,
                2
              )}
            </pre>
          </div>
        </section>
      ) : (
        <div className="rounded-[20px] border border-dashed border-[#262626] bg-[#141414] p-8 text-center">
          <p className="text-sm text-[#999999]">
            Upload or extract an invoice in{' '}
            <button
              type="button"
              onClick={onGoToOverview}
              className="font-medium text-[#0099ff] hover:underline"
            >
              Overview &amp; Extraction
            </button>{' '}
            to inspect its live rule audit and JSON schema payload here, or run
            the 15-preset accuracy benchmark below.
          </p>
        </div>
      )}

      {/* 15-Preset Accuracy Benchmark Suite */}
      <section className="space-y-5 border-t border-[#1a1a1a] pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#262626] bg-[#141414] px-6 py-5">
          <div>
            <h2 className="text-lg font-medium tracking-[-0.8px] text-[#ffffff]">
              15-Preset Ground-Truth Accuracy Benchmark
            </h2>
            <p className="mt-1 text-xs text-[#999999]">
              Runs Gemini 3.5 Flash Lite extraction across all 15 built-in INR
              &amp; GST presets and scores each field against ground truth.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {evaluatedList.length > 0 && !isRunning && (
              <button
                type="button"
                onClick={() => {
                  setResults({});
                  setCompletedCount(0);
                  setBenchmarkError(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#262626] bg-[#141414] px-[18px] py-[10px] text-xs font-medium whitespace-nowrap text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#999999]" />
                Clear
              </button>
            )}
            <button
              type="button"
              disabled={isRunning}
              onClick={() => runBenchmark(samples)}
              className="inline-flex items-center gap-2 rounded-full bg-[#ffffff] px-[18px] py-[10px] text-xs font-medium whitespace-nowrap text-[#000000] transition-transform duration-150 hover:opacity-90 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isRunning ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Evaluating ({completedCount}/{totalTargetCount})...
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Run Benchmark (15 Invoices)
                </>
              )}
            </button>
          </div>
        </div>

        {benchmarkError && (
          <div className="rounded-[20px] border border-[#ef4444]/40 bg-[#141414] px-5 py-3.5 text-xs text-[#ef4444]">
            {benchmarkError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {[
            { label: 'Vendor', value: metrics ? `${metrics.vendorPct}%` : '—' },
            {
              label: 'Invoice No.',
              value: metrics ? `${metrics.invoiceNoPct}%` : '—',
            },
            { label: 'Date', value: metrics ? `${metrics.datePct}%` : '—' },
            {
              label: 'Line Items',
              value: metrics ? `${metrics.lineItemsPct}%` : '—',
            },
            { label: 'Tax / GST', value: metrics ? `${metrics.taxPct}%` : '—' },
            { label: 'Total', value: metrics ? `${metrics.totalPct}%` : '—' },
            {
              label: 'Overall Accuracy',
              value: metrics ? `${metrics.overallPct}%` : '—',
              featured: true,
            },
          ].map((metric) => (
            <div
              key={metric.label}
              className={`rounded-[20px] border px-4 py-4 ${
                metric.featured
                  ? 'border-[#262626] bg-[#1c1c1c]'
                  : 'border-[#262626] bg-[#141414]'
              }`}
            >
              <div className="text-xs text-[#999999]">{metric.label}</div>
              <div className="mt-1.5 text-2xl font-semibold tracking-[-0.8px] tabular-nums text-[#ffffff]">
                {metric.value}
              </div>
            </div>
          ))}
        </div>

        {metrics && (
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#999999]">
            <span>
              Evaluated:{' '}
              <strong className="tabular-nums text-[#ffffff]">
                {metrics.count} / {samples.length}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Validation rule catch rate:{' '}
              <strong className="tabular-nums text-[#22c55e]">
                {metrics.validationPct}%
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Average latency:{' '}
              <strong className="tabular-nums text-[#ffffff]">
                {metrics.avgLatencyMs} ms
              </strong>
            </span>
          </div>
        )}

        <div className="overflow-hidden rounded-[20px] border border-[#262626] bg-[#141414]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#1a1a1a] text-[#999999]">
                  <th className="w-8 px-3 py-3.5" />
                  <th className="px-4 py-3.5 font-medium">Sample Document</th>
                  <th className="px-3 py-3.5 font-medium">Vendor</th>
                  <th className="px-3 py-3.5 font-medium">Invoice No.</th>
                  <th className="px-3 py-3.5 font-medium">Date</th>
                  <th className="px-3 py-3.5 font-medium">Line Items</th>
                  <th className="px-3 py-3.5 font-medium">Tax</th>
                  <th className="px-3 py-3.5 font-medium">Total</th>
                  <th className="px-3 py-3.5 font-medium">Status</th>
                  <th className="px-4 py-3.5 text-right font-medium">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a1a1a]">
                {samples.map((sample) => {
                  const res = results[sample.id];
                  const isExpanded = expandedId === sample.id;

                  return (
                    <React.Fragment key={sample.id}>
                      <tr
                        onClick={() =>
                          res && setExpandedId(isExpanded ? null : sample.id)
                        }
                        className={`transition-colors ${
                          res ? 'cursor-pointer hover:bg-[#1c1c1c]/70' : ''
                        }`}
                      >
                        <td className="px-3 py-3 text-[#999999]">
                          {res &&
                            (isExpanded ? (
                              <ChevronDown className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5" />
                            ))}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#ffffff]">
                            {sample.title}
                          </div>
                          <div className="text-[11px] text-[#999999]">
                            {sample.category}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          {renderScoreStatus(res?.scores.vendor)}
                        </td>
                        <td className="px-3 py-3">
                          {renderScoreStatus(res?.scores.invoice_number)}
                        </td>
                        <td className="px-3 py-3">
                          {renderScoreStatus(res?.scores.date)}
                        </td>
                        <td className="px-3 py-3">
                          {renderScoreStatus(res?.scores.line_items)}
                        </td>
                        <td className="px-3 py-3">
                          {renderScoreStatus(res?.scores.tax)}
                        </td>
                        <td className="px-3 py-3">
                          {renderScoreStatus(res?.scores.total)}
                        </td>
                        <td className="px-3 py-3">
                          {res ? (
                            <span
                              className={`text-[11px] font-medium ${
                                res.validation.status === 'VALID'
                                  ? 'text-[#22c55e]'
                                  : 'text-[#f59e0b]'
                              }`}
                            >
                              {res.validation.status}
                            </span>
                          ) : (
                            <span className="text-[#999999]/40">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#ffffff]">
                          {res ? `${res.fieldAccuracyPct}%` : '—'}
                        </td>
                      </tr>

                      {res && isExpanded && (
                        <tr className="bg-[#090909]">
                          <td colSpan={10} className="px-8 py-4">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                              <div>
                                <h4 className="text-[11px] font-medium text-[#999999]">
                                  Ground Truth Expected
                                </h4>
                                <pre className="mt-1.5 overflow-x-auto rounded-[10px] border border-[#262626] bg-[#141414] p-3.5 font-mono text-[11px] text-[#ffffff]">
                                  {JSON.stringify(sample.groundTruth, null, 2)}
                                </pre>
                              </div>
                              <div>
                                <h4 className="text-[11px] font-medium text-[#999999]">
                                  Gemini 3.5 Flash Lite Extracted + Validator (
                                  {res.latencyMs} ms)
                                </h4>
                                <pre className="mt-1.5 overflow-x-auto rounded-[10px] border border-[#262626] bg-[#141414] p-3.5 font-mono text-[11px] text-[#ffffff]">
                                  {JSON.stringify(
                                    {
                                      ...res.extracted,
                                      validation_status: res.validation.status,
                                      issues: res.validation.issues.map(
                                        (i) => i.message
                                      ),
                                    },
                                    null,
                                    2
                                  )}
                                </pre>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
