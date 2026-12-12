export type ExtractionConfidence = 'HIGH' | 'MEDIUM' | 'LOW';

export type ValidationStatus = 'VALID' | 'NEEDS_REVIEW';

export interface LineItem {
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
}

export interface ExtractedInvoice {
  vendor: string;
  invoice_number: string;
  date: string;
  currency: string;
  line_items: LineItem[];
  subtotal: number;
  tax: number;
  total: number;
  extraction_confidence: ExtractionConfidence;
}

export interface ValidationIssue {
  rule: 'SUM_CHECK' | 'DATE_FORMAT' | 'MISSING_FIELDS';
  severity: 'error' | 'warning';
  message: string;
}

export interface ValidationResult {
  status: ValidationStatus;
  itemsSum: number;
  computedTotal: number;
  discrepancy: number;
  issues: ValidationIssue[];
}

export interface ExtractionResponse {
  extracted: ExtractedInvoice;
  validation: ValidationResult;
  model: string;
  sourceType: 'text' | 'pdf' | 'image';
  localParseNote?: string;
}

export interface SampleInvoice {
  id: string;
  title: string;
  category: string;
  layoutStyle: string;
  hasIntentionalDefect: boolean;
  defectSummary?: string;
  rawText: string;
  groundTruth: {
    vendor: string;
    invoice_number: string;
    date: string;
    currency: string;
    line_items: LineItem[];
    subtotal: number;
    tax: number;
    total: number;
    expectedStatus: ValidationStatus;
  };
}

export interface BenchmarkFieldScores {
  vendor: boolean;
  invoice_number: boolean;
  date: boolean;
  line_items: boolean;
  tax: boolean;
  total: boolean;
  validation_status: boolean;
}

export interface BenchmarkSampleResult {
  sampleId: string;
  title: string;
  category: string;
  hasIntentionalDefect: boolean;
  extracted: ExtractedInvoice;
  validation: ValidationResult;
  scores: BenchmarkFieldScores;
  fieldAccuracyPct: number;
  latencyMs: number;
  error?: string;
}
