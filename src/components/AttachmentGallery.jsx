import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  LuX,
  LuChevronLeft,
  LuChevronRight,
  LuZoomIn,
  LuZoomOut,
} from "react-icons/lu";
import { DURATION } from "../styles/motion";

// Fullscreen viewer for an Expense/Income's attachment images. The parent
// only mounts this (with a `key` derived from the image set) while a gallery
// is open, so index/zoom start fresh every time — no reset effect needed —
// and only the image the user is currently looking at is ever loaded.
const AttachmentGallery = ({ images, onClose }) => {
  const isOpen = Array.isArray(images) && images.length > 0;
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        setZoomed(false);
        setIndex((i) => (i + 1) % images.length);
      }
      if (e.key === "ArrowLeft") {
        setZoomed(false);
        setIndex((i) => (i - 1 + images.length) % images.length);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, images, onClose]);

  if (!isOpen) return null;

  const goNext = () => {
    setZoomed(false);
    setIndex((i) => (i + 1) % images.length);
  };

  const goPrev = () => {
    setZoomed(false);
    setIndex((i) => (i - 1 + images.length) % images.length);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: DURATION.shell }}
        role="dialog"
        aria-modal="true"
        aria-label="Attachment viewer"
        className="fixed inset-0 z-(--z-modal) bg-black/90 backdrop-blur-glass-md flex items-center justify-center"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close attachment viewer"
          className="absolute top-4 right-4 p-3 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 transition
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring z-10"
        >
          <LuX size={20} aria-hidden="true" />
        </button>

        {/* Counter */}
        <div className="absolute top-4 left-4 text-sm text-white/70 bg-white/10 border border-white/20 rounded-full px-3 py-1.5">
          {index + 1} / {images.length}
        </div>

        {/* Zoom Toggle */}
        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? "Zoom out" : "Zoom in"}
          className="absolute bottom-4 right-4 p-3 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 transition
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring z-10"
        >
          {zoomed ? <LuZoomOut size={20} aria-hidden="true" /> : <LuZoomIn size={20} aria-hidden="true" />}
        </button>

        {/* Prev / Next */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous attachment"
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 transition
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring z-10"
            >
              <LuChevronLeft size={22} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next attachment"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 transition
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring z-10"
            >
              <LuChevronRight size={22} aria-hidden="true" />
            </button>
          </>
        )}

        {/* Image */}
        <div className="max-w-[92vw] max-h-[85vh] overflow-auto flex items-center justify-center">
          <motion.img
            key={images[index]?.url}
            src={images[index]?.url}
            alt={`attachment ${index + 1}`}
            loading="lazy"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: DURATION.card }}
            onClick={() => setZoomed((z) => !z)}
            className={`
              rounded-lg shadow-2xl
              max-w-full max-h-[85vh] object-contain
              transition-transform duration-300
              ${zoomed ? "scale-150 cursor-zoom-out" : "scale-100 cursor-zoom-in"}
            `}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AttachmentGallery;
