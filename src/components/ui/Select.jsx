import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Check } from "lucide-react";
import clsx from "clsx";
import { DURATION } from "../../styles/motion";

// A themed, accessible replacement for native <select> — browsers always
// render <option> popups with OS-native styling no matter what CSS is
// applied to <select> itself, so any dropdown that needs to match the
// app's theme uses this instead (hardens the reasoning already correct in
// components/Inputs/SimpleSelect.jsx, adding keyboard nav + ARIA + tokens).
// options: [{ id, label }]
const Select = ({ value, onChange, options, label, placeholder = "Select...", className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const listboxId = useId();
  const buttonId = useId();

  const selected = options.find((o) => o.id === value);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const openAt = (index) => {
    setIsOpen(true);
    setActiveIndex(index);
  };

  const selectOption = (opt) => {
    onChange(opt.id);
    setIsOpen(false);
  };

  const handleTriggerKeyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const currentIndex = options.findIndex((o) => o.id === value);
      openAt(currentIndex >= 0 ? currentIndex : 0);
    }
  };

  const handleListKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (options[activeIndex]) selectOption(options[activeIndex]);
    }
  };

  return (
    <div ref={wrapperRef} className={clsx("relative", className)}>
      {label && (
        <label htmlFor={buttonId} className="text-sm text-text-secondary font-medium">
          {label}
        </label>
      )}
      <button
        id={buttonId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => (isOpen ? setIsOpen(false) : openAt(options.findIndex((o) => o.id === value)))}
        onKeyDown={handleTriggerKeyDown}
        className={clsx(
          "w-full px-3 py-2.5 rounded-md bg-surface-sunken border border-border-hairline",
          "text-text-primary text-sm text-left flex items-center justify-between gap-2",
          "transition-colors duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
          label && "mt-2"
        )}
      >
        <span className={clsx("truncate", !selected && "text-text-tertiary")}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown size={14} className="text-text-tertiary shrink-0" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.ul
            id={listboxId}
            role="listbox"
            tabIndex={-1}
            aria-activedescendant={activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined}
            onKeyDown={handleListKeyDown}
            initial={{ opacity: 0, scale: 0.98, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            transition={{ duration: DURATION.dropdown }}
            ref={(node) => node?.focus()}
            className="absolute z-(--z-dropdown) mt-2 w-full min-w-[11rem] rounded-md
              bg-surface-elevated border border-border-hairline
              shadow-3 overflow-hidden max-h-60 overflow-y-auto py-1"
          >
            {options.map((opt, index) => {
              const isSelected = opt.id === value;
              return (
                <li
                  key={opt.id}
                  id={`${listboxId}-opt-${index}`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectOption(opt)}
                    className={clsx(
                      "w-full flex items-center justify-between gap-2 px-3.5 py-2 text-sm text-left transition-colors duration-150",
                      isSelected
                        ? "bg-primary-subtle text-primary"
                        : index === activeIndex
                        ? "bg-glass-surface-strong text-text-primary"
                        : "text-text-secondary hover:bg-glass-surface-strong hover:text-text-primary"
                    )}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check size={14} className="shrink-0" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Select;
