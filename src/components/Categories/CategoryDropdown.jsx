import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LuChevronDown, LuSearch, LuPlus, LuCheck, LuX } from "react-icons/lu";
import { useCategoryStore } from "../../store/useCategoryStore";
import { CategoryIcon } from "../../utils/categoryOptions";
import CategoryForm from "./CategoryForm";
import { DURATION } from "../../styles/motion";

// Searchable category combobox used by both the Expense and Income forms.
// "+ Create New Category" expands into an inline form within the same
// panel (rather than a second modal) — creating one immediately selects it.
const CategoryDropdown = ({ type, value, onChange }) => {
  // Individual selectors — this dropdown lives inside forms (Add
  // Expense/Income, Bill Template) that shouldn't re-render just because an
  // unrelated category flag (archiving/merging/updating elsewhere) flipped.
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);
  const createCategory = useCategoryStore((state) => state.createCategory);
  const isCreatingCategory = useCategoryStore((state) => state.isCreatingCategory);
  const reduceMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState("list"); // "list" | "create"
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });

  const wrapperRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Panel is rendered into document.body (see below) — a Modal's animated
  // wrapper applies a CSS transform and clips overflow, which would
  // otherwise cut this panel off whenever it opens near the bottom of a
  // tall form (e.g. Bill Template) instead of floating over the full page.
  const openDropdown = () => {
    if (!wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    setPosition({ top: rect.bottom + 8, left: rect.left, width: rect.width });
    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (e) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target) &&
        !wrapperRef.current.contains(e.target)
      ) {
        setIsOpen(false);
        setMode("list");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleScroll = () => openDropdown();
    window.addEventListener("scroll", handleScroll, true);
    return () => window.removeEventListener("scroll", handleScroll, true);
  }, [isOpen]);

  const options = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .filter((c) => c.type === type && !c.isArchived)
      .filter((c) => !q || c.name.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [categories, type, query]);

  const selected = categories.find((c) => c._id === value);

  const handleSelect = (categoryId) => {
    onChange(categoryId);
    setIsOpen(false);
    setQuery("");
  };

  const handleCreated = async (data) => {
    const created = await createCategory({ ...data, type });
    onChange(created._id);
    setMode("list");
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative mt-2">
      <button
        type="button"
        onClick={() => (isOpen ? setIsOpen(false) : openDropdown())}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="w-full px-4 py-3 rounded-md bg-surface-sunken border border-border-hairline
          text-text-primary text-left flex items-center justify-between gap-2
          transition-colors duration-150
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        {selected ? (
          <span className="flex items-center gap-2 min-w-0">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${selected.color}22`, color: selected.color }}
            >
              <CategoryIcon name={selected.icon} size={13} />
            </span>
            <span className="truncate">{selected.name}</span>
          </span>
        ) : (
          <span className="text-text-tertiary">Select a category...</span>
        )}
        <LuChevronDown size={16} className="text-text-tertiary shrink-0" aria-hidden="true" />
      </button>

      {createPortal(
        <AnimatePresence>
          {isOpen && (
          <motion.div
            ref={panelRef}
            role="listbox"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: -4 }}
            transition={{ duration: DURATION.dropdown }}
            style={{ position: "fixed", top: position.top, left: position.left, width: position.width }}
            className="z-[9999] rounded-lg
            bg-glass-surface backdrop-blur-glass-md
            border border-glass-border
            shadow-3 overflow-hidden"
          >
          {mode === "list" ? (
            <>
              <div className="p-2 border-b border-border-hairline">
                <div className="relative">
                  <LuSearch
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
                    aria-hidden="true"
                  />
                  <input
                    autoFocus
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search categories..."
                    aria-label="Search categories"
                    className="w-full pl-8 pr-3 py-2 rounded-sm bg-surface-sunken border border-border-hairline
                      text-text-primary text-sm placeholder:text-text-tertiary
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                  />
                </div>
              </div>

              <div className="max-h-52 overflow-y-auto py-1">
                {options.length === 0 ? (
                  <p className="text-center text-xs text-text-tertiary py-4">No categories found</p>
                ) : (
                  options.map((c) => {
                    const isSelected = c._id === value;
                    return (
                      <button
                        key={c._id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelect(c._id)}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-150 ${
                          isSelected
                            ? "bg-primary-subtle text-primary"
                            : "text-text-secondary hover:bg-glass-surface-strong hover:text-text-primary"
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${c.color}22`, color: c.color }}
                        >
                          <CategoryIcon name={c.icon} size={13} />
                        </span>
                        <span className="flex-1 text-left truncate">{c.name}</span>
                        {isSelected && <LuCheck size={14} aria-hidden="true" />}
                      </button>
                    );
                  })
                )}
              </div>

              <button
                type="button"
                onClick={() => setMode("create")}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium
                  text-primary border-t border-border-hairline hover:bg-glass-surface-strong transition-colors duration-150"
              >
                <LuPlus size={15} aria-hidden="true" />
                Create New Category
              </button>
            </>
          ) : (
            <div className="p-4 max-h-[26rem] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h6 className="text-sm font-semibold text-text-primary">
                  New {type === "income" ? "Income" : "Expense"} Category
                </h6>
                <button
                  type="button"
                  onClick={() => setMode("list")}
                  aria-label="Back to category list"
                  className="p-1.5 rounded-sm bg-glass-surface-strong border border-border-hairline text-text-secondary
                    hover:text-text-primary transition-colors duration-150
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  <LuX size={14} aria-hidden="true" />
                </button>
              </div>

              <CategoryForm
                lockedType={type}
                onSubmit={handleCreated}
                onCancel={() => setMode("list")}
                isSubmitting={isCreatingCategory}
              />
            </div>
          )}
          </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};

export default CategoryDropdown;
