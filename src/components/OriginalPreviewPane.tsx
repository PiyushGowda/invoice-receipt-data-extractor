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
    documentState.rawText,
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
    <section
      aria-label="Source document viewer"
      className="overflow-hidden rounded-[20px] border border-[#262626] bg-[#141414]"
    >
      {/* Compact Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a1a1a] px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-base font-medium tracking-[-0.5px] text-[#ffffff]">
            Document Preview
          </h2>
          <p className="mt-0.5 truncate text-xs text-[#999999]">
            {documentState.fileName || 'Source invoice text'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {hasVisualDocument && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setZoomPct((z) => Math.max(50, z - 25))}
                disabled={zoomPct <= 50}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#262626] bg-[#090909] text-[#ffffff] transition-colors hover:bg-[#1c1c1c] disabled:opacity-35"
                title="Zoom out"
                aria-label="Zoom out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[44px] text-center text-[11px] font-medium tabular-nums text-[#999999]">
                {zoomPct}%
              </span>
              <button
                type="button"
                onClick={() => setZoomPct((z) => Math.min(250, z + 25))}
                disabled={zoomPct >= 250}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#262626] bg-[#090909] text-[#ffffff] transition-colors hover:bg-[#1c1c1c] disabled:opacity-35"
                title="Zoom in"
                aria-label="Zoom in"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setRotationDeg((r) => (r + 90) % 360)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#262626] bg-[#090909] text-[#ffffff] transition-colors hover:bg-[#1c1c1c]"
                title="Rotate 90 degrees"
                aria-label="Rotate 90 degrees"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomPct(100);
                  setRotationDeg(0);
                }}
                disabled={zoomPct === 100 && rotationDeg === 0}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#262626] bg-[#090909] text-[#ffffff] transition-colors hover:bg-[#1c1c1c] disabled:opacity-35"
                title="Reset zoom and rotation"
                aria-label="Reset zoom and rotation"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {documentState.sourceType === 'pdf' &&
            (documentState.pdfPageDataUrls?.length ?? 0) > 0 && (
              <div className="flex items-center gap-1 rounded-full border border-[#262626] bg-[#090909] p-0.5">
                <button
                  type="button"
                  onClick={() => setPdfViewMode('pages')}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    pdfViewMode === 'pages'
                      ? 'bg-[#1c1c1c] text-[#ffffff]'
                      : 'text-[#999999] hover:text-[#ffffff]'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPdfViewMode('text')}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    pdfViewMode === 'text'
                      ? 'bg-[#1c1c1c] text-[#ffffff]'
                      : 'text-[#999999] hover:text-[#ffffff]'
                  }`}
                >
                  <Code2 className="h-3 w-3" />
                  Text
                </button>
              </div>
            )}
        </div>
      </div>

      {documentState.localParseNote && (
        <div className="flex items-center gap-2 border-b border-[#1a1a1a] bg-[#090909]/40 px-5 py-2.5 text-[11px] text-[#999999]">
          {documentState.sourceType === 'image' ? (
            <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#0099ff]" />
          ) : (
            <FileText className="h-3.5 w-3.5 shrink-0 text-[#0099ff]" />
          )}
          <span className="leading-relaxed">{documentState.localParseNote}</span>
        </div>
      )}

      <div className="p-4">
        {!hasContent ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[14px] border border-dashed border-[#262626] bg-[#090909] px-5 py-10 text-center">
            <FileText className="h-7 w-7 text-[#999999]" />
            <p className="mt-3 text-sm font-medium text-[#ffffff]">
              No document loaded
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#999999]">
              Upload a PDF, PNG, or JPG invoice or pick one of the 15 presets.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onTriggerUpload}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#ffffff] px-4 py-2 text-xs font-medium text-[#000000] transition-transform duration-150 hover:opacity-90 active:scale-[0.97]"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload File
              </button>
              <button
                type="button"
                onClick={onOpenSamples}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#262626] bg-[#141414] px-4 py-2 text-xs font-medium text-[#ffffff] transition-colors hover:bg-[#1c1c1c]"
              >
                Browse 15 Presets
              </button>
            </div>
          </div>
        ) : documentState.sourceType === 'image' &&
          documentState.imageDataUrl ? (
          <div className="flex max-h-[680px] min-h-[460px] items-start justify-center overflow-auto rounded-[14px] border border-[#1a1a1a] bg-[#090909] p-4">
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
          <div className="space-y-3">
            {totalRenderedPages > 1 && (
              <div className="flex items-center justify-between rounded-full border border-[#262626] bg-[#090909] px-3 py-1 text-xs text-[#999999]">
                <button
                  type="button"
                  onClick={() => setActivePdfPage((p) => Math.max(0, p - 1))}
                  disabled={safePageIndex === 0}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium text-[#ffffff] transition-colors hover:bg-[#1c1c1c] disabled:opacity-35"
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
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium text-[#ffffff] transition-colors hover:bg-[#1c1c1c] disabled:opacity-35"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="flex max-h-[680px] min-h-[460px] items-start justify-center overflow-auto rounded-[14px] border border-[#1a1a1a] bg-[#090909] p-4">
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
          <div className="max-h-[680px] min-h-[460px] overflow-auto rounded-[14px] border border-[#1a1a1a] bg-[#090909] p-4">
            <pre className="font-mono text-xs leading-6 whitespace-pre-wrap break-words text-[#ffffff]">
              {documentState.rawText}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
};
