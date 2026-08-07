import React from "react";
import moment from "moment";
import { LuTags } from "react-icons/lu";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";
import BudgetProgressBars from "./BudgetProgressBars";
import { CategoryIcon } from "../../utils/categoryOptions";
import {
  BUDGET_STATUS_STYLES,
  formatCurrency,
  formatDaysLabel,
  getProgressBarColor,
  PurposeIcon,
  CUSTOM_BUDGET_PURPOSE_LABELS,
} from "../../utils/budgetHelpers";

// Both Monthly and Custom Budget startDate/endDate are stored as UTC day
// boundaries (see getCanonicalMonthBounds / CreateBudgetCycle.jsx), not
// real instants meant for local-time display — formatting them without
// .utc() would roll endDate (UTC 23:59:59.999) into the next calendar day
// for any timezone ahead of UTC (most of Asia, including India).
const DateRange = ({ startDate, endDate }) => (
  <p className="text-xs text-text-tertiary mt-1">
    {moment.utc(startDate).format("Do MMM")} – {moment.utc(endDate).format("Do MMM YYYY")}
  </p>
);

// Custom Budgets never track Bills — this card intentionally has no
// BudgetProgressBars, no reserved-bills stat, no tracked-categories row
// (Custom Budgets don't track categories either). A single progress bar
// against its own Budget Limit is the whole story.
const CustomBudgetCardBody = ({ cycle }) => {
  const percent = cycle.percentUsed;

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-semibold text-text-primary truncate">{cycle.name}</p>
          <DateRange startDate={cycle.startDate} endDate={cycle.endDate} />
        </div>
        <Badge tone="primary" className="shrink-0 whitespace-nowrap" icon={<PurposeIcon purpose={cycle.purpose} size={11} aria-hidden="true" />}>
          {CUSTOM_BUDGET_PURPOSE_LABELS[cycle.purpose] || "Other"}
        </Badge>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between mb-1.5 text-[11px] text-text-tertiary">
          <span>
            {formatCurrency(cycle.totalExpenses)} / {formatCurrency(cycle.upperLimitAmount)}
          </span>
          <span>{Math.round(percent)}% Used</span>
        </div>
        <ProgressBar
          percent={percent}
          color={getProgressBarColor(percent)}
          size="sm"
          ariaLabel={`Spent ${formatCurrency(cycle.totalExpenses)} of ${formatCurrency(cycle.upperLimitAmount)}.`}
        />
      </div>

      {/* Once Completed, this reads as Saved/Overspent (sign-aware) instead
          of pairing a "Completed" label with a currency value — the amount
          shown when Saved is exactly what's already flowed back into the
          parent Monthly Budget's own available-to-spend pool. */}
      <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
        <div>
          <p className="text-text-tertiary">Budget Limit</p>
          <p className="text-text-primary font-semibold mt-0.5">{formatCurrency(cycle.upperLimitAmount)}</p>
        </div>
        <div>
          <p className="text-text-tertiary">
            {cycle.isCompleted ? (cycle.remainingAmount < 0 ? "Overspent" : "Saved") : "Days Remaining"}
          </p>
          <p
            className={`mt-0.5 font-medium ${
              cycle.isCompleted
                ? cycle.remainingAmount < 0
                  ? "text-danger"
                  : "text-success"
                : "text-text-primary"
            }`}
          >
            {cycle.isCompleted ? formatCurrency(Math.abs(cycle.remainingAmount)) : formatDaysLabel(cycle.daysRemaining)}
          </p>
        </div>
      </div>
    </>
  );
};

const MonthlyBudgetCardBody = ({ cycle }) => {
  const statusStyle = BUDGET_STATUS_STYLES[cycle.status] || BUDGET_STATUS_STYLES.on_track;
  const saved = Math.max(cycle.remainingAmount, 0);
  const overspent = Math.max(cycle.totalExpenses - cycle.upperLimitAmount, 0);

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-semibold text-text-primary truncate">{cycle.name}</p>
          <DateRange startDate={cycle.startDate} endDate={cycle.endDate} />
        </div>
        <Badge tone={statusStyle.tone} className="shrink-0 whitespace-nowrap">
          {statusStyle.emoji} {statusStyle.label}
        </Badge>
      </div>

      {/* Bills + Random Spending — compact, replaces the old single
          "% used" bar so bills and discretionary spending read as two
          independent stories at a glance. */}
      <div className="mt-4">
        <BudgetProgressBars
          compact
          reservedBills={cycle.reservedBills}
          availableForSpending={cycle.availableForSpending}
          totalExpenses={cycle.totalExpenses}
        />
      </div>

      {/* Stats grid — 3 items (Budget Limit / Days Remaining / Remaining)
          when active, 4 (+ Saved / Overspent instead of Remaining) once
          completed — one row either way, never an orphaned wrapped item. */}
      <div className={`grid ${cycle.isCompleted ? "grid-cols-4" : "grid-cols-3"} gap-3 mt-4 text-xs`}>
        <div>
          <p className="text-text-tertiary">Budget Limit</p>
          <p className="text-text-primary font-semibold mt-0.5">{formatCurrency(cycle.upperLimitAmount)}</p>
        </div>
        <div>
          <p className="text-text-tertiary">{cycle.isCompleted ? "Remaining" : "Days Remaining"}</p>
          <p className={`mt-0.5 font-medium ${cycle.remainingAmount < 0 ? "text-danger" : "text-text-primary"}`}>
            {cycle.isCompleted
              ? formatCurrency(cycle.remainingAmount)
              : formatDaysLabel(cycle.daysRemaining)}
          </p>
        </div>
        {cycle.isCompleted ? (
          <>
            <div>
              <p className="text-text-tertiary">Saved</p>
              <p className="text-success font-medium mt-0.5">{formatCurrency(saved)}</p>
            </div>
            <div>
              <p className="text-text-tertiary">Overspent</p>
              <p className={`font-medium mt-0.5 ${overspent > 0 ? "text-danger" : "text-text-primary"}`}>
                {formatCurrency(overspent)}
              </p>
            </div>
          </>
        ) : (
          <div>
            <p className="text-text-tertiary">Remaining</p>
            <p className={`font-medium mt-0.5 ${cycle.remainingAmount < 0 ? "text-danger" : "text-text-primary"}`}>
              {formatCurrency(cycle.remainingAmount)}
            </p>
          </div>
        )}
      </div>

      {/* Tracked categories */}
      <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-border-hairline flex-wrap">
        {cycle.categories.length === 0 ? (
          <span className="inline-flex items-center gap-1 text-[10px] text-text-tertiary">
            <LuTags size={11} aria-hidden="true" /> All Categories
          </span>
        ) : (
          cycle.categories.slice(0, 4).map((c) => (
            <span
              key={c._id}
              className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full"
              style={{ backgroundColor: `${c.color}22`, color: c.color }}
            >
              <CategoryIcon name={c.icon} size={10} /> {c.name}
            </span>
          ))
        )}
        {cycle.categories.length > 4 && (
          <span className="text-[10px] text-text-tertiary">+{cycle.categories.length - 4} more</span>
        )}
      </div>
    </>
  );
};

// Used on both the Active and History tabs. Wrapped in React.memo since
// this renders once per budget cycle in a grouped list — `onSelect` is a
// stable useCallback on the BudgetCycle page, so memo can skip re-rendering
// cards that haven't changed.
const BudgetCard = ({ cycle, onSelect }) => (
  <Card interactive onClick={() => onSelect(cycle._id)}>
    {cycle.budgetType === "custom" ? <CustomBudgetCardBody cycle={cycle} /> : <MonthlyBudgetCardBody cycle={cycle} />}
  </Card>
);

export default React.memo(BudgetCard);
