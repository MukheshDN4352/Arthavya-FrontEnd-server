// Mirrors billHelpers.js's pattern: the backend computes status/metrics,
// this file only formats/styles them — it never recomputes the math.

import React from "react";
import {
  LuTreePalm,
  LuPartyPopper,
  LuHeart,
  LuStethoscope,
  LuGraduationCap,
  LuSiren,
  LuEllipsis,
} from "react-icons/lu";

// Single source of truth for the 7 Custom Budget purposes (must match
// CUSTOM_BUDGET_PURPOSES in backend/src/validators/budget.validator.js) —
// shared by the creation form and every card/badge that displays a purpose,
// so the label/icon pairing never drifts between them.
export const CUSTOM_BUDGET_PURPOSE_OPTIONS = [
  { id: "vacation", label: "Vacation", icon: LuTreePalm },
  { id: "festival", label: "Festival", icon: LuPartyPopper },
  { id: "wedding", label: "Wedding", icon: LuHeart },
  { id: "medical", label: "Medical", icon: LuStethoscope },
  { id: "education", label: "Education", icon: LuGraduationCap },
  { id: "emergency", label: "Emergency", icon: LuSiren },
  { id: "other", label: "Other", icon: LuEllipsis },
];

export const CUSTOM_BUDGET_PURPOSE_LABELS = Object.fromEntries(
  CUSTOM_BUDGET_PURPOSE_OPTIONS.map((p) => [p.id, p.label])
);

// A single stable component every call site renders — same reasoning as
// categoryOptions.js's CategoryIcon: avoids the "component created during
// render" pitfall of doing `const Icon = getPurposeIcon(x); <Icon />`
// inline in each caller. Uses createElement instead of JSX so this file
// can stay a plain .js module.
export const PurposeIcon = ({ purpose, ...props }) => {
  const IconComponent = CUSTOM_BUDGET_PURPOSE_OPTIONS.find((p) => p.id === purpose)?.icon || LuEllipsis;
  return React.createElement(IconComponent, props);
};

// `tone` maps directly onto <Badge tone="...">; `bar` feeds a raw inline
// `backgroundColor` style (the progress fill), so it references the same
// CSS custom properties the tokens use — that keeps it theme-aware (light
// vs dark) without needing a Tailwind class here.
export const BUDGET_STATUS_STYLES = {
  on_track: { label: "On Track", emoji: "🟢", tone: "success", bar: "var(--color-success)" },
  watch_spending: { label: "Watch Spending", emoji: "🟡", tone: "warning", bar: "var(--color-warning)" },
  critical: { label: "Critical", emoji: "🔴", tone: "danger", bar: "var(--color-danger)" },
};

// The simple, purely percentUsed-driven 3-state read (see
// budgetAnalytics.js's computeBudgetStatus on the backend) — additive
// alongside BUDGET_STATUS_STYLES above, which is forecast-aware and drives
// BudgetHealthCard's own score/message. This one only ever answers "is this
// Over Budget", for the Emergency Override feature's plain warning badge /
// red progress bar.
export const SIMPLE_BUDGET_STATUS_STYLES = {
  normal: { label: "Normal", tone: "success" },
  warning: { label: "Warning", tone: "warning" },
  over_budget: { label: "Over Budget", tone: "danger" },
};

// A negative value now renders as "-₹500", not "₹-500" — toLocaleString
// puts the minus sign after a leading currency symbol we build ourselves,
// so the sign has to be pulled out and re-applied in front of it. Started
// mattering once Emergency Override made a genuinely negative `remaining`
// reachable in practice (previously the hard budget block meant spending
// could never actually exceed a budget's limit).
export const formatCurrency = (value) => {
  const num = Number(value) || 0;
  const sign = num < 0 ? "-" : "";
  return `${sign}₹${Math.round(Math.abs(num)).toLocaleString("en-IN")}`;
};

export const formatDaysLabel = (days) => `${days} day${days === 1 ? "" : "s"}`;

// Custom Budget progress bars always render in cyan — a fixed color (not
// tied to spend %) that visually distinguishes a Custom Budget's own bar
// from Bills (amber) and Random Spending (dynamic green/amber/red).
export const getProgressBarColor = () => "#06b6d4";

// Bills always render in amber — a fixed color independent of paid % keeps
// the Bills bar visually distinct from Random Spending's own dynamic
// (green/amber/red) coloring at a glance.
export const getBillsProgressColor = () => "var(--color-warning)";

// Random Spending progress reads as "how much of my discretionary
// allowance is gone" — green while comfortably under, amber as a
// heads-up, red once spending is eating into the last 10%.
export const getSpendingProgressColor = (percent) => {
  if (percent > 90) return "var(--color-danger)";
  if (percent >= 60) return "var(--color-warning)";
  return "var(--color-success)";
};

// A single 0–100 "health score" layered on top of the same forecast the
// backend already computed (forecast.projectedFinalSpending) — no new
// calculation, just a smooth presentational mapping of it. 100 for any
// projection at or under 60% of budget, tapering to 0 at 100%+ over.
export const computeBudgetHealthScore = (forecast, upperLimitAmount) => {
  if (!upperLimitAmount) return 100;
  const projectedPercent = (forecast.projectedFinalSpending / upperLimitAmount) * 100;
  const score = 100 - Math.max(0, projectedPercent - 60) * 2;
  return Math.round(Math.min(100, Math.max(0, score)));
};

// Short, dynamic sentence summarizing budget health — driven entirely by
// the backend's own `status` + `percentUsed`, never a new judgment call.
export const getBudgetHealthMessage = (status, percentUsed) => {
  if (status === "critical") {
    return percentUsed >= 100
      ? "You've exceeded your budget for this cycle."
      : "At your current pace, you're likely to exceed your budget.";
  }
  if (status === "watch_spending") {
    return "Your spending is slightly higher than planned — keep an eye on it.";
  }
  return "You're comfortably within your budget.";
};
