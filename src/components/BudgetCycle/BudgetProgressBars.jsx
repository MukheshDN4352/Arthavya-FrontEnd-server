import React from "react";
import ProgressBar from "../ui/ProgressBar";
import { formatCurrency, getBillsProgressColor, getSpendingProgressColor } from "../../utils/budgetHelpers";

const StatTriple = ({ items }) => (
  <div className="grid grid-cols-3 gap-3 mt-3 text-xs">
    {items.map(({ label, value, tone }) => (
      <div key={label}>
        <p className="text-text-tertiary">{label}</p>
        <p className={`font-semibold mt-0.5 ${tone === "danger" ? "text-danger" : tone === "success" ? "text-success" : "text-text-primary"}`}>
          {value}
        </p>
      </div>
    ))}
  </div>
);

// The two independent progress bars — Bills (Reserved -> Paid) and Random
// Spending (Available Spending -> Spent) — that replace the old single
// "Budget Used" bar. Never summed together, per the reserved-bills model:
// a bill being paid off doesn't move the spending bar, and a regular
// expense doesn't move the bills bar. `compact` drops the label triples
// and empty-state copy for the dashboard card, where only the bar + a
// fraction fits.
const BudgetProgressBars = ({ reservedBills, availableForSpending, totalExpenses, compact = false }) => {
  const hasReservedBills = reservedBills.count > 0;
  const billsPercent = reservedBills.total > 0 ? (reservedBills.paid / reservedBills.total) * 100 : 0;
  const billsColor = getBillsProgressColor(billsPercent);

  const spendingPercent =
    availableForSpending > 0
      ? (totalExpenses / availableForSpending) * 100
      : totalExpenses > 0
      ? 100
      : 0;
  const spendingColor = getSpendingProgressColor(spendingPercent);
  const spendingRemaining = availableForSpending - totalExpenses;

  return (
    <div className={compact ? "space-y-4" : "space-y-6"}>
      {/* Bills */}
      {hasReservedBills ? (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className={compact ? "text-xs font-semibold text-text-secondary" : "text-sm font-semibold text-text-primary"}>
              Bills
            </span>
            {!compact && (
              <span className="text-xs font-semibold text-text-secondary">{Math.round(billsPercent)}% Paid</span>
            )}
          </div>
          <ProgressBar
            percent={billsPercent}
            color={billsColor}
            ariaLabel={`Bills paid: ${formatCurrency(reservedBills.paid)} of ${formatCurrency(reservedBills.total)}.`}
          />
          <div className="flex items-center justify-between mt-1.5 text-[11px] text-text-tertiary">
            <span>
              {formatCurrency(reservedBills.paid)} / {formatCurrency(reservedBills.total)}
            </span>
            {compact && <span>{Math.round(billsPercent)}% Paid</span>}
          </div>
          {!compact && (
            <StatTriple
              items={[
                { label: "Reserved Bills", value: formatCurrency(reservedBills.total) },
                { label: "Bills Paid", value: formatCurrency(reservedBills.paid), tone: "success" },
                {
                  label: "Bills Remaining",
                  value: formatCurrency(reservedBills.remaining),
                  tone: reservedBills.remaining > 0 ? "danger" : undefined,
                },
              ]}
            />
          )}
        </div>
      ) : (
        !compact && <p className="text-sm text-text-tertiary">No bills reserved for this budget cycle.</p>
      )}

      {(hasReservedBills || !compact) && <div className="border-t border-border-hairline" />}

      {/* Random Spending */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className={compact ? "text-xs font-semibold text-text-secondary" : "text-sm font-semibold text-text-primary"}>
            Random Spending
          </span>
          {!compact && (
            <span className="text-xs font-semibold text-text-secondary">{Math.round(spendingPercent)}% Used</span>
          )}
        </div>
        <ProgressBar
          percent={spendingPercent}
          color={spendingColor}
          ariaLabel={`Random spending: ${formatCurrency(totalExpenses)} of ${formatCurrency(availableForSpending)}.`}
        />
        <div className="flex items-center justify-between mt-1.5 text-[11px] text-text-tertiary">
          <span>
            {formatCurrency(totalExpenses)} / {formatCurrency(availableForSpending)}
          </span>
          {compact && <span>{Math.round(spendingPercent)}% Used</span>}
        </div>
        {!compact && totalExpenses === 0 && (
          <p className="text-sm text-text-tertiary mt-2">No spending recorded yet.</p>
        )}
        {!compact && (
          <StatTriple
            items={[
              { label: "Available Spending", value: formatCurrency(availableForSpending) },
              { label: "Spent", value: formatCurrency(totalExpenses) },
              {
                label: "Remaining",
                value: formatCurrency(spendingRemaining),
                tone: spendingRemaining < 0 ? "danger" : undefined,
              },
            ]}
          />
        )}
      </div>
    </div>
  );
};

export default React.memo(BudgetProgressBars);
