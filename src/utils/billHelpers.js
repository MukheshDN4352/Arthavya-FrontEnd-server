export const REPEAT_TYPE_OPTIONS = [
  { id: "one_time", label: "One Time" },
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

export const REPEAT_TYPE_LABELS = {
  one_time: "One Time",
  monthly: "Monthly",
  yearly: "Yearly",
};

export const STATUS_OPTIONS = [
  { id: "overdue", label: "Overdue" },
  { id: "due_today", label: "Due Today" },
  { id: "pending", label: "Pending" },
];

export const DUE_RANGE_OPTIONS = [
  { id: "week", label: "Due This Week" },
  { id: "month", label: "Due This Month" },
];

// `tone` maps directly onto <Badge tone="..."> — the color mapping lives
// only here and in the shared design tokens, not re-declared per call site.
export const STATUS_STYLES = {
  overdue: { label: "Overdue", tone: "danger" },
  due_today: { label: "Due Today", tone: "warning" },
  pending: { label: "Pending", tone: "primary" },
  paid: { label: "Paid", tone: "success" },
};

// Same status -> color mapping as STATUS_STYLES, as a soft two-tone row
// background (gradient, not a flat fill) instead of a badge — used by
// UpcomingBillsWidget's rows. Opacity modifiers are deliberately tuned
// down from the tokens' own defaults: /85 on the border (~15% more
// subtle) and /65 on the gradient's tinted stop (background fades faster
// so row content stays legible over it).
export const STATUS_ROW_TINT = {
  overdue: "bg-linear-to-br from-danger-subtle/65 to-surface-elevated border-danger-subtle-border/85",
  due_today: "bg-linear-to-br from-warning-subtle/65 to-surface-elevated border-warning-subtle-border/85",
  pending: "bg-linear-to-br from-primary-subtle/65 to-surface-elevated border-primary-subtle-border/85",
  paid: "bg-linear-to-br from-success-subtle/65 to-surface-elevated border-success-subtle-border/85",
};

// Bills & Dues tracks upcoming/current obligations, not history — a new
// bill's due date must be today or later. `isBeforeToday` compares by
// calendar day only, in the browser's own local timezone (no UTC
// conversion involved), so it's always correct for whoever is looking at
// the picker.
export const isBeforeToday = (date) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const startOfDate = new Date(date);
  startOfDate.setHours(0, 0, 0, 0);
  return startOfDate < startOfToday;
};

// A due date is a pure calendar date — it has no time-of-day meaning.
// `parsedStart`/`parsedEnd` are constructed at LOCAL midnight (see
// BillTemplateForm), so a plain `.toISOString()` bakes in the browser's UTC
// offset — for any timezone ahead of UTC (most of Asia, including India)
// that silently rolls the date back by one calendar day once the backend
// reads it. Re-anchoring at UTC midnight strips that offset out of the
// payload, so the backend recovers the exact calendar day the user picked
// no matter what timezone the server itself runs in.
export const toUTCDateOnlyISOString = (date) =>
  new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())).toISOString();

export const DUE_DATE_PAST_ERROR = "Due date cannot be in the past. Please select today or a future date.";

// instance must already carry the backend's computedStatus/daysRemaining
// annotations — this only formats them, it never recomputes the date math.
export const formatDaysRemaining = (instance) => {
  if (instance.computedStatus === "paid") return null;
  const days = instance.daysRemaining;
  if (days < 0) return `Overdue by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
};
