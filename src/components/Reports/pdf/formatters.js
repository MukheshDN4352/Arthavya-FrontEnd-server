// Theme-independent formatting — used by both the Executive and Premium
// themes. Formatting stays identical across themes; only styling differs.

export const BUDGET_STATUS_LABELS = {
  on_track: "On Track",
  watch_spending: "Watch Spending",
  critical: "Critical",
};

// Resolves a status string to the CURRENT theme's own danger/warning/success
// color, rather than a fixed palette — so status colors always match
// whichever theme is active.
export const statusColor = (status, theme) => {
  const key = String(status || "").toLowerCase();
  if (["critical", "poor", "overdue"].includes(key)) return theme.colors.danger;
  if (["watch_spending", "needs improvement", "warning"].includes(key)) return theme.colors.warning;
  return theme.colors.success;
};

export const formatCurrency = (value) => `₹${Math.round(Number(value) || 0).toLocaleString("en-IN")}`;

export const formatDate = (date, opts = { day: "numeric", month: "short", year: "numeric" }) =>
  date ? new Date(date).toLocaleDateString("en-IN", opts) : "—";

export const formatDateLong = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "—";

export const formatPercent = (value) => `${Math.round(Number(value) || 0)}%`;

const FULL_MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const SHORT_MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Descriptive, filesystem-safe filenames — "Financial_Report_July_2026.pdf"
// for a report scoped to one calendar month, "Financial_Report_Jan_2026_
// to_Mar_2026.pdf" for a range spanning several, "Financial_Report_All_
// Time.pdf" when no range was applied at all (Quick Export's default).
// Shared by the Reports module and Quick Export so every PDF this app
// generates follows the exact same naming convention.
export const buildReportFileName = (prefix, startDate, endDate) => {
  if (!startDate && !endDate) return `${prefix}_All_Time.pdf`;

  const start = startDate ? new Date(startDate) : new Date(endDate);
  const end = endDate ? new Date(endDate) : new Date(startDate);
  const sameMonth = start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth();

  if (sameMonth) {
    return `${prefix}_${FULL_MONTH_NAMES[start.getMonth()]}_${start.getFullYear()}.pdf`;
  }
  return `${prefix}_${SHORT_MONTH_NAMES[start.getMonth()]}_${start.getFullYear()}_to_${SHORT_MONTH_NAMES[end.getMonth()]}_${end.getFullYear()}.pdf`;
};
