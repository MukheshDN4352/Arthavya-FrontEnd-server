import React, { useEffect, useMemo, useState } from "react";
import { PDFViewer, PDFDownloadLink, pdf } from "@react-pdf/renderer";
import { LuDownload, LuPrinter, LuX, LuExternalLink, LuFileText } from "react-icons/lu";

// react-pdf's <PDFViewer> renders the document inside an <iframe> and
// depends on the browser having a native, embeddable PDF plugin — every
// desktop browser (Chrome/Firefox/Edge/Safari) has one, but no mobile
// browser (iOS Safari, Chrome/Firefox for Android) does, so the iframe
// just stays blank there and the preview looks like it never opened.
// That's a documented limitation of the library itself, not a layout bug,
// so mobile gets a themed "open/download" fallback instead of the iframe.
const isMobileViewport = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768);

// A full-screen overlay (same pattern as AttachmentGallery — a generic
// Modal can't host a react-pdf <PDFViewer>, which needs real viewport
// height to be usable). Scroll/zoom/print come from the browser's own
// native PDF viewer embedded inside PDFViewer; Download and Print are the
// app's own controls on top of it. Styled with the app's theme tokens (not
// a hardcoded dark palette) so it matches whichever theme — light or
// dark — the user is actually in.
const ReportPreview = ({ title, renderDocument, fileName, onClose }) => {
  const [isPrinting, setIsPrinting] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isMobile] = useState(isMobileViewport);

  const document = useMemo(() => renderDocument(), [renderDocument]);

  useEffect(() => {
    // `window`, not `document` — this component's own `document` const
    // above (the rendered PDF) shadows the global document/DOM node.
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      const blob = await pdf(document).toBlob();
      const url = URL.createObjectURL(blob);
      const printWindow = window.open(url, "_blank");
      if (printWindow) {
        printWindow.addEventListener("load", () => printWindow.print());
      }
    } finally {
      setIsPrinting(false);
    }
  };

  // Mobile's stand-in for the inline preview (see isMobileViewport above) —
  // opens the PDF in a new tab so the OS/browser's own PDF handling takes
  // over (view, share, save, print all live there instead of in our UI).
  const handleOpen = async () => {
    setIsOpening(true);
    try {
      const blob = await pdf(document).toBlob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
    } finally {
      setIsOpening(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-(--z-modal) flex flex-col bg-surface"
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-b border-border-hairline bg-surface-elevated flex-wrap">
        <div className="min-w-0">
          <p className="text-xs text-text-tertiary uppercase tracking-wide">Report Preview</p>
          <h3 className="text-base sm:text-lg font-semibold text-text-primary truncate">{title}</h3>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {!isMobile && (
            <button
              onClick={handlePrint}
              disabled={isPrinting}
              className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-md bg-surface-sunken
                border border-border-hairline text-text-primary text-sm font-medium hover:border-border-strong
                transition disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <LuPrinter size={15} aria-hidden="true" /> <span className="hidden sm:inline">Print</span>
            </button>
          )}

          <PDFDownloadLink document={document} fileName={fileName}>
            {({ loading }) => (
              <span
                className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-md bg-primary-subtle
                  border border-primary-subtle-border text-primary text-sm font-medium hover:border-primary
                  transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <LuDownload size={15} aria-hidden="true" /> {loading ? "Preparing..." : "Download PDF"}
              </span>
            )}
          </PDFDownloadLink>

          <button
            onClick={onClose}
            aria-label="Close preview"
            className="p-2.5 rounded-md bg-surface-sunken border border-border-hairline text-text-secondary hover:text-text-primary hover:border-border-strong transition
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <LuX size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Body — native iframe preview on desktop, open/download fallback on mobile */}
      <div className="flex-1 min-h-0">
        {isMobile ? (
          <div className="h-full flex flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="w-14 h-14 rounded-md flex items-center justify-center bg-primary-subtle border border-primary-subtle-border text-primary">
              <LuFileText size={26} aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary">Inline preview isn't supported on mobile browsers</p>
              <p className="text-sm text-text-secondary mt-1">Open or download the PDF below to view it.</p>
            </div>
            <button
              onClick={handleOpen}
              disabled={isOpening}
              className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary-subtle border border-primary-subtle-border
                text-primary text-sm font-medium hover:border-primary transition disabled:opacity-60
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <LuExternalLink size={15} aria-hidden="true" /> {isOpening ? "Opening..." : "Open PDF"}
            </button>
          </div>
        ) : (
          <PDFViewer width="100%" height="100%" style={{ border: "none" }}>
            {document}
          </PDFViewer>
        )}
      </div>
    </div>
  );
};

export default ReportPreview;
