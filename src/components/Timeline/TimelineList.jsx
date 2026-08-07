import React from "react";
import { LuCalendarX } from "react-icons/lu";
import TimelineItem from "./TimelineItem";
import TimelineFilters from "./TimelineFilters";
import Card from "../ui/Card";
import { Skeleton } from "../ui/Skeleton";

const TimelineList = ({
  transactions,
  isLoading,
  onSelectTransaction,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  categories,
  timeFilter,
  onTimeFilterChange,
  hasAnyTransactionsForDay,
}) => {
  return (
    <Card padding="lg">
      <h5 className="text-lg font-semibold text-text-primary mb-4">Timeline</h5>

      <TimelineFilters
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        typeFilter={typeFilter}
        onTypeFilterChange={onTypeFilterChange}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={onCategoryFilterChange}
        categories={categories}
        timeFilter={timeFilter}
        onTimeFilterChange={onTimeFilterChange}
      />

      <div className="mt-8">
        {isLoading ? (
          <div className="space-y-4" aria-busy="true">
            <Skeleton className="w-full h-16 rounded-md" />
            <Skeleton className="w-full h-16 rounded-md" />
            <Skeleton className="w-full h-16 rounded-md" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <LuCalendarX size={32} className="text-text-tertiary mb-3" aria-hidden="true" />
            <p className="text-text-secondary text-sm">
              {hasAnyTransactionsForDay
                ? "No transactions match your filters."
                : "No transactions found on this day."}
            </p>
          </div>
        ) : (
          <div>
            {transactions.map((txn, idx) => (
              <TimelineItem
                key={txn._id}
                transaction={txn}
                isLast={idx === transactions.length - 1}
                onSelect={onSelectTransaction}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};

export default TimelineList;
