import React, { useEffect, useMemo, useState } from "react";
import { PDFViewer, PDFDownloadLink, pdf } from "@react-pdf/renderer";
import { LuDownload, LuPrinter, LuX } from "react-icons/lu";

// A full-screen overlay (same pattern as AttachmentGallery — a generic
// Modal can't host a react-pdf <PDFViewer>, which needs real viewport
// height to be usable). Scroll/zoom/print come from the browser's own
// native PDF viewer embedded inside PDFViewer; Download and Print are the
// app's own controls on top of it. The dark scrim is deliberately NOT tied
// to the app's light/dark theme — same reasoning as AttachmentGallery: a
// darkened surround around a document/media viewer is the convention
// regardless of host app theme (the PDF page itself is always white, like
// paper), not a design-system inconsistency.
const ReportPreview = ({ title, renderDocument, fileName, onClose }) => {
  const [isPrinting, setIsPrinting] = useState(false);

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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-(--z-modal) flex flex-col bg-slate-950/97 backdrop-blur-xl"
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-b border-white/[0.08] bg-white/[0.03] flex-wrap">
        <div className="min-w-0">
          <p className="text-xs text-slate-400 uppercase tracking-wide">Report Preview</p>
          <h3 className="text-base sm:text-lg font-semibold text-white truncate">{title}</h3>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={handlePrint}
            disabled={isPrinting}
            className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-md bg-white/[0.06]
              border border-white/[0.12] text-slate-200 text-sm font-medium hover:bg-white/[0.1]
              transition disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <LuPrinter size={15} aria-hidden="true" /> <span className="hidden sm:inline">Print</span>
          </button>

          <PDFDownloadLink document={document} fileName={fileName}>
            {({ loading }) => (
              <span
                className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-md bg-blue-500
                  text-white text-sm font-medium hover:bg-blue-600
                  transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <LuDownload size={15} aria-hidden="true" /> {loading ? "Preparing..." : "Download PDF"}
              </span>
            )}
          </PDFDownloadLink>

          <button
            onClick={onClose}
            aria-label="Close preview"
            className="p-2.5 rounded-md bg-white/[0.06] border border-white/[0.1] text-slate-300 hover:bg-white/[0.1] transition
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <LuX size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* PDF viewer — scroll/zoom/print come from the browser's native chrome */}
      <div className="flex-1 min-h-0">
        <PDFViewer width="100%" height="100%" style={{ border: "none" }}>
          {document}
        </PDFViewer>
      </div>
    </div>
  );
};

export default ReportPreview;
