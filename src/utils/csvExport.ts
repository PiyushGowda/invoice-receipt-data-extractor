import type { ExtractedInvoice, ValidationResult } from '../shared/types.ts';

function quoteText(value: unknown): string {
  const str =
    value === null || value === undefined || typeof value === 'object'
      ? ''
      : String(value);
  const cleaned = str.replace(/\r\n|\r|\n/g, ' ').trim();
  return `"${cleaned.replace(/"/g, '""')}"`;
}

function formatNumber2(value: unknown): string {
  const num = Number(value);
  return (Number.isFinite(num) ? num : 0).toFixed(2);
}

function formatQuantity(value: unknown): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return String(num);
}

function slugifyPart(value: string, fallback: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return slug || fallback;
}

export function buildInvoiceCsv(
  invoice: ExtractedInvoice,
  validation: ValidationResult
): string {
  const currency = quoteText((invoice.currency || 'INR').toUpperCase());
  const invoiceNumber = quoteText(invoice.invoice_number);
  const date = quoteText(invoice.date);
  const vendorName = quoteText(invoice.vendor);
  const subtotal = formatNumber2(invoice.subtotal);
  const tax = formatNumber2(invoice.tax);
  const grandTotal = formatNumber2(invoice.total);
  const validationStatus = quoteText(validation.status);

  const header = [
    quoteText('Invoice Number'),
    quoteText('Date'),
    quoteText('Vendor Name'),
    quoteText('Currency'),
    quoteText('Item Description'),
    quoteText('Quantity'),
    quoteText('Unit Price (INR)'),
    quoteText('Line Total (INR)'),
    quoteText('Invoice Subtotal (INR)'),
    quoteText('Tax / GST (INR)'),
    quoteText('Grand Total (INR)'),
    quoteText('Validation Status'),
  ].join(',');

  const items = Array.isArray(invoice.line_items) ? invoice.line_items : [];
  const dataRows: string[] = [];

  if (items.length === 0) {
    dataRows.push(
      [
        invoiceNumber,
        date,
        vendorName,
        currency,
        quoteText('N/A'),
        '0',
        '0.00',
        '0.00',
        subtotal,
        tax,
        grandTotal,
        validationStatus,
      ].join(',')
    );
  } else {
    for (const item of items) {
      dataRows.push(
        [
          invoiceNumber,
          date,
          vendorName,
          currency,
          quoteText(item.description || 'N/A'),
          formatQuantity(item.quantity),
          formatNumber2(item.unit_price),
          formatNumber2(item.amount),
          subtotal,
          tax,
          grandTotal,
          validationStatus,
        ].join(',')
      );
    }
  }

  return [header, ...dataRows].join('\r\n');
}

export function downloadInvoiceCsv(
  invoice: ExtractedInvoice,
  validation: ValidationResult
): void {
  const csv = buildInvoiceCsv(invoice, validation);
  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);

  const vendorSlug = slugifyPart(invoice.vendor || '', 'vendor');
  const invoiceNoSlug = slugifyPart(invoice.invoice_number || '', 'unnumbered');
  const filename = `invoice_${vendorSlug}_${invoiceNoSlug}.csv`;

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
