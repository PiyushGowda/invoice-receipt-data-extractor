import type {
  BenchmarkFieldScores,
  ExtractedInvoice,
  LineItem,
  SampleInvoice,
  ValidationResult,
} from './types.ts';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

function numbersMatch(a: number, b: number, tolerance = 0.02): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= tolerance;
}

function lineItemsMatch(extracted: LineItem[], expected: LineItem[]): boolean {
  if (!Array.isArray(extracted) || extracted.length !== expected.length) {
    return false;
  }

  for (let i = 0; i < expected.length; i++) {
    const exp = expected[i];
    const ext = extracted[i];
    if (!ext) return false;

    const extDesc = normalizeText(ext.description ?? '');
    const expDesc = normalizeText(exp.description ?? '');
    const descMatches =
      extDesc === expDesc ||
      extDesc.includes(expDesc) ||
      expDesc.includes(extDesc);

    if (!descMatches) return false;
    if (!numbersMatch(ext.quantity, exp.quantity, 0.01)) return false;
    if (!numbersMatch(ext.unit_price, exp.unit_price, 0.02)) return false;
    if (!numbersMatch(ext.amount, exp.amount, 0.02)) return false;
  }

  return true;
}

export function scoreAgainstGroundTruth(
  sample: SampleInvoice,
  extracted: ExtractedInvoice,
  validation: ValidationResult
): { scores: BenchmarkFieldScores; fieldAccuracyPct: number } {
  const gt = sample.groundTruth;

  const vendorMatch =
    normalizeText(extracted.vendor ?? '') === normalizeText(gt.vendor);
  const invoiceNumberMatch =
    normalizeText(extracted.invoice_number ?? '') ===
    normalizeText(gt.invoice_number);
  const dateMatch = (extracted.date ?? '').trim() === gt.date.trim();
  const lineItemsOk = lineItemsMatch(extracted.line_items ?? [], gt.line_items);
  const taxMatch = numbersMatch(extracted.tax, gt.tax, 0.02);
  const totalMatch = numbersMatch(extracted.total, gt.total, 0.02);
  const validationStatusMatch = validation.status === gt.expectedStatus;

  const scores: BenchmarkFieldScores = {
    vendor: vendorMatch,
    invoice_number: invoiceNumberMatch,
    date: dateMatch,
    line_items: lineItemsOk,
    tax: taxMatch,
    total: totalMatch,
    validation_status: validationStatusMatch,
  };

  const trackedFields = [
    vendorMatch,
    invoiceNumberMatch,
    dateMatch,
    lineItemsOk,
    taxMatch,
    totalMatch,
  ];
  const passed = trackedFields.filter(Boolean).length;
  const fieldAccuracyPct = Math.round((passed / trackedFields.length) * 100);

  return { scores, fieldAccuracyPct };
}
