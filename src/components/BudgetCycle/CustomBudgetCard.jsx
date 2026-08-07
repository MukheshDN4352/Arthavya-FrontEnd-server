import React from "react";
import { LuTrash } from "react-icons/lu";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";
import { formatCurrency, getProgressBarColor, PurposeIcon, CUSTOM_BUDGET_PURPOSE_LABELS } from "../../utils/budgetHelpers";

const InfoBlock = ({ label, value, tone }) => (
  <div>
    <p className="text-xs text-text-secondary">{label}</p>
    <p
      className={`font-semibold mt-1 text-lg ${
        tone === "danger" ? "text-danger" : tone === "success" ? "text-success" : "text-text-primary"
      }`}
    >
      {value}
    </p>
  </div>
);

// The Custom Budget hero card — deliberately a much simpler sibling of
// BudgetHealthCard. Per the product spec, a Custom Budget's dashboard shows
// ONLY Budget Limit / Spent / Remaining / a single progress bar — never a
// Bills section, since Custom Budgets never track bills. Once Completed,
// "Remaining" splits into Saved/Overspent (mirroring BudgetHealthCard's own
// completed split) — the unspent leftover shown here is the exact amount
// that's already flowed back into the parent Monthly Budget's own
// available-to-spend pool (see computeAllocationSummary on the backend).
const CustomBudgetCard = ({
  name,
  purpose,
  dateRangeLabel,
  upperLimitAmount,
  spent,
  remaining,
  percentUsed,
  isCompleted,
  onDelete,
}) => {
  const saved = Math.max(remaining, 0);
  const overspent = Math.max(spent - upperLimitAmount, 0);

  return (
    <Card padding="lg">
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <p className="text-xs text-text-tertiary uppercase tracking-wide mb-1">Custom Budget</p>
          <h2 className="text-2xl font-semibold text-text-primary">{name}</h2>
          <p className="text-xs text-text-tertiary mt-1">{dateRangeLabel}</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Badge tone="primary" icon={<PurposeIcon purpose={purpose} size={12} aria-hidden="true" />}>
            {CUSTOM_BUDGET_PURPOSE_LABELS[purpose] || "Other"}
          </Badge>
          {isCompleted && <Badge tone="neutral">Completed</Badge>}

          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete budget"
            title="Delete"
            className="p-2 rounded-sm bg-danger-subtle border border-danger-subtle-border text-danger
              hover:bg-danger-subtle transition-colors duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <LuTrash aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={`grid ${isCompleted ? "grid-cols-4" : "grid-cols-3"} gap-5 pb-6`}>
        <InfoBlock label="Budget Limit" value={formatCurrency(upperLimitAmount)} />
        <InfoBlock label="Spent" value={formatCurrency(spent)} />
        {isCompleted ? (
          <>
            <InfoBlock label="Saved" value={formatCurrency(saved)} tone="success" />
            <InfoBlock label="Overspent" value={formatCurrency(overspent)} tone={overspent > 0 ? "danger" : undefined} />
          </>
        ) : (
          <InfoBlock label="Remaining" value={formatCurrency(remaining)} tone={remaining < 0 ? "danger" : "success"} />
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-text-primary">Progress</span>
          <span className="text-xs font-semibold text-text-secondary">{Math.round(percentUsed)}% Used</span>
        </div>
        <ProgressBar
          percent={percentUsed}
          color={getProgressBarColor(percentUsed)}
          ariaLabel={`Spent ${formatCurrency(spent)} of ${formatCurrency(upperLimitAmount)}.`}
        />
      </div>
    </Card>
  );
};

export default CustomBudgetCard;
