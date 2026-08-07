import React, { useEffect, useRef, useState } from "react";
import { LuTrash, LuTriangleAlert } from "react-icons/lu";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import {
  BUDGET_STATUS_STYLES,
  formatCurrency,
  formatDaysLabel,
  computeBudgetHealthScore,
  getBudgetHealthMessage,
} from "../../utils/budgetHelpers";

// Smoothly tweens a number toward `target` whenever it changes (new
// expense added, etc.) instead of jumping straight to the new value.
const useAnimatedNumber = (target, duration = 700) => {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const from = fromRef.current;
    const to = target;
    if (from === to) return undefined;

    let frame;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setValue(from + (to - from) * progress);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
};

const InfoBlock = ({ label, value, tone, muted }) => (
  <div>
    <p className={`text-xs ${muted ? "text-text-tertiary" : "text-text-secondary"}`}>{label}</p>
    <p
      className={`font-semibold mt-1 ${muted ? "text-base" : "text-lg"} ${
        tone === "danger" ? "text-danger" : tone === "success" ? "text-success" : "text-text-primary"
      }`}
    >
      {value}
    </p>
  </div>
);

// The Budget Health Card — a compact top summary: name, quick stats, score,
// status, and the headline numbers. Every number here is read straight from
// the backend's already-computed fields; the score, message, and bar color
// are pure presentational derivations of that same data (see
// budgetHelpers.js), never a new calculation. Deliberately kept short — the
// Bills/Random Spending tracks and their own secondary numbers live in the
// sibling BudgetTracksCard instead, so this card stays a single glanceable
// strip rather than a long scroll.
const BudgetHealthCard = ({
  name,
  dateRangeLabel,
  upperLimitAmount,
  totalExpenses,
  remainingAmount,
  percentUsed,
  status,
  budgetStatus,
  forecast,
  isCompleted,
  daysRemaining,
  transactionsCount,
  availableForSpending,
  moneyReservedForCustomBudgets,
  onDelete,
}) => {
  const statusStyle = BUDGET_STATUS_STYLES[status] || BUDGET_STATUS_STYLES.on_track;
  const isOverBudget = budgetStatus === "over_budget";
  // Health score is measured against Available Spending, not the raw
  // budget limit — matches the backend's own forecast, which is already
  // computed against it.
  const healthScore = computeBudgetHealthScore(forecast, availableForSpending);
  const healthMessage = getBudgetHealthMessage(status, percentUsed);

  const animatedScore = useAnimatedNumber(healthScore);

  return (
    <Card padding="lg">
      {/* Name + actions */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <p className="text-xs text-text-tertiary uppercase tracking-wide mb-1">Budget Health</p>
          <h2 className="text-2xl font-semibold text-text-primary">{name}</h2>
          <p className="text-xs text-text-tertiary mt-1">{dateRangeLabel}</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Distinct from the Score+status Badge below (which is
              forecast-aware and can read "Watch Spending" even while still
              under budget) — this one is a plain, unambiguous "you have
              actually gone over" signal, driven by budgetStatus alone. */}
          {isOverBudget && (
            <Badge tone="danger" icon={<LuTriangleAlert size={12} aria-hidden="true" />} className="text-sm px-3 py-1.5">
              Over Budget
            </Badge>
          )}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-glass-surface-strong border border-border-hairline">
            <span className="text-xs text-text-tertiary">Days Left</span>
            <span className="text-sm font-semibold text-text-primary">
              {isCompleted ? "Ended" : formatDaysLabel(daysRemaining)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-glass-surface-strong border border-border-hairline">
            <span className="text-xs text-text-tertiary">Transactions</span>
            <span className="text-sm font-semibold text-text-primary">{transactionsCount}</span>
          </div>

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

      {/* Score/status/message on the left, the headline numbers filling the
          right side instead of stacking full-width below — keeps this card
          a single compact row instead of leaving the right half empty. */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-x-8 gap-y-5 lg:items-center">
        <div>
          <div className="flex items-center gap-5 flex-wrap mb-3">
            <p className="text-4xl font-bold text-text-primary leading-none">
              {Math.round(animatedScore)}
              <span className="text-lg text-text-tertiary font-normal">/100</span>
            </p>
            <Badge tone={statusStyle.tone} className="text-sm px-3 py-1.5">
              {statusStyle.emoji} {statusStyle.label}
            </Badge>
          </div>
          <p className="text-sm text-text-secondary">{healthMessage}</p>
        </div>

        {/* "Available Spending" and "Remaining Allocation" are deliberately
            the same figure here — a shared pool: money given to a Custom
            Budget can't also be spent freely, so allocating it reduces both
            numbers at once (see moneyReservedForCustomBudgets, computed on
            the backend). */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 lg:pl-8 lg:border-l lg:border-border-hairline">
          <InfoBlock label="Budget Limit" value={formatCurrency(upperLimitAmount)} />
          <InfoBlock label="Reserved for Custom Budgets" value={formatCurrency(moneyReservedForCustomBudgets)} />
          <InfoBlock label="Available / Remaining Allocation" value={formatCurrency(availableForSpending)} />
          <InfoBlock label="Spent" value={formatCurrency(totalExpenses)} />
          {remainingAmount < 0 ? (
            <InfoBlock label="Over Budget" value={formatCurrency(Math.abs(remainingAmount))} tone="danger" />
          ) : (
            <InfoBlock label="Remaining" value={formatCurrency(remainingAmount)} />
          )}
          <InfoBlock label="Used" value={`${Math.round(percentUsed)}%`} tone={isOverBudget ? "danger" : undefined} />
        </div>
      </div>
    </Card>
  );
};

export default BudgetHealthCard;
