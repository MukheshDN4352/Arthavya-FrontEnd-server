import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { format, parse, isValid } from "date-fns";
import { Calendar } from "lucide-react";

// Reusable themed date input: a "dd-MM-yyyy" text field with a calendar icon
// that opens a glass-styled react-day-picker popup — the same visual pattern
// already used on the Expense/Income/BudgetCycle forms, factored out so new
// forms (like Bills) don't fall back to an unthemed native <input type="date">.
const DatePickerField = ({
  label,
  value,
  onChange,
  error,
  disabled,
  allowClear,
  disabledMatcher,
  placeholder = "dd-MM-yyyy",
  // Opt-in: label sits beside the input instead of above it, for compact
  // single-line rows (e.g. DateRangeFilter's Start Date / End Date pair).
  // Every existing caller leaves this off and keeps the label-above layout.
  inline = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 340 });

  const inputRef = useRef(null);
  const calendarRef = useRef(null);

  const POPUP_WIDTH = 340;

  const openCalendar = () => {
    if (disabled || !inputRef.current) return;

    const rect = inputRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < 350;
    // Shrinks to fit viewports narrower than POPUP_WIDTH + margins (e.g. a
    // 320px phone) instead of a fixed width that clips off the left edge.
    const width = Math.min(POPUP_WIDTH, window.innerWidth - 32);

    setPosition({
      top: openUpward ? rect.top - 350 : rect.bottom + 8,
      left: Math.max(16, Math.min(rect.left, window.innerWidth - width - 16)),
      width,
    });

    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (e) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(e.target) &&
        !inputRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleReposition = () => openCalendar();
    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("resize", handleReposition);
    return () => {
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("resize", handleReposition);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const parsedValue = value ? parse(value, "dd-MM-yyyy", new Date()) : undefined;
  const selected = parsedValue && isValid(parsedValue) ? parsedValue : undefined;

  return (
    <div className={inline ? "flex items-center gap-2" : undefined}>
      {label && (
        <label className={`text-sm text-text-secondary font-medium ${inline ? "shrink-0" : ""}`}>{label}</label>
      )}
      <div ref={inputRef} className={`relative ${inline ? "flex-1" : "mt-2"}`}>
        <input
          type="text"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full px-4 py-3 pr-10 rounded-md
            bg-surface-sunken border text-text-primary
            placeholder:text-text-tertiary transition-colors duration-150
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:border-transparent
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? "border-danger" : "border-border-hairline"}`}
        />
        <Calendar
          size={18}
          onClick={openCalendar}
          className={`absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary ${
            disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:text-text-primary"
          }`}
        />
      </div>
      {error && (
        <p role="alert" className="text-danger text-xs mt-1.5">
          {error}
        </p>
      )}

      {isOpen &&
        createPortal(
          <>
            {/* Rendered into document.body — a Modal's animated wrapper applies
                a CSS transform, which would otherwise turn this position:fixed
                popup into a child of that (clipped, mispositioned) box instead
                of the viewport. */}
            <div
              className="fixed inset-0 z-[9998] backdrop-blur-sm bg-black/20"
              onClick={() => setIsOpen(false)}
            />
            <div
              ref={calendarRef}
              style={{ position: "fixed", top: position.top, left: position.left, width: position.width }}
              className="z-[9999] rounded-lg
                bg-glass-surface-strong backdrop-blur-glass-lg
                border border-glass-border
                shadow-4
                px-6 py-5"
            >
              <DayPicker
                mode="single"
                selected={selected}
                onSelect={(date) => {
                  if (!date) return;
                  onChange(format(date, "dd-MM-yyyy"));
                  setIsOpen(false);
                }}
                disabled={disabledMatcher}
              />
              {allowClear && (
                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setIsOpen(false);
                  }}
                  className="mt-3 text-xs text-text-tertiary hover:text-text-primary transition-colors duration-150"
                >
                  Clear date
                </button>
              )}
            </div>
          </>,
          document.body
        )}
    </div>
  );
};

export default DatePickerField;
