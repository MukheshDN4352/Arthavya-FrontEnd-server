import React from "react";
import { LuX } from "react-icons/lu";
import Button from "../ui/Button";
import SearchBar from "./SearchBar";
import CategoryFilter from "./CategoryFilter";
import DateRangeFilter from "./DateRangeFilter";

// Same bare (no Card wrapper), responsive `flex-col -> lg:flex-row` row the
// Bills & Dues page's search/filter bar already uses — flush on the page
// background, wrapping onto its own line per control on narrow screens
// instead of collapsing behind a separate "Filters" modal.
const FilterToolbar = ({ type, filterState }) => {
  const { filters, searchInput, setSearchInput, setCategory, setDateRange, clearFilters, hasActiveFilters } = filterState;

  return (
    <div className="flex flex-col lg:flex-row gap-3 lg:items-start flex-wrap">
      <SearchBar value={searchInput} onChange={setSearchInput} className="flex-1 min-w-[200px]" />

      <CategoryFilter type={type} value={filters.category} onChange={setCategory} className="w-full lg:w-44" />

      <DateRangeFilter
        startDate={filters.startDate}
        endDate={filters.endDate}
        onRangeChange={setDateRange}
        className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto"
      />

      {hasActiveFilters && (
        <Button
          type="button"
          variant="ghost"
          onClick={clearFilters}
          icon={<LuX size={14} aria-hidden="true" />}
          className="shrink-0"
        >
          Clear Filters
        </Button>
      )}
    </div>
  );
};

export default FilterToolbar;
