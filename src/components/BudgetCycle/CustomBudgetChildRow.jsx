import React from "react";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";
import { formatCurrency, getProgressBarColor, PurposeIcon, CUSTOM_BUDGET_PURPOSE_LABELS } from "../../utils/budgetHelpers";

// The compact row rendered under a Monthly Budget once its group is
// expanded on the Budget Coach overview page. Deliberately lighter-weight
// than the full BudgetCard grid card (no date range, no two-column stat
// grid) since up to 4 of these can stack under one month — visually mirrors
// CustomBudgetsSection.jsx's CustomBudgetRow (the same list on a Monthly
// Budget's own detail page), but reads the flat list-endpoint's field names
// (totalExpenses/percentUsed) rather than the detail-page fetch's shape.
const CustomBudgetChildRow = ({ cycle, onSelect }) => (
  <button
    type="button"
    onClick={() => onSelect(cycle._id)}
    className="w-full text-left p-3 rounded-md border border-border-hairline bg-surface-elevated
      hover:border-border-strong transition-colors duration-150
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
  >
    <div className="flex items-center justify-between gap-3 mb-2">
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text-primary min-w-0">
        <PurposeIcon purpose={cycle.purpose} size={13} className="text-text-tertiary shrink-0" aria-hidden="true" />
        <span className="truncate">{cycle.name}</span>
      </span>
      <div className="flex items-center gap-2 shrink-0">
        {cycle.isCompleted ? (
          <Badge tone="neutral">Completed</Badge>
        ) : (
          <Badge tone="primary">{CUSTOM_BUDGET_PURPOSE_LABELS[cycle.purpose] || "Other"}</Badge>
        )}
        <span className="text-xs font-semibold text-text-secondary whitespace-nowrap">
          {formatCurrency(cycle.totalExpenses)} / {formatCurrency(cycle.upperLimitAmount)}
        </span>
      </div>
    </div>
    <ProgressBar
      percent={cycle.percentUsed}
      color={getProgressBarColor(cycle.percentUsed)}
      size="sm"
      ariaLabel={`Spent ${formatCurrency(cycle.totalExpenses)} of ${formatCurrency(cycle.upperLimitAmount)}.`}
    />
  </button>
);

export default React.memo(CustomBudgetChildRow);
