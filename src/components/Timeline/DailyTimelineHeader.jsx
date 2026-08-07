import React from "react";
import {
  LuArrowLeft,
  LuChevronLeft,
  LuChevronRight,
  LuArrowUpRight,
  LuArrowDownRight,
  LuReceipt,
} from "react-icons/lu";
import { format } from "date-fns";
import Card from "../ui/Card";
import { addThousandsSeperator } from "../../utils/helper";

// Everything about "which day am I looking at" in one row: back to the
// calendar, the date itself, that day's income/expense/transaction count,
// and prev/next-day navigation — previously split across this header and a
// separate DailySummary card below it (which also showed a Savings tile;
// dropped here to keep the row to what actually fits on one line). The bar
// itself is a plain card surface — only the individual pieces (back button,
// each stat, the nav arrows) get their own tinted pill, each in the color
// that matches what it represents (blue for navigation, green for income,
// red for expense, neutral for the count).
const DailyTimelineHeader = ({ date, summary, onBack, onPrevDay, onNextDay }) => {
  const income = summary?.totalIncome || 0;
  const expense = summary?.totalExpense || 0;
  const count = summary?.transactionCount || 0;

  return (
    <Card padding="md" className="flex items-center justify-between gap-3 flex-wrap">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to Calendar"
        className="flex items-center gap-2 text-sm font-medium text-primary shrink-0
          rounded-sm px-4 py-2 bg-primary-subtle border border-primary-subtle-border
          hover:border-primary transition-colors duration-150
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        <LuArrowLeft size={16} aria-hidden="true" />
        <span className="hidden sm:inline">Back to Calendar</span>
      </button>

      <div className="text-center min-w-0 order-first sm:order-0 w-full sm:w-auto">
        <h5 className="text-base sm:text-lg font-semibold text-text-primary truncate">
          {format(date, "dd MMMM yyyy")}
        </h5>
        <p className="text-xs sm:text-sm text-text-secondary mt-0.5">{format(date, "EEEE")}</p>
      </div>

      <div className="flex items-center gap-2 flex-wrap shrink-0">
        <div
          className="flex items-center gap-1.5 rounded-sm px-3 py-1.5 bg-success-subtle border border-success-subtle-border"
          title="Income"
        >
          <LuArrowUpRight size={14} className="text-success" aria-hidden="true" />
          <span className="text-xs text-text-secondary hidden md:inline">Income</span>
          <span className="text-sm font-semibold text-success">₹{addThousandsSeperator(income)}</span>
        </div>
        <div
          className="flex items-center gap-1.5 rounded-sm px-3 py-1.5 bg-danger-subtle border border-danger-subtle-border"
          title="Expense"
        >
          <LuArrowDownRight size={14} className="text-danger" aria-hidden="true" />
          <span className="text-xs text-text-secondary hidden md:inline">Expense</span>
          <span className="text-sm font-semibold text-danger">₹{addThousandsSeperator(expense)}</span>
        </div>
        <div
          className="flex items-center gap-1.5 rounded-sm px-3 py-1.5 bg-glass-surface-strong border border-border-hairline"
          title="Transactions"
        >
          <LuReceipt size={14} className="text-text-secondary" aria-hidden="true" />
          <span className="text-xs text-text-secondary hidden md:inline">Transactions</span>
          <span className="text-sm font-semibold text-text-primary">{count}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onPrevDay}
          aria-label="Previous day"
          title="Previous Day"
          className="p-2 rounded-sm text-primary bg-primary-subtle border border-primary-subtle-border
            hover:border-primary transition-colors duration-150
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          <LuChevronLeft size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onNextDay}
          aria-label="Next day"
          title="Next Day"
          className="p-2 rounded-sm text-primary bg-primary-subtle border border-primary-subtle-border
            hover:border-primary transition-colors duration-150
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          <LuChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </Card>
  );
};

export default DailyTimelineHeader;
