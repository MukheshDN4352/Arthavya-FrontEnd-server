import React from "react";
import { LuSearch } from "react-icons/lu";
import { TIME_OF_DAY_OPTIONS } from "../../utils/timelineHelpers";
import Input from "../ui/Input";
import Select from "../ui/Select";

const TYPE_OPTIONS = [
  { id: "all", label: "All" },
  { id: "income", label: "Income Only" },
  { id: "expense", label: "Expense Only" },
];

const TimelineFilters = ({
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  categories,
  timeFilter,
  onTimeFilterChange,
}) => {
  return (
    <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
      {/* Search */}
      <Input
        type="text"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search title, notes, category..."
        leadingIcon={<LuSearch size={16} aria-hidden="true" />}
        className="flex-1"
      />

      {/* Category */}
      <Select
        value={categoryFilter}
        onChange={onCategoryFilterChange}
        options={[
          { id: "all", label: "All Categories" },
          ...categories.map((c) => ({ id: c.id, label: c.name })),
        ]}
        className="w-full lg:w-44"
      />

      {/* Time of day */}
      <Select
        value={timeFilter}
        onChange={onTimeFilterChange}
        options={TIME_OF_DAY_OPTIONS}
        className="w-full lg:w-44"
      />

      {/* Type toggle */}
      <div
        className="flex items-center gap-1 p-1 rounded-md bg-surface-elevated border border-border-hairline lg:ml-auto"
        role="tablist"
      >
        {TYPE_OPTIONS.map((opt) => (
          <button
            type="button"
            key={opt.id}
            role="tab"
            aria-selected={typeFilter === opt.id}
            onClick={() => onTypeFilterChange(opt.id)}
            className={`px-3 py-1.5 rounded-sm text-xs font-medium transition-colors duration-150 whitespace-nowrap
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
              typeFilter === opt.id
                ? "bg-primary-subtle text-primary border border-primary-subtle-border"
                : "text-text-secondary hover:text-text-primary border border-transparent"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TimelineFilters;
