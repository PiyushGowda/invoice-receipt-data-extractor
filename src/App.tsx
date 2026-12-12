import React, { useRef, useState } from 'react';
import {
  Upload,
  FileSpreadsheet,
  Sparkles,
  Loader2,
  Download,
  AlertTriangle,
} from 'lucide-react';
import { SAMPLE_INVOICES } from './shared/samples.ts';
import type {
  ExtractedInvoice,
  ExtractionResponse,
  SampleInvoice,
  ValidationResult,
} from './shared/types.ts';
import { validateExtractedInvoice } from './shared/validator.ts';
import { parsePdfLocally } from './utils/pdfParser.ts';
import { downloadInvoiceCsv } from './utils/csvExport.ts';
import {
  OriginalPreviewPane,
  type DocumentPreviewState,
} from './components/OriginalPreviewPane.tsx';
import { ExtractedFieldsPane } from './components/ExtractedFieldsPane.tsx';
import { SampleDrawer } from './components/SampleDrawer.tsx';
import { AccuracyBenchmarkTab } from './components/AccuracyBenchmarkTab.tsx';

type ActiveTab = 'dashboard' | 'benchmark';

const INITIAL_DOC_STATE: DocumentPreviewState = {
  sourceType: 'text',
  rawText: '',
};

function readFileAsBase64(file: File): Promise<{
  dataUrl: string;
  base64: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      const commaIdx = result.indexOf(',');
      const base64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
      resolve({ dataUrl: result, base64 });
    };
    reader.onerror = () => reject(new Error('Failed to read uploaded file.'));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);

  const [documentState, setDocumentState] =
    useState<DocumentPreviewState>(INITIAL_DOC_STATE);

  const [extracted, setExtracted] = useState<ExtractedInvoice | null>(null);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [modelName, setModelName] = useState<string | undefined>(undefined);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showHeaderExportWarning, setShowHeaderExportWarning] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const runExtraction = async (payload: {
    sourceType: 'text' | 'pdf' | 'image';
    text?: string;
    imageBase64?: string;
    mimeType?: string;
    localParseNote?: string;
  }) => {
    setActiveTab('dashboard');
    setIsExtracting(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Extraction request failed.');
      }

      const result = data as ExtractionResponse;
      setExtracted(result.extracted);
      setValidation(result.validation);
      setModelName(result.model);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unexpected extraction error.'
      );
      setExtracted(null);
      setValidation(null);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleExtractText = async () => {
    if (!documentState.rawText.trim()) return;
    await runExtraction({
      sourceType: documentState.sourceType,
      text: documentState.rawText,
      localParseNote: documentState.localParseNote,
    });
  };

  const handleFileUpload = async (file: File) => {
    setErrorMessage(null);
    setActiveSampleId(null);
    setExtracted(null);
    setValidation(null);

    const lowerName = file.name.toLowerCase();
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
    const isImage =
      file.type === 'image/png' ||
      file.type === 'image/jpeg' ||
      file.type === 'image/jpg' ||
      lowerName.endsWith('.png') ||
      lowerName.endsWith('.jpg') ||
      lowerName.endsWith('.jpeg');

    if (!isPdf && !isImage) {
      setErrorMessage(
        'Unsupported file format. Upload a PDF, PNG, or JPG invoice.'
      );
      setActiveTab('dashboard');
      return;
    }

    setIsParsingFile(true);
    try {
      if (isPdf) {
        const parsed = await parsePdfLocally(file);
        const charCount = parsed.text.length;
        const hasSelectableText = charCount > 10;

        if (!hasSelectableText && parsed.previewDataUrls.length > 0) {
          const firstPageUrl = parsed.previewDataUrls[0];
          const base64 = firstPageUrl.slice(firstPageUrl.indexOf(',') + 1);
          const note = `Parsed ${parsed.pageCount} page(s) locally — scanned PDF detected, prepared page raster for Gemini multimodal extraction.`;
          setDocumentState({
            sourceType: 'pdf',
            fileName: file.name,
            rawText: '',
            pdfPageDataUrls: parsed.previewDataUrls,
            pdfPageCount: parsed.pageCount,
            localParseNote: note,
          });
          setIsParsingFile(false);
          await runExtraction({
            sourceType: 'image',
            imageBase64: base64,
            mimeType: 'image/png',
            localParseNote: note,
          });
          return;
        } else {
          const note = `Parsed ${parsed.pageCount} page(s) locally via pdfjs-dist (${charCount.toLocaleString()} characters extracted).`;
          setDocumentState({
            sourceType: 'pdf',
            fileName: file.name,
            rawText: parsed.text,
            pdfPageDataUrls: parsed.previewDataUrls,
            pdfPageCount: parsed.pageCount,
            localParseNote: note,
          });
          setIsParsingFile(false);
          await runExtraction({
            sourceType: 'pdf',
            text: parsed.text,
            localParseNote: note,
          });
          return;
        }
      } else {
        const { dataUrl, base64 } = await readFileAsBase64(file);
        const mimeType =
          file.type || (lowerName.endsWith('.png') ? 'image/png' : 'image/jpeg');
        const note = `Image loaded locally (${Math.round(file.size / 1024)} KB) — sent to Gemini inline multimodal extraction.`;
        setDocumentState({
          sourceType: 'image',
          fileName: file.name,
          rawText: '',
          imageDataUrl: dataUrl,
          localParseNote: note,
        });
        setIsParsingFile(false);
        await runExtraction({
          sourceType: 'image',
          imageBase64: base64,
          mimeType,
          localParseNote: note,
        });
        return;
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to parse document locally.'
      );
      setActiveTab('dashboard');
    } finally {
      setIsParsingFile(false);
    }
  };

  const handleSelectSample = async (
    sample: SampleInvoice,
    autoExtract: boolean
  ) => {
    setActiveSampleId(sample.id);
    setErrorMessage(null);
    setExtracted(null);
    setValidation(null);

    const nextDoc: DocumentPreviewState = {
      sourceType: 'text',
      fileName: `${sample.title} (${sample.category})`,
      rawText: sample.rawText,
      localParseNote: sample.hasIntentionalDefect
        ? `Sample preset loaded (Validation test case: ${sample.defectSummary})`
        : `Sample preset loaded (${sample.layoutStyle})`,
    };
    setDocumentState(nextDoc);

    if (autoExtract) {
      await runExtraction({
        sourceType: 'text',
        text: sample.rawText,
        localParseNote: nextDoc.localParseNote,
      });
    } else {
      setActiveTab('dashboard');
    }
  };

  const handleInlineUpdate = (updated: ExtractedInvoice) => {
    setExtracted(updated);
    setValidation(validateExtractedInvoice(updated));
  };

  const handleResetUpload = () => {
    setDocumentState(INITIAL_DOC_STATE);
    setActiveSampleId(null);
    setExtracted(null);
    setValidation(null);
    setErrorMessage(null);
    setActiveTab('dashboard');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleHeaderExport = () => {
    if (!extracted || !validation) return;
    if (validation.status === 'NEEDS_REVIEW') {
      setShowHeaderExportWarning(true);
      return;
    }
    downloadInvoiceCsv(extracted, validation);
  };

  const showSideBySide = Boolean(
    extracted ||
      isExtracting ||
      errorMessage ||
      documentState.imageDataUrl ||
      (documentState.pdfPageDataUrls?.length ?? 0) > 0
  );

  return (
    <div className="min-h-screen bg-[#090909] text-[#ffffff]">
      {/* Hidden Shared File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,image/png,image/jpeg"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFileUpload(file);
        }}
      />

      {/* Top Sticky Navigation Bar */}
      <header className="sticky top-0 z-30 h-14 border-b border-[#1a1a1a] bg-[#090909]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-6 px-6">
          {/* Left: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="text-base font-semibold tracking-[-0.6px] whitespace-nowrap text-[#ffffff] transition-opacity hover:opacity-85 shrink-0"
          >
            LedgerLens
          </button>

          {/* Center: Two-Tab View Switcher */}
          <nav
            className="flex items-center gap-1 rounded-full p-1"
            aria-label="Dashboard views"
          >
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-[#1c1c1c] text-[#ffffff]'
                  : 'bg-transparent text-[#999999] hover:text-[#ffffff]'
              }`}
            >
              Side-by-Side Dashboard
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('benchmark')}
              className={`rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'benchmark'
                  ? 'bg-[#1c1c1c] text-[#ffffff]'
                  : 'bg-transparent text-[#999999] hover:text-[#ffffff]'
              }`}
            >
              Run 15 Samples Benchmark
            </button>
          </nav>

          {/* Right: Upload New + Export CSV */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#262626] bg-[#141414] px-[18px] py-[8px] text-xs font-medium whitespace-nowrap text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97]"
            >
              <Upload className="h-3.5 w-3.5 text-[#999999]" />
              Upload New
            </button>
            <button
              type="button"
              disabled={!extracted || !validation}
              onClick={handleHeaderExport}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ffffff] px-[18px] py-[8px] text-xs font-medium whitespace-nowrap text-[#000000] transition-all duration-150 hover:opacity-90 active:scale-[0.97] disabled:cursor-not-allowed disabled:border disabled:border-[#262626] disabled:bg-[#141414] disabled:text-[#999999]/40"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1400px] px-6 py-10">
        {activeTab === 'dashboard' &&
          (!showSideBySide ? (
            <div className="space-y-8">
              {/* Poster-like Hero Header */}
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-4xl font-semibold tracking-[-2px] text-[#ffffff] sm:text-5xl">
                    Invoice Extraction
                  </h1>
                  <p className="mt-2.5 text-sm text-[#999999]">
                    Upload a receipt or tax invoice in PDF, PNG, or JPG format
                    for side-by-side INR &amp; GST extraction.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#141414] px-[18px] py-[10px] text-xs font-medium whitespace-nowrap text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97]"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-[#999999]" />
                  Load Sample Invoices (15 Presets)
                </button>
              </div>

              {/* Full-Width Drag-and-Drop Upload Card */}
              <section className="rounded-[20px] border border-[#262626] bg-[#141414] p-7">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) void handleFileUpload(file);
                  }}
                  className={`flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-[20px] border border-dashed px-6 py-10 text-center transition-all duration-150 ${
                    isDragging
                      ? 'border-[#0099ff] bg-[#1c1c1c] shadow-[0_0_0_1px_rgba(0,153,255,0.35)]'
                      : 'border-[#262626] bg-[#090909] hover:border-[#0099ff]/60 hover:bg-[#141414]'
                  }`}
                >
                  {isParsingFile ? (
                    <>
                      <Loader2 className="h-7 w-7 animate-spin text-[#0099ff]" />
                      <p className="mt-3 text-sm font-medium text-[#ffffff]">
                        Parsing document locally...
                      </p>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#262626] bg-[#141414] text-[#ffffff]">
                        <Upload className="h-5 w-5" />
                      </span>
                      <p className="mt-4 text-sm font-medium text-[#ffffff]">
                        Drop an invoice or receipt here, or click to upload
                      </p>
                      <p className="mt-1 text-xs text-[#999999]">
                        Supports PDF (local text extraction), PNG, and JPG · INR
                        (₹) &amp; CGST/SGST/IGST supported
                      </p>
                    </>
                  )}
                </div>

                {/* Raw Text Paste Area */}
                <div className="mt-6">
                  <label className="block text-xs font-medium text-[#999999]">
                    Or paste raw invoice / receipt text
                  </label>
                  <textarea
                    value={documentState.rawText}
                    onChange={(e) => {
                      setActiveSampleId(null);
                      setDocumentState({
                        sourceType: 'text',
                        rawText: e.target.value,
                      });
                    }}
                    rows={6}
                    placeholder="Paste raw invoice text here..."
                    className="framer-focus mt-2 w-full resize-y rounded-[10px] border border-[#262626] bg-[#090909] px-4 py-3 font-mono text-xs leading-relaxed text-[#ffffff] placeholder:text-[#999999]/60"
                  />
                </div>

                {/* Primary CTA + Local Parse Status Note */}
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    disabled={
                      isExtracting ||
                      isParsingFile ||
                      !documentState.rawText.trim()
                    }
                    onClick={() => void handleExtractText()}
                    className="inline-flex items-center gap-2 rounded-full bg-[#ffffff] px-[18px] py-[10px] text-xs font-medium whitespace-nowrap text-[#000000] transition-all duration-150 hover:opacity-90 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-[#1c1c1c] disabled:text-[#999999]/40"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Extract Data
                  </button>
                  <p className="text-xs text-[#999999]">
                    Document is parsed locally first, then structured via Gemini
                    schema.
                  </p>
                </div>
              </section>
            </div>
          ) : (
            <ExtractedFieldsPane
              invoice={extracted}
              validation={validation}
              isExtracting={isExtracting}
              errorMessage={errorMessage}
              modelName={modelName}
              fileName={documentState.fileName}
              documentViewer={
                <OriginalPreviewPane
                  documentState={documentState}
                  onTriggerUpload={() => fileInputRef.current?.click()}
                  onOpenSamples={() => setIsDrawerOpen(true)}
                />
              }
              onUpdateInvoice={handleInlineUpdate}
              onOpenSamples={() => setIsDrawerOpen(true)}
              onResetUpload={handleResetUpload}
            />
          ))}

        {activeTab === 'benchmark' && (
          <AccuracyBenchmarkTab samples={SAMPLE_INVOICES} />
        )}
      </main>

      <SampleDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        samples={SAMPLE_INVOICES}
        activeSampleId={activeSampleId}
        onSelectSample={(sample, autoExtract) =>
          void handleSelectSample(sample, autoExtract)
        }
      />

      {/* Export Discrepancy Guard Modal */}
      {showHeaderExportWarning && extracted && validation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Export validation warning"
        >
          <div className="w-full max-w-md rounded-[20px] border border-[#262626] bg-[#141414] p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#f59e0b]" />
              <div>
                <h3 className="text-base font-semibold tracking-[-0.4px] text-[#ffffff]">
                  Unreviewed Validation Discrepancy
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#999999]">
                  This invoice currently has failed or warning validation
                  checks. Review and edit fields before exporting, or proceed
                  with CSV export as is.
                </p>
                <ul className="mt-3 space-y-1 rounded-[10px] border border-[#262626] bg-[#090909] p-3 text-xs text-[#ffffff]">
                  {validation.issues.map((issue, idx) => (
                    <li key={idx}>{issue.message}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowHeaderExportWarning(false);
                  setActiveTab('dashboard');
                }}
                className="rounded-full border border-[#262626] bg-[#141414] px-[18px] py-[10px] text-xs font-medium text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97]"
              >
                Review Fields
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowHeaderExportWarning(false);
                  downloadInvoiceCsv(extracted, validation);
                }}
                className="rounded-full bg-[#ffffff] px-[18px] py-[10px] text-xs font-medium text-[#000000] transition-all duration-150 hover:opacity-90 active:scale-[0.97]"
              >
                Export CSV Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
