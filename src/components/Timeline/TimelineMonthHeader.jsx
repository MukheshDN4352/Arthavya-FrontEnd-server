import React from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";

const TimelineMonthHeader = ({ monthLabel, onPrevMonth, onNextMonth }) => (
  <div className="flex items-center justify-between mb-6">
    <button
      type="button"
      onClick={onPrevMonth}
      aria-label="Previous month"
      className="p-2 rounded-sm bg-primary-subtle border border-primary-subtle-border text-primary
        hover:border-primary transition-colors duration-150
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
    >
      <LuChevronLeft size={18} aria-hidden="true" />
    </button>

    <h5 className="text-lg font-semibold text-text-primary tracking-tight">{monthLabel}</h5>

    <button
      type="button"
      onClick={onNextMonth}
      aria-label="Next month"
      className="p-2 rounded-sm bg-primary-subtle border border-primary-subtle-border text-primary
        hover:border-primary transition-colors duration-150
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
    >
      <LuChevronRight size={18} aria-hidden="true" />
    </button>
  </div>
);

export default TimelineMonthHeader;
