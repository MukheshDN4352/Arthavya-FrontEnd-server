import React from "react";

// Purely informational — the Clear Filters action itself lives in
// FilterToolbar; this just reports what's currently active. Renders
// nothing once there are no active filters and every transaction is
// showing, so it never clutters the default, unfiltered view.
const FilterSummary = ({ filteredCount, totalCount, chips, hasActiveFilters }) => {
  if (!hasActiveFilters && filteredCount === totalCount) return null;

  return (
    <div className="flex items-center gap-2 flex-wrap mb-4">
      <span className="text-sm text-text-secondary">
        Showing <span className="text-text-primary font-medium">{filteredCount}</span> of{" "}
        <span className="text-text-primary font-medium">{totalCount}</span> transactions
      </span>
      {chips.map((chip) => (
        <span
          key={chip.key}
          className="text-[11px] px-2 py-0.5 rounded-full bg-primary-subtle border border-primary-subtle-border text-primary whitespace-nowrap"
        >
          {chip.label}
        </span>
      ))}
    </div>
  );
};

export default FilterSummary;
