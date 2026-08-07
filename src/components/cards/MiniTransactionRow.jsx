import React from "react";
import { LuReceipt } from "react-icons/lu";
import { CategoryIcon } from "../../utils/categoryOptions";

// success = income everywhere. danger = expense everywhere EXCEPT the
// Budget Cycle detail page, where every transaction shown is already known
// to be an expense (a Monthly/Custom Budget only ever tracks spending) —
// red there reads as "something's wrong" rather than just "this is a debit".
// That page instead colors each row by which money track it belongs to:
// Random Spending = success (green), Bills = warning (amber/yellow),
// Custom Budget = cyan — passed in per-row via `expenseAccent`.
const ACCENT_STYLES = {
  success: {
    card: "bg-linear-to-br from-success-subtle/65 to-surface-elevated border-success-subtle-border/85",
    text: "text-success",
  },
  danger: {
    card: "bg-linear-to-br from-danger-subtle/65 to-surface-elevated border-danger-subtle-border/85",
    text: "text-danger",
  },
  warning: {
    card: "bg-linear-to-br from-warning-subtle/65 to-surface-elevated border-warning-subtle-border/85",
    text: "text-warning",
  },
  cyan: {
    card: "bg-linear-to-br from-cyan-500/15 to-surface-elevated border-cyan-500/40",
    text: "text-cyan-500",
  },
};

// A read-only, minimal preview row for dashboard widgets (Recent
// Transactions, Income, Expenses) — deliberately NOT TransactionInfoCard/
// ExpenseTransactionCard, which are full detail cards meant for the actual
// Income/Expense management pages (badges, photos, edit/delete). Here we
// only ever show: icon, name + amount, date + category. A soft two-tone
// gradient (not a flat fill) signals income vs. expense at a glance.
// Wrapped in React.memo since up to 5 of these render per dashboard widget.
const MiniTransactionRow = ({ name, category, date, amount, type, expenseAccent = "danger" }) => {
  const isIncome = type === "income";
  const accent = ACCENT_STYLES[isIncome ? "success" : expenseAccent];
  const title = name || "Untitled";

  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg border ${accent.card}`}>
      {/* Icon */}
      <div
        className="w-10 h-10 flex items-center justify-center rounded-full border shrink-0"
        style={
          category
            ? { backgroundColor: `${category.color}22`, borderColor: `${category.color}55`, color: category.color }
            : { borderColor: "var(--color-border-hairline)", color: "var(--color-text-secondary)" }
        }
      >
        {category ? (
          <CategoryIcon name={category.icon} size={16} />
        ) : (
          <LuReceipt size={16} aria-hidden="true" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        {/* Row 1: name, amount */}
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-text-primary truncate">{title}</p>
          <span className={`text-sm font-semibold shrink-0 ${accent.text}`}>
            {isIncome ? "+" : "-"}${amount}
          </span>
        </div>
        {/* Row 2: date, category */}
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <p className="text-xs text-text-tertiary truncate">{date}</p>
          {category && (
            <p className="text-xs text-text-secondary shrink-0 truncate max-w-[45%]">{category.name}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default React.memo(MiniTransactionRow);
