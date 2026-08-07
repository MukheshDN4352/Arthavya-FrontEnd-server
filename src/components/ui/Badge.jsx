import React from "react";
import clsx from "clsx";

// Replaces bill-status badges (STATUS_STYLES in utils/billHelpers.js),
// budget-status badges (BUDGET_STATUS_STYLES in utils/budgetHelpers.js),
// category tag chips, and one-off pills ("Bills & Dues", "Included in
// {budget}", "Verified") — all of which hardcoded their own color recipe
// per call site. Callers now pick a `tone`; the color mapping lives here
// and in the shared tokens, once.
const TONE_CLASSES = {
  neutral: "bg-glass-surface-strong text-text-secondary border-border-hairline",
  primary: "bg-primary-subtle text-primary border-primary-subtle-border",
  success: "bg-success-subtle text-success border-success-subtle-border",
  danger: "bg-danger-subtle text-danger border-danger-subtle-border",
  warning: "bg-warning-subtle text-warning border-warning-subtle-border",
};

const Badge = ({ tone = "neutral", icon, className, children, ...rest }) => (
  <span
    className={clsx(
      "inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border whitespace-nowrap",
      TONE_CLASSES[tone],
      className
    )}
    {...rest}
  >
    {icon}
    {children}
  </span>
);

export default Badge;
