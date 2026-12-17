"use client";

import { useEffect, useRef, useState, type TouchEvent } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const SWIPE_THRESHOLD_PX = 50;

type Props = {
  url: string;
};

export function PresentationViewer({ url }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [error, setError] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      setContainerWidth(entries[0].contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function goToPage(page: number) {
    setPageNumber(Math.min(Math.max(page, 1), numPages || 1));
  }

  function handleTouchStart(e: TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: TouchEvent) {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    if (delta < 0) goToPage(pageNumber + 1);
    else goToPage(pageNumber - 1);
  }

  if (error) {
    return (
      <div className="mt-8 flex flex-col items-center gap-4 rounded-[28px] bg-muted p-10 text-center">
        <p className="text-[15px] text-muted-foreground">Не вдалося показати презентацію.</p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-[14px] font-medium text-background transition-opacity hover:opacity-85"
        >
          <ExternalLink className="h-4 w-4" />
          Відкрити в новій вкладці
        </a>
      </div>
    );
  }

  return (
    <div className="mt-8 overflow-hidden rounded-[24px] bg-muted p-2 sm:rounded-[32px]">
      <div
        ref={containerRef}
        className="flex touch-pan-y justify-center overflow-hidden rounded-[18px] bg-ink sm:rounded-[26px]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <Document
          file={url}
          onLoadSuccess={({ numPages }) => setNumPages(numPages)}
          onLoadError={() => setError(true)}
          loading={
            <div className="flex aspect-video w-full items-center justify-center text-[14px] text-white/60">
              Завантаження презентації…
            </div>
          }
        >
          {containerWidth > 0 && (
            <Page
              pageNumber={pageNumber}
              width={containerWidth}
              renderAnnotationLayer={false}
            />
          )}
        </Document>
      </div>

      <div className="flex items-center justify-between gap-3 px-1 pt-2">
        <button
          type="button"
          onClick={() => goToPage(pageNumber - 1)}
          disabled={pageNumber <= 1}
          aria-label="Попередній слайд"
          className="grid size-11 place-items-center rounded-full bg-background text-foreground transition-[background-color,opacity] hover:bg-foreground hover:text-background disabled:opacity-30 disabled:hover:bg-background disabled:hover:text-foreground"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <span className="text-[14px] font-medium text-muted-foreground tabular-nums">
          {numPages ? `${pageNumber} / ${numPages}` : "…"}
        </span>

        <button
          type="button"
          onClick={() => goToPage(pageNumber + 1)}
          disabled={pageNumber >= numPages}
          aria-label="Наступний слайд"
          className="grid size-11 place-items-center rounded-full bg-background text-foreground transition-[background-color,opacity] hover:bg-foreground hover:text-background disabled:opacity-30 disabled:hover:bg-background disabled:hover:text-foreground"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
