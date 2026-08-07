import React from "react";
import { LuPlus } from "react-icons/lu";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";
import { formatCurrency, getProgressBarColor, PurposeIcon } from "../../utils/budgetHelpers";
import { MAX_CUSTOM_BUDGETS_PER_MONTH } from "../../utils/validationLimits";

const CustomBudgetRow = ({ budget, onSelect }) => {
  const percent = budget.upperLimitAmount > 0 ? (budget.spent / budget.upperLimitAmount) * 100 : 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(budget._id)}
      className="w-full text-left p-4 rounded-md border border-border-hairline bg-surface-sunken
        hover:border-border-strong transition-colors duration-150
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text-primary truncate">
          <PurposeIcon purpose={budget.purpose} size={14} className="text-text-tertiary shrink-0" aria-hidden="true" />
          {budget.name}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {budget.isCompleted && (
            <Badge tone="neutral" className="shrink-0">
              Completed
            </Badge>
          )}
          <span className="text-xs font-semibold text-text-secondary whitespace-nowrap">
            {formatCurrency(budget.spent)} / {formatCurrency(budget.upperLimitAmount)}
          </span>
        </div>
      </div>
      <ProgressBar
        percent={percent}
        color={getProgressBarColor(percent)}
        size="sm"
        ariaLabel={`Spent ${formatCurrency(budget.spent)} of ${formatCurrency(budget.upperLimitAmount)}.`}
      />
    </button>
  );
};

// Lives on a Monthly Budget's detail page — lists the Custom Budgets
// reserving money from it. Deliberately excludes any Bills data (Custom
// Budgets never track bills) and never sums spend across siblings (each
// bar reflects only that one Custom Budget's own expenses).
const CustomBudgetsSection = ({ customBudgets, onSelect, onCreate }) => {
  const atCap = customBudgets.length >= MAX_CUSTOM_BUDGETS_PER_MONTH;

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between gap-4 mb-5">
        <h6 className="text-sm font-semibold text-text-secondary">
          Custom Budgets{customBudgets.length > 0 && ` (${customBudgets.length})`}
        </h6>
        <Button
          variant="primary"
          size="sm"
          icon={<LuPlus size={14} aria-hidden="true" />}
          onClick={onCreate}
          disabled={atCap}
          title={atCap ? `Maximum of ${MAX_CUSTOM_BUDGETS_PER_MONTH} Custom Budgets reached for this month.` : undefined}
        >
          Add Custom Budget
        </Button>
      </div>

      {customBudgets.length === 0 ? (
        <p className="text-sm text-text-tertiary py-6 text-center">
          No custom budgets yet — reserve money for a festival, trip, or other purpose within this monthly budget.
        </p>
      ) : (
        <div className="space-y-3">
          {customBudgets.map((budget) => (
            <CustomBudgetRow key={budget._id} budget={budget} onSelect={onSelect} />
          ))}
          {atCap && (
            <p className="text-xs text-text-tertiary text-center pt-1">
              Maximum of {MAX_CUSTOM_BUDGETS_PER_MONTH} Custom Budgets reached for this month.
            </p>
          )}
        </div>
      )}
    </Card>
  );
};

export default CustomBudgetsSection;
