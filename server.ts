import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import type { ExtractedInvoice, LineItem } from './src/shared/types.ts';
import { validateExtractedInvoice } from './src/shared/validator.ts';
import { SAMPLE_INVOICES } from './src/shared/samples.ts';
import { scoreAgainstGroundTruth } from './src/shared/benchmark.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

const EXTRACTION_SYSTEM_INSTRUCTION = `You are a precision financial document extraction system.
Extract invoice and receipt data strictly into the requested JSON schema.

Rules:
1. Extract values faithfully as written on the document. NEVER alter or "fix" printed totals, subtotals, or line item amounts even if the arithmetic appears incorrect.
2. Normalize valid dates to strict YYYY-MM-DD format (e.g., "Nov 14, 2026" or "14/11/2026" -> "2026-11-14").
3. If a field such as invoice_number or date is missing, blank, marked "[UNASSIGNED]", "TBD", or "Pending", return an empty string "" rather than guessing.
4. Currency: Extract "currency" as "INR" by default whenever currency symbols are ₹, Rs., INR, or omitted on Indian invoices/receipts. If another explicit currency code (e.g., USD, EUR) is printed, return its 3-letter ISO code; otherwise default to "INR".
5. Pure Numbers: Return all numeric fields (quantity, unit_price, amount, subtotal, tax, total) as pure numbers/floats without currency symbols (₹, Rs., $) or thousand-separator commas.
6. Indian GST Handling: If CGST, SGST, and/or IGST are itemized separately on the invoice/receipt, sum all GST components (CGST + SGST + IGST, plus any cess) into the single "tax" field. If tax is omitted or 0, return 0.
7. For each line item, extract a concise item description (without duplicating quantity/price annotations), numeric quantity, numeric unit_price, and numeric amount (extended line total).
8. Set extraction_confidence to:
   - "HIGH" when all key fields and line items are clearly present and unambiguous
   - "MEDIUM" when minor formatting ambiguity exists or a non-critical detail is unclear
   - "LOW" when key required fields are missing, unreadable, or ambiguous.`;

const INVOICE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    vendor: {
      type: Type.STRING,
      description: 'Merchant, supplier, or issuing organization name.',
    },
    invoice_number: {
      type: Type.STRING,
      description:
        'Invoice, receipt, folio, ticket, check, or statement identifier. Empty string if missing or unassigned.',
    },
    date: {
      type: Type.STRING,
      description:
        'Document issue date normalized to YYYY-MM-DD. Empty string if missing or pending.',
    },
    currency: {
      type: Type.STRING,
      description:
        '3-letter ISO currency code. Default to "INR" when symbols are ₹, Rs., or omitted on Indian invoices.',
    },
    line_items: {
      type: Type.ARRAY,
      description: 'Ordered list of itemized charges on the document.',
      items: {
        type: Type.OBJECT,
        properties: {
          description: {
            type: Type.STRING,
            description: 'Clean line item description.',
          },
          quantity: {
            type: Type.NUMBER,
            description: 'Numeric quantity (default 1 if flat fee).',
          },
          unit_price: {
            type: Type.NUMBER,
            description: 'Pure numeric price per single unit.',
          },
          amount: {
            type: Type.NUMBER,
            description: 'Pure numeric extended line total as printed.',
          },
        },
        required: ['description', 'quantity', 'unit_price', 'amount'],
      },
    },
    subtotal: {
      type: Type.NUMBER,
      description: 'Pure numeric subtotal before tax as printed.',
    },
    tax: {
      type: Type.NUMBER,
      description:
        'Pure numeric total tax (sum of CGST + SGST + IGST if itemized separately; 0 if none).',
    },
    total: {
      type: Type.NUMBER,
      description: 'Pure numeric final total amount as printed.',
    },
    extraction_confidence: {
      type: Type.STRING,
      enum: ['HIGH', 'MEDIUM', 'LOW'],
      description: 'Model confidence in extraction fidelity.',
    },
  },
  required: [
    'vendor',
    'invoice_number',
    'date',
    'currency',
    'line_items',
    'subtotal',
    'tax',
    'total',
    'extraction_confidence',
  ],
};

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured in server environment variables.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeExtracted(raw: unknown): ExtractedInvoice {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;

  const rawItems = Array.isArray(obj.line_items) ? obj.line_items : [];
  const line_items: LineItem[] = rawItems.map((item) => {
    const row = (item && typeof item === 'object' ? item : {}) as Record<
      string,
      unknown
    >;
    return {
      description: String(row.description ?? '').trim(),
      quantity: Number.isFinite(Number(row.quantity))
        ? Number(row.quantity)
        : 0,
      unit_price: Number.isFinite(Number(row.unit_price))
        ? Number(row.unit_price)
        : 0,
      amount: Number.isFinite(Number(row.amount)) ? Number(row.amount) : 0,
    };
  });

  const conf = String(obj.extraction_confidence ?? 'MEDIUM').toUpperCase();
  const extraction_confidence =
    conf === 'HIGH' || conf === 'MEDIUM' || conf === 'LOW' ? conf : 'MEDIUM';

  const rawCurrency = String(obj.currency ?? '').trim().toUpperCase();
  const currency =
    !rawCurrency || rawCurrency === '₹' || rawCurrency === 'RS' || rawCurrency === 'RS.'
      ? 'INR'
      : rawCurrency;

  return {
    vendor: String(obj.vendor ?? '').trim(),
    invoice_number: String(obj.invoice_number ?? '').trim(),
    date: String(obj.date ?? '').trim(),
    currency,
    line_items,
    subtotal: Number.isFinite(Number(obj.subtotal)) ? Number(obj.subtotal) : 0,
    tax: Number.isFinite(Number(obj.tax)) ? Number(obj.tax) : 0,
    total: Number.isFinite(Number(obj.total)) ? Number(obj.total) : 0,
    extraction_confidence,
  };
}

async function runWithRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryable =
        msg.includes('429') ||
        msg.includes('503') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('UNAVAILABLE');
      if (!isRetryable || attempt === maxAttempts - 1) {
        throw err;
      }
      await new Promise((resolve) =>
        setTimeout(resolve, 750 * Math.pow(2, attempt))
      );
    }
  }
  throw lastError;
}

async function extractFromText(text: string): Promise<ExtractedInvoice> {
  const ai = getAiClient();
  const response = await runWithRetry(() =>
    ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Extract structured fields from this invoice/receipt text:\n\n${text}`,
      config: {
        systemInstruction: EXTRACTION_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: INVOICE_RESPONSE_SCHEMA,
      },
    })
  );

  const jsonText = (response.text ?? '{}').trim();
  const parsed = JSON.parse(jsonText);
  return sanitizeExtracted(parsed);
}

async function extractFromImage(
  base64Data: string,
  mimeType: string
): Promise<ExtractedInvoice> {
  const ai = getAiClient();
  const response = await runWithRetry(() =>
    ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
          {
            text: 'Extract all structured invoice/receipt fields and line items from this document image.',
          },
        ],
      },
      config: {
        systemInstruction: EXTRACTION_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: INVOICE_RESPONSE_SCHEMA,
      },
    })
  );

  const jsonText = (response.text ?? '{}').trim();
  const parsed = JSON.parse(jsonText);
  return sanitizeExtracted(parsed);
}

function formatApiError(err: unknown): { status: number; error: string } {
  const message = err instanceof Error ? err.message : 'Unexpected server error';
  if (message.includes('GEMINI_API_KEY')) {
    return { status: 500, error: message };
  }
  if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      error:
        'Gemini API key was rejected. Verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return {
      status: 429,
      error: 'Gemini API rate limit reached. Please retry in a few moments.',
    };
  }
  return { status: 500, error: message };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT ?? 3000);

  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, model: GEMINI_MODEL });
  });

  app.post('/api/extract', async (req, res) => {
    try {
      const { sourceType, text, imageBase64, mimeType, localParseNote } =
        req.body ?? {};

      if (sourceType === 'image') {
        if (
          typeof imageBase64 !== 'string' ||
          !imageBase64.trim() ||
          typeof mimeType !== 'string' ||
          !['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(
            mimeType.toLowerCase()
          )
        ) {
          res.status(400).json({
            error: 'Valid PNG or JPG image data is required for image extraction.',
          });
          return;
        }
        const normalizedMime =
          mimeType.toLowerCase() === 'image/jpg' ? 'image/jpeg' : mimeType;
        const extracted = await extractFromImage(imageBase64, normalizedMime);
        const validation = validateExtractedInvoice(extracted);
        res.json({
          extracted,
          validation,
          model: GEMINI_MODEL,
          sourceType: 'image',
          localParseNote:
            typeof localParseNote === 'string' ? localParseNote : undefined,
        });
        return;
      }

      if (sourceType === 'text' || sourceType === 'pdf') {
        if (typeof text !== 'string' || !text.trim()) {
          res.status(400).json({
            error:
              sourceType === 'pdf'
                ? 'No selectable text was found in this PDF. Try uploading a PNG/JPG image scan instead.'
                : 'Please paste invoice text or load a sample preset before extracting.',
          });
          return;
        }
        const extracted = await extractFromText(text);
        const validation = validateExtractedInvoice(extracted);
        res.json({
          extracted,
          validation,
          model: GEMINI_MODEL,
          sourceType,
          localParseNote:
            typeof localParseNote === 'string' ? localParseNote : undefined,
        });
        return;
      }

      res.status(400).json({ error: 'Unsupported sourceType.' });
    } catch (err) {
      const { status, error } = formatApiError(err);
      res.status(status).json({ error });
    }
  });

  app.post('/api/benchmark/run-one', async (req, res) => {
    try {
      const { sampleId } = req.body ?? {};
      const sample = SAMPLE_INVOICES.find((s) => s.id === sampleId);
      if (!sample) {
        res.status(404).json({ error: `Unknown sampleId: ${sampleId}` });
        return;
      }

      const start = Date.now();
      const extracted = await extractFromText(sample.rawText);
      const validation = validateExtractedInvoice(extracted);
      const latencyMs = Date.now() - start;
      const { scores, fieldAccuracyPct } = scoreAgainstGroundTruth(
        sample,
        extracted,
        validation
      );

      res.json({
        sampleId: sample.id,
        title: sample.title,
        category: sample.category,
        hasIntentionalDefect: sample.hasIntentionalDefect,
        extracted,
        validation,
        scores,
        fieldAccuracyPct,
        latencyMs,
      });
    } catch (err) {
      const { status, error } = formatApiError(err);
      res.status(status).json({ error });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`LedgerLens server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
