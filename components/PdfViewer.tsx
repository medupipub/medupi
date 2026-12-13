'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import type { PdfLayout } from '@/types/Note';

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs`;

// Groups page numbers into "views" (what is on screen at once):
//   single:       [1] [2] [3] [4] ...
//   spreads:      [1,2] [3,4] [5,6] ...
//   coverSpreads: [1] [2,3] [4,5] ... (a leftover last page sits on its own)
function buildViews(numPages: number, layout: PdfLayout): number[][] {
  const views: number[][] = [];
  let p = 1;
  if (layout === 'single') {
    for (; p <= numPages; p++) views.push([p]);
    return views;
  }
  if (layout === 'coverSpreads' && numPages > 0) {
    views.push([1]);
    p = 2;
  }
  for (; p <= numPages; p += 2) {
    views.push(p + 1 <= numPages ? [p, p + 1] : [p]);
  }
  return views;
}

// A react-pdf Page that reports when it has finished drawing,
// and when it is removed from the screen again.
function TrackedPage({
  pageNumber,
  width,
  onRendered,
  onRemoved,
}: {
  pageNumber: number;
  width: number;
  onRendered: (page: number) => void;
  onRemoved: (page: number) => void;
}) {
  useEffect(() => () => onRemoved(pageNumber), [pageNumber, onRemoved]);
  return (
    <Page
      pageNumber={pageNumber}
      width={width} // Explicit width prevents cropping
      loading={null}
      onRenderSuccess={() => onRendered(pageNumber)}
      renderAnnotationLayer={true}
      renderTextLayer={true}
      className="block"
    />
  );
}

type PdfViewerProps = {
  url: string;
  title?: string;
  layout?: PdfLayout;
};

export default function PdfViewer({ url, layout = 'single' }: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pdfWidth, setPdfWidth] = useState<number>(450); // Default for mobile
  const [viewportWidth, setViewportWidth] = useState<number>(0);

  // targetPage: where the reader asked to go (changes the moment they click)
  // shownPage:  what is actually visible (only changes once the target has finished drawing)
  const [targetPage, setTargetPage] = useState(1);
  const [shownPage, setShownPage] = useState(1);
  const [renderedPages, setRenderedPages] = useState<Set<number>>(new Set());

  useEffect(() => {
    const handleResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setViewportWidth(vw);

      if (vw >= 1536) {
        // STEP 5: Large Desktop (Ultra-wide/High-res)
        setPdfWidth(Math.floor((vh * 0.70) * 0.707));
      } else if (vw >= 995) {
        // STEP 1: Standard Desktop (13" Laptops, etc.)
        setPdfWidth(Math.floor((vh * 0.60) * 0.707));
      } else if (vw >= 600) {
        // STEP 2: Large Mobile/Tablet
        setPdfWidth(450);
      } else if (vw >= 400) {
        // STEP 3: Standard Mobile
        setPdfWidth(350);
      } else {
        // STEP 4: Small Mobile
        setPdfWidth(290);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  function onDocumentLoadSuccess(pdf: { numPages: number }): void {
    setNumPages(pdf.numPages);
  }

  // Spreads only on desktop; phones and tablets always get single pages
  const activeLayout: PdfLayout = viewportWidth >= 995 ? layout : 'single';
  const isSpreadLayout = activeLayout !== 'single';

  // In spread layouts two pages sit side by side, so each page may need to shrink to fit
  const spreadSpace = Math.min(viewportWidth * 0.8, 1280) - 120;
  const pageWidth = isSpreadLayout
    ? Math.min(pdfWidth, Math.floor(spreadSpace / 2))
    : pdfWidth;

  const views = useMemo(
    () => buildViews(numPages ?? 0, activeLayout),
    [numPages, activeLayout]
  );
  const viewIndexOf = (page: number) =>
    Math.max(0, views.findIndex((view) => view.includes(page)));
  const targetIndex = viewIndexOf(targetPage);
  const shownIndex = viewIndexOf(shownPage);

  const markRendered = useCallback((page: number) => {
    setRenderedPages((prev) => (prev.has(page) ? prev : new Set(prev).add(page)));
  }, []);
  const markRemoved = useCallback((page: number) => {
    setRenderedPages((prev) => {
      if (!prev.has(page)) return prev;
      const next = new Set(prev);
      next.delete(page);
      return next;
    });
  }, []);

  // Swap the target in only once all of its pages have finished drawing
  // (this is what stops the blank flash between pages)
  useEffect(() => {
    const targetView = views[targetIndex];
    if (!targetView || targetIndex === shownIndex) return;
    if (targetView.every((p) => renderedPages.has(p))) {
      setShownPage(targetView[0]);
    }
  }, [views, targetIndex, shownIndex, renderedPages]);

  // Draw: what's on screen, where the reader is heading, and (once the current
  // view is ready) the views either side, so the next click is usually instant
  const shownIsReady = (views[shownIndex] ?? []).every((p) => renderedPages.has(p));
  const indexesToDraw = Array.from(
    new Set(
      shownIsReady
        ? [shownIndex, targetIndex, targetIndex - 1, targetIndex + 1]
        : [shownIndex, targetIndex]
    )
  )
    .filter((i) => i >= 0 && i < views.length)
    .sort((a, b) => a - b);

  const goToView = (index: number) => {
    const view = views[index];
    if (view) setTargetPage(view[0]);
  };

  const pageLabel = views[targetIndex]?.join('–') ?? '--';

  return (
    <div className="flex flex-col items-center min-[995px]:items-start">
      <Document
        file={url}
        onLoadSuccess={onDocumentLoadSuccess}
        loading={
          <div className="p-10 text-xs lowercase italic bg-white shadow-sm border border-black/5">
            loading...
          </div>
        }
      >
        {/* Every drawn view is stacked in the same spot; only the shown one is visible */}
        <div className="relative">
          {indexesToDraw.map((i) => {
            const isShown = i === shownIndex;
            return (
              <div
                key={i}
                aria-hidden={!isShown}
                className={`flex bg-white shadow-sm border border-black/5 overflow-hidden transition-opacity duration-300 ${
                  isShown
                    ? 'relative opacity-100'
                    : 'absolute top-0 left-1/2 -translate-x-1/2 opacity-0 pointer-events-none'
                }`}
              >
                {views[i].map((p) => (
                  <TrackedPage
                    key={p}
                    pageNumber={p}
                    width={pageWidth}
                    onRendered={markRendered}
                    onRemoved={markRemoved}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </Document>

      {/* Minimalist Controls */}
      <div className="mt-3 flex flex-col gap-1 text-sm font-normal lowercase w-full">
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => goToView(targetIndex - 1)}
              disabled={targetIndex <= 0}
              className="hover:opacity-50 disabled:opacity-10 transition-opacity text-xl leading-none"
            >
              ←
            </button>
            <span className="tabular-nums text-[12px] pt-1">{pageLabel} / {numPages || '--'}</span>
            <button
              type="button"
              onClick={() => goToView(targetIndex + 1)}
              disabled={!numPages || targetIndex >= views.length - 1}
              className="hover:opacity-50 disabled:opacity-10 transition-opacity text-xl leading-none"
            >
              →
            </button>
          </div>

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline italic text-[11px] opacity-70"
          >
            download pdf
          </a>
        </div>
      </div>
    </div>
  );
}