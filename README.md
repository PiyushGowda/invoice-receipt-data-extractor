# LedgerLens — Invoice & Receipt Data Extraction

Full-stack TypeScript web application for extracting structured accounting data from invoices and receipts (PDF, PNG, JPG, or raw text) using **Gemini 3.5 Flash Lite** (`gemini-3.5-flash-lite`) via `@google/genai` with strict JSON **Structured Outputs**, Indian Rupee (`INR` / `₹`) & GST (CGST + SGST + IGST) normalization, deterministic rule-based validation, side-by-side interactive review with inline editing, UTF-8 BOM CSV export, and a 15-document ground-truth accuracy benchmark.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│ React + TypeScript Frontend (Vite + Tailwind CSS v4)                 │
│                                                                      │
│  1. Ingestion Bar                                                    │
│     • PDF upload -> local parsing via pdfjs-dist (text + page PNGs)  │
│     • PNG / JPG upload -> client-side base64 preview + payload       │
│     • Raw text paste or 15 Sample Invoice Presets drawer             │
│                                                                      │
│  2. Side-by-Side Review Split-Screen                                 │
│     • Left Pane: Interactive Document Viewer (zoom, rotate, paging)  │
│     • Right Pane: Extracted Fields + Currency (INR/₹) + Live Rule    │
│       Checks + Inline Editing + UTF-8 BOM CSV Export                 │
│                                                                      │
│  3. Accuracy Evaluation Tab                                          │
│     • Executes live extraction against 15 ground-truth presets       │
│     • Reports field-level precision and validation catch rate        │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ POST /api/extract
                                │ POST /api/benchmark/run-one
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│ Node.js + Express Backend (server.ts)                                │
│                                                                      │
│  • Reads process.env.GEMINI_API_KEY strictly on server               │
│  • Calls gemini-3.5-flash-lite with responseMimeType:                │
│    "application/json" and strict responseSchema                      │
│  • Enforces INR currency default and sums CGST + SGST + IGST -> tax  │
│  • Runs deterministic validation layer (src/shared/validator.ts):    │
│      1. Sum Check: |sum(line_items.amount) + tax - total| <= 0.02    │
│      2. Date Format Check: strict YYYY-MM-DD + calendar validity     │
│      3. Missing Fields Check: vendor, invoice_number, date, total,   │
│         and non-empty line_items                                     │
│  • Assigns final status: "VALID" or "NEEDS_REVIEW"                   │
└──────────────────────────────────────────────────────────────────────┘
```

### Fixed JSON Extraction Schema

Every document is structured into the following schema:

- `vendor` (`string`)
- `invoice_number` (`string`)
- `date` (`string`, normalized to `YYYY-MM-DD`)
- `currency` (`string`, defaults to `"INR"` when `₹`, `Rs.`, or omitted on Indian invoices)
- `line_items` (`Array<{ description: string, quantity: number, unit_price: number, amount: number }>`)
- `subtotal` (`number`)
- `tax` (`number`, sums CGST + SGST + IGST when itemized separately)
- `total` (`number`)
- `extraction_confidence` (`"HIGH" | "MEDIUM" | "LOW"`)

---

## Setup & Running Locally

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and set your Gemini API key:

   ```bash
   cp .env.example .env
   ```

   Required variable:

   - `GEMINI_API_KEY`: Server-side API key for `@google/genai` (never exposed to the browser).

3. **Start the development server**

   ```bash
   npm run dev
   ```

   The Express + Vite server listens on `http://localhost:3000`.

4. **Production build & start**

   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

---

## Sample Dataset & Accuracy Benchmark Metrics

The built-in **Load Sample Invoices (15 Presets)** suite covers 13 realistic document layouts formatted in Indian Rupees (`₹` / `Rs.`) with GST breakdowns, plus 3 deliberate validation defect cases. All 15 sample documents are also exported as standalone `.txt` files under [`samples/`](./samples) (`01_valid_gst.txt` through `15_edge_case.txt`) for direct browsing or file upload testing:

- **12 Clean Documents** (`01_valid_gst.txt` – `12_valid_hardware_omitted_symbol.txt`): Retail receipt, SaaS subscription (IGST 18%), B2B consulting retainer (CGST + SGST), restaurant check, municipal utility bill, intermodal freight invoice, medical supply procurement, coffee wholesale order, freelance studio invoice, hotel folio, enterprise telecom statement, and hardware counter ticket.
- **3 Defect Test Cases** (`13_defect_catering_sum_mismatch.txt` – `15_edge_case.txt`):
  1. *Saffron & Sage Catering*: Printed total (`₹26,400.00`) disagrees with items + GST (`₹25,200.00`).
  2. *Harborline Auto & Tyre Service*: Printed total (`₹2,950.00`) disagrees with items + GST (`₹2,832.00`).
  3. *RapidDrop Local Courier*: Unassigned invoice number and pending/missing calendar date.

### Running the Accuracy Evaluation

Open the **Accuracy Evaluation** tab and click **Run Benchmark (15 Invoices)** to execute live extraction across all 15 presets and inspect field-level accuracy across:

- **Vendor**
- **Invoice No.**
- **Date (`YYYY-MM-DD`)**
- **Line Items** (description, quantity, unit price, and extended amount)
- **Tax** (including combined CGST/SGST/IGST)
- **Total**
- **Overall Field Accuracy** & **Validation Rule Accuracy** (`VALID` vs `NEEDS_REVIEW`)
