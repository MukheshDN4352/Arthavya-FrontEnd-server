import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const DEFAULT_FILTERS = {
  search: "",
  category: "all",
  startDate: "",
  endDate: "",
};

const loadPersisted = (storageKey) => {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return DEFAULT_FILTERS;
    return { ...DEFAULT_FILTERS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_FILTERS;
  }
};

const persist = (storageKey, filters) => {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(filters));
  } catch {
    // sessionStorage may be unavailable (private browsing) — filters just won't persist
  }
};

// Shared search/filter state for the Income and Expense pages — persisted
// to sessionStorage per page (storageKey) so navigating away and back
// during the same tab session preserves it, and only an explicit
// "Clear Filters" resets it. Search is debounced here (~300ms): `searchInput`
// updates on every keystroke so the box feels responsive, while
// `filters.search` (what actually triggers a fetch) lags behind it.
export const useTransactionFilters = (storageKey) => {
  const [filters, setFilters] = useState(() => loadPersisted(storageKey));
  const [searchInput, setSearchInput] = useState(() => loadPersisted(storageKey).search);
  const debounceRef = useRef(null);

  const updateFilters = useCallback(
    (patch) => {
      setFilters((prev) => {
        const next = { ...prev, ...patch };
        persist(storageKey, next);
        return next;
      });
    },
    [storageKey]
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      updateFilters({ search: searchInput });
    }, 300);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const setCategory = useCallback((category) => updateFilters({ category }), [updateFilters]);
  const setDateRange = useCallback((patch) => updateFilters(patch), [updateFilters]);

  const clearFilters = useCallback(() => {
    setSearchInput("");
    setFilters(DEFAULT_FILTERS);
    persist(storageKey, DEFAULT_FILTERS);
  }, [storageKey]);

  const hasActiveFilters = useMemo(
    () =>
      Boolean(
        filters.search || (filters.category && filters.category !== "all") || filters.startDate || filters.endDate
      ),
    [filters]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category && filters.category !== "all") count += 1;
    if (filters.startDate || filters.endDate) count += 1;
    return count;
  }, [filters]);

  return {
    filters,
    searchInput,
    setSearchInput,
    setCategory,
    setDateRange,
    clearFilters,
    hasActiveFilters,
    activeFilterCount,
  };
};
