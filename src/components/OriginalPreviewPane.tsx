import React, { useEffect, useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Eye,
  Code2,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Upload,
} from 'lucide-react';

export interface DocumentPreviewState {
  sourceType: 'text' | 'pdf' | 'image';
  fileName?: string;
  rawText: string;
  imageDataUrl?: string;
  pdfPageDataUrls?: string[];
  pdfPageCount?: number;
  localParseNote?: string;
}

interface OriginalPreviewPaneProps {
  documentState: DocumentPreviewState;
  onTriggerUpload: () => void;
  onOpenSamples: () => void;
}

export const OriginalPreviewPane: React.FC<OriginalPreviewPaneProps> = ({
  documentState,
  onTriggerUpload,
  onOpenSamples,
}) => {
  const [pdfViewMode, setPdfViewMode] = useState<'pages' | 'text'>('pages');
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [rotationDeg, setRotationDeg] = useState<number>(0);
  const [activePdfPage, setActivePdfPage] = useState<number>(0);

  useEffect(() => {
    setZoomPct(100);
    setRotationDeg(0);
    setActivePdfPage(0);
    setPdfViewMode('pages');
  }, [
    documentState.fileName,
    documentState.imageDataUrl,
    documentState.pdfPageDataUrls,
  ]);

  const hasVisualDocument =
    (documentState.sourceType === 'image' &&
      Boolean(documentState.imageDataUrl)) ||
    (documentState.sourceType === 'pdf' &&
      pdfViewMode === 'pages' &&
      (documentState.pdfPageDataUrls?.length ?? 0) > 0);

  const hasContent =
    documentState.sourceType === 'image'
      ? Boolean(documentState.imageDataUrl)
      : documentState.sourceType === 'pdf'
        ? Boolean(
            documentState.pdfPageDataUrls?.length ||
              documentState.rawText.trim()
          )
        : Boolean(documentState.rawText.trim());

  const totalRenderedPages = documentState.pdfPageDataUrls?.length ?? 0;
  const safePageIndex = Math.min(
    activePdfPage,
    Math.max(0, totalRenderedPages - 1)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-1.5px] text-[#ffffff]">
            Original Receipt
          </h1>
          <p className="mt-1.5 text-sm text-[#999999]">
            {documentState.fileName
              ? documentState.fileName
              : 'Full-width high-contrast document inspector'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {hasVisualDocument && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomPct((z) => Math.max(50, z - 25))}
                disabled={zoomPct <= 50}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#262626] bg-[#141414] text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97] disabled:opacity-35"
                title="Zoom out"
                aria-label="Zoom out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[56px] text-center text-xs font-medium tabular-nums text-[#999999]">
                {zoomPct}%
              </span>
              <button
                type="button"
                onClick={() => setZoomPct((z) => Math.min(250, z + 25))}
                disabled={zoomPct >= 250}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#262626] bg-[#141414] text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97] disabled:opacity-35"
                title="Zoom in"
                aria-label="Zoom in"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setRotationDeg((r) => (r + 90) % 360)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#262626] bg-[#141414] text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97]"
                title="Rotate 90 degrees"
                aria-label="Rotate 90 degrees"
              >
                <RotateCw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomPct(100);
                  setRotationDeg(0);
                }}
                disabled={zoomPct === 100 && rotationDeg === 0}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#262626] bg-[#141414] text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97] disabled:opacity-35"
                title="Reset zoom and rotation"
                aria-label="Reset zoom and rotation"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          )}

          {documentState.sourceType === 'pdf' &&
            (documentState.pdfPageDataUrls?.length ?? 0) > 0 && (
              <div className="flex items-center gap-1 rounded-full border border-[#262626] bg-[#141414] p-1">
                <button
                  type="button"
                  onClick={() => setPdfViewMode('pages')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    pdfViewMode === 'pages'
                      ? 'bg-[#1c1c1c] text-[#ffffff]'
                      : 'text-[#999999] hover:text-[#ffffff]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Rendered PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPdfViewMode('text')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    pdfViewMode === 'text'
                      ? 'bg-[#1c1c1c] text-[#ffffff]'
                      : 'text-[#999999] hover:text-[#ffffff]'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  Local Text
                </button>
              </div>
            )}
        </div>
      </div>

      <section className="overflow-hidden rounded-[20px] border border-[#262626] bg-[#141414]">
        {documentState.localParseNote && (
          <div className="flex items-center gap-2 border-b border-[#1a1a1a] px-6 py-3 text-xs text-[#999999]">
            {documentState.sourceType === 'image' ? (
              <ImageIcon className="h-3.5 w-3.5 text-[#0099ff]" />
            ) : (
              <FileText className="h-3.5 w-3.5 text-[#0099ff]" />
            )}
            <span>{documentState.localParseNote}</span>
          </div>
        )}

        <div className="p-6">
          {!hasContent ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[20px] border border-dashed border-[#262626] bg-[#090909] px-6 py-12 text-center">
              <FileText className="h-8 w-8 text-[#999999]" />
              <h2 className="mt-4 text-lg font-medium tracking-[-0.8px] text-[#ffffff]">
                No receipt loaded
              </h2>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#999999]">
                Upload a PDF, PNG, or JPG receipt or load one of the 15 presets
                to inspect the source document here.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onTriggerUpload}
                  className="inline-flex items-center gap-2 rounded-full bg-[#ffffff] px-[18px] py-[10px] text-xs font-medium text-[#000000] transition-transform duration-150 hover:opacity-90 active:scale-[0.97]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload New
                </button>
                <button
                  type="button"
                  onClick={onOpenSamples}
                  className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#141414] px-[18px] py-[10px] text-xs font-medium text-[#ffffff] transition-all duration-150 hover:bg-[#1c1c1c] active:scale-[0.97]"
                >
                  Browse 15 Presets
                </button>
              </div>
            </div>
          ) : documentState.sourceType === 'image' &&
            documentState.imageDataUrl ? (
            <div className="flex min-h-[520px] items-start justify-center overflow-auto rounded-[20px] border border-[#1a1a1a] bg-[#090909] p-6">
              <img
                src={documentState.imageDataUrl}
                alt={documentState.fileName || 'Uploaded invoice document'}
                referrerPolicy="no-referrer"
                style={{
                  width: `${zoomPct}%`,
                  maxWidth: zoomPct === 100 ? '100%' : 'none',
                  transform: `rotate(${rotationDeg}deg)`,
                }}
                className="rounded-[10px] border border-[#262626] bg-white object-contain transition-transform duration-150"
              />
            </div>
          ) : documentState.sourceType === 'pdf' &&
            pdfViewMode === 'pages' &&
            documentState.pdfPageDataUrls &&
            documentState.pdfPageDataUrls.length > 0 ? (
            <div className="space-y-4">
              {totalRenderedPages > 1 && (
                <div className="flex items-center justify-between rounded-full border border-[#262626] bg-[#090909] px-3 py-1.5 text-xs text-[#999999]">
                  <button
                    type="button"
                    onClick={() => setActivePdfPage((p) => Math.max(0, p - 1))}
                    disabled={safePageIndex === 0}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 font-medium text-[#ffffff] transition-colors hover:bg-[#1c1c1c] disabled:opacity-35"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <span className="tabular-nums text-[#ffffff]">
                    Page {safePageIndex + 1} /{' '}
                    {documentState.pdfPageCount ?? totalRenderedPages}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePdfPage((p) =>
                        Math.min(totalRenderedPages - 1, p + 1)
                      )
                    }
                    disabled={safePageIndex >= totalRenderedPages - 1}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 font-medium text-[#ffffff] transition-colors hover:bg-[#1c1c1c] disabled:opacity-35"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="flex min-h-[520px] items-start justify-center overflow-auto rounded-[20px] border border-[#1a1a1a] bg-[#090909] p-6">
                <img
                  src={documentState.pdfPageDataUrls[safePageIndex]}
                  alt={`PDF page ${safePageIndex + 1}`}
                  referrerPolicy="no-referrer"
                  style={{
                    width: `${zoomPct}%`,
                    maxWidth: zoomPct === 100 ? '100%' : 'none',
                    transform: `rotate(${rotationDeg}deg)`,
                  }}
                  className="rounded-[10px] border border-[#262626] bg-white object-contain transition-transform duration-150"
                />
              </div>
            </div>
          ) : (
            <div className="min-h-[480px] rounded-[20px] border border-[#1a1a1a] bg-[#090909] p-6">
              <pre className="font-mono text-xs leading-6 whitespace-pre-wrap break-words text-[#ffffff]">
                {documentState.rawText}
              </pre>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
