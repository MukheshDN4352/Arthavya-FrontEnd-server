import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { addThousandsSeperator } from "../../utils/helper";
import { DURATION } from "../../styles/motion";

// A single day cell — clicking it always navigates to that day's Daily
// Timeline page, so this component has no "selected" concept of its own,
// just a hover/tap animation and the today highlight.
// Wrapped in React.memo since up to ~31 of these render per month grid —
// `dateStr` is a primitive (value-compared, so recomputing it every parent
// render doesn't defeat memo) and `onSelectDay` is a stable useCallback
// from the FinancialTimeline page, so memo can skip re-rendering days
// whose own income/expense/isToday haven't changed.
const CalendarDay = ({ day, income, expense, isToday, dateStr, onSelectDay }) => {
  const reduceMotion = useReducedMotion();
  const hasIncome = income > 0;
  const hasExpense = expense > 0;

  return (
    <motion.button
      type="button"
      whileHover={reduceMotion ? undefined : { scale: 1.05 }}
      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
      transition={{ duration: DURATION.hover }}
      onClick={() => onSelectDay(dateStr)}
      className={`
        relative h-16 sm:h-20 rounded-md p-1 sm:p-2
        flex flex-col items-center justify-start
        border bg-surface-elevated border-border-hairline
        hover:border-border-strong hover:shadow-1
        transition-colors duration-150
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring
        ${isToday ? "border-warning" : ""}
      `}
    >
      <span
        className={`text-xs sm:text-sm font-medium ${isToday ? "text-warning" : "text-text-secondary"}`}
      >
        {day}
      </span>

      <div className="mt-0.5 sm:mt-1 flex flex-col items-center gap-0.5 w-full">
        {hasIncome && (
          <span className="text-[8px] sm:text-[10px] leading-tight text-success font-medium truncate w-full text-center">
            ↑₹{addThousandsSeperator(income)}
          </span>
        )}
        {hasExpense && (
          <span className="text-[8px] sm:text-[10px] leading-tight text-danger font-medium truncate w-full text-center">
            ↓₹{addThousandsSeperator(expense)}
          </span>
        )}
      </div>
    </motion.button>
  );
};

export default React.memo(CalendarDay);
