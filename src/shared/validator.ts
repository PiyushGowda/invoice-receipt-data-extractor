import type {
  ExtractedInvoice,
  ValidationIssue,
  ValidationResult,
} from './types.ts';

const SUM_TOLERANCE = 0.02;

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function isValidIsoDate(dateStr: string): boolean {
  if (!dateStr || typeof dateStr !== 'string') return false;
  const trimmed = dateStr.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

export function validateExtractedInvoice(
  invoice: ExtractedInvoice
): ValidationResult {
  const issues: ValidationIssue[] = [];

  const vendor = (invoice.vendor ?? '').trim();
  const invoiceNumber = (invoice.invoice_number ?? '').trim();
  const dateStr = (invoice.date ?? '').trim();
  const lineItems = Array.isArray(invoice.line_items) ? invoice.line_items : [];
  const tax = Number.isFinite(invoice.tax) ? invoice.tax : 0;
  const total = Number.isFinite(invoice.total) ? invoice.total : NaN;

  // 1. Missing Fields Check
  const missingFields: string[] = [];
  if (!vendor) missingFields.push('vendor');
  if (!invoiceNumber) missingFields.push('invoice_number');
  if (!dateStr) missingFields.push('date');
  if (!Number.isFinite(total) || total <= 0) missingFields.push('total');
  if (lineItems.length === 0) missingFields.push('line_items');

  if (missingFields.length > 0) {
    issues.push({
      rule: 'MISSING_FIELDS',
      severity: 'error',
      message: `Missing required field(s): ${missingFields.join(', ')}. Complete all required fields before export.`,
    });
  }

  // 2. Date Format Check (strict YYYY-MM-DD + calendar validity)
  if (!dateStr) {
    issues.push({
      rule: 'DATE_FORMAT',
      severity: 'error',
      message: 'Date is empty. Expected strict YYYY-MM-DD calendar format.',
    });
  } else if (!isValidIsoDate(dateStr)) {
    issues.push({
      rule: 'DATE_FORMAT',
      severity: 'error',
      message: `Invalid date "${dateStr}". Expected a valid calendar date in YYYY-MM-DD format.`,
    });
  }

  // 3. Sum Check: sum(line_items.amount) + tax vs total within ±0.02
  const itemsSum = roundCurrency(
    lineItems.reduce((acc, item) => {
      const amount = Number.isFinite(item.amount) ? item.amount : 0;
      return acc + amount;
    }, 0)
  );
  const computedTotal = roundCurrency(itemsSum + tax);
  const normalizedTotal = Number.isFinite(total) ? roundCurrency(total) : 0;
  const discrepancy = roundCurrency(Math.abs(computedTotal - normalizedTotal));

  if (lineItems.length > 0 && Number.isFinite(total)) {
    if (discrepancy > SUM_TOLERANCE) {
      issues.push({
        rule: 'SUM_CHECK',
        severity: 'error',
        message: `Mismatch: items plus tax = ₹${computedTotal.toFixed(2)}, total reads ₹${normalizedTotal.toFixed(2)}. Flagged for human review before export.`,
      });
    }
  }

  return {
    status: issues.length === 0 ? 'VALID' : 'NEEDS_REVIEW',
    itemsSum,
    computedTotal,
    discrepancy,
    issues,
  };
}
