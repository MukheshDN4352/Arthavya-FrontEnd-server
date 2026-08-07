import React, { useEffect, useId, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { DURATION } from "../styles/motion";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const Modal = ({ children, isOpen, onClose, title }) => {
  const panelRef = useRef(null);
  const bodyRef = useRef(null);
  const previouslyFocused = useRef(null);
  const titleId = useId();
  const reduceMotion = useReducedMotion();

  // Callers often pass a `useCallback`-wrapped onClose that depends on
  // form-dirty state (e.g. to confirm before discarding changes) — its
  // identity can change mid-session (the instant a field becomes dirty).
  // Keeping it in a ref (instead of the effect's dependency array below)
  // means the keydown handler always calls the latest onClose, without the
  // whole focus-trap effect re-running and re-stealing focus every time
  // that identity changes.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Focus management: move focus into the dialog on open, trap Tab/Shift+Tab
  // inside it, restore focus to whatever triggered it on close, and close on
  // Escape — none of this existed before (only the visible X button worked).
  useEffect(() => {
    if (!isOpen) return undefined;

    previouslyFocused.current = document.activeElement;
    const panel = panelRef.current;
    const focusables = () => panel?.querySelectorAll(FOCUSABLE_SELECTOR) ?? [];
    // Prefer the first focusable field inside the body over the header's
    // close button — landing on "X" first forces every keyboard/screen
    // reader user to tab past it before reaching anything useful.
    const bodyFocusables = () => bodyRef.current?.querySelectorAll(FOCUSABLE_SELECTOR) ?? [];
    (bodyFocusables()[0] || focusables()[0] || panel)?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;

      const items = Array.from(focusables());
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused.current?.focus?.();
    };
    // onClose intentionally excluded — see onCloseRef above.
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DURATION.shell }}
          className="
            fixed inset-0 z-(--z-modal-backdrop)
            flex items-center justify-center
            bg-black/40 backdrop-blur-glass-sm
            p-4 sm:p-6
          "
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={reduceMotion ? { opacity: 0 } : { scale: 0.96, opacity: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { scale: 1, opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { scale: 0.96, opacity: 0 }}
            transition={{ duration: DURATION.shell }}
            onClick={(e) => e.stopPropagation()}
            className="
              relative z-(--z-modal)
              w-full max-w-2xl max-h-[90vh]
              flex flex-col
              rounded-lg
              backdrop-blur-glass-lg
              bg-glass-surface
              border border-glass-border
              shadow-4
              overflow-hidden
              focus:outline-none
            "
          >
            {/* Header */}
            <div className="shrink-0 flex items-center justify-between px-6 py-5 border-b border-border-hairline">
              <h3 id={titleId} className="text-lg font-semibold text-text-primary tracking-tight">
                {title}
              </h3>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="
                  p-2 rounded-md
                  bg-glass-surface-strong
                  border border-border-hairline
                  text-text-secondary
                  hover:text-text-primary
                  transition-colors duration-150
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring
                "
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div ref={bodyRef} className="px-6 py-6 text-text-secondary overflow-y-auto">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
