import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export interface ParsedPdfResult {
  text: string;
  pageCount: number;
  previewDataUrls: string[];
}

export async function parsePdfLocally(file: File): Promise<ParsedPdfResult> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];
  const previewDataUrls: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);

    // Extract text preserving approximate visual line breaks
    const textContent = await page.getTextContent();
    const lines: { y: number; items: { x: number; str: string }[] }[] = [];

    for (const rawItem of textContent.items) {
      if (!('str' in rawItem)) continue;
      const str = rawItem.str;
      if (!str) continue;
      const transform = rawItem.transform;
      const x = transform[4];
      const y = Math.round(transform[5]);

      let line = lines.find((l) => Math.abs(l.y - y) <= 4);
      if (!line) {
        line = { y, items: [] };
        lines.push(line);
      }
      line.items.push({ x, str });
    }

    lines.sort((a, b) => b.y - a.y);
    const formattedLines = lines.map((line) => {
      line.items.sort((a, b) => a.x - b.x);
      return line.items.map((item) => item.str).join(' ');
    });
    pageTexts.push(formattedLines.join('\n'));

    // Render first 4 pages as PNG previews for the side-by-side pane
    if (pageNum <= 4) {
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        await page.render({
          canvasContext: ctx,
          viewport,
          canvas,
        }).promise;
        previewDataUrls.push(canvas.toDataURL('image/png'));
      }
    }
  }

  return {
    text: pageTexts.join('\n\n--- Page Break ---\n\n').trim(),
    pageCount: pdf.numPages,
    previewDataUrls,
  };
}
