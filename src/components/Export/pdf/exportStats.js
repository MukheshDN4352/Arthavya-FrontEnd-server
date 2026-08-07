import { format, differenceInCalendarDays } from "date-fns";

// Quick Export computes its own lightweight stats client-side from the
// already-filtered transaction list — deliberately NOT the Reports module's
// backend analytics pipeline (see reportAnalyticsService.js). Keeping this
// separate is what keeps "Quick Export of the current page's data" and
// "comprehensive Reports" two genuinely different, non-overlapping features.

// Both Income and Expense store `amount` as a String (legacy schema) —
// every stat below reads it through this single conversion point.
export const toAmount = (item) => Number(item.amount) || 0;

export const computeSummaryStats = (transactions) => {
  const amounts = transactions.map(toAmount);
  const count = amounts.length;
  const total = amounts.reduce((sum, a) => sum + a, 0);
  return {
    total,
    count,
    average: count ? total / count : 0,
    highest: count ? Math.max(...amounts) : 0,
    lowest: count ? Math.min(...amounts) : 0,
  };
};

// [{ name, color, amount, count, percentage }] sorted highest amount first —
// categories are whatever the filtered transactions actually used, not a
// hardcoded fixed list, since users can rename/create/archive categories.
export const computeCategoryBreakdown = (transactions) => {
  const total = transactions.reduce((sum, item) => sum + toAmount(item), 0);
  const byCategory = new Map();

  transactions.forEach((item) => {
    const key = item.category?._id || "uncategorized";
    const amount = toAmount(item);
    const existing = byCategory.get(key);
    if (existing) {
      existing.amount += amount;
      existing.count += 1;
    } else {
      byCategory.set(key, {
        name: item.category?.name || "Uncategorized",
        color: item.category?.color || "#64748b",
        amount,
        count: 1,
      });
    }
  });

  return Array.from(byCategory.values())
    .map((c) => ({ ...c, percentage: total > 0 ? (c.amount / total) * 100 : 0 }))
    .sort((a, b) => b.amount - a.amount);
};

// [{ label: "Jan 2026", value }] in chronological order — bucketed by
// year+month index (not by re-parsing the formatted label) so it's immune
// to Date-string-parsing ambiguity across environments.
export const groupByMonth = (transactions) => {
  const buckets = new Map();

  transactions.forEach((item) => {
    const date = new Date(item.transactionDateTime);
    const sortKey = date.getFullYear() * 12 + date.getMonth();
    const existing = buckets.get(sortKey);
    if (existing) {
      existing.value += toAmount(item);
    } else {
      buckets.set(sortKey, { label: format(date, "MMM yyyy"), value: toAmount(item), sortKey });
    }
  });

  return Array.from(buckets.values())
    .sort((a, b) => a.sortKey - b.sortKey)
    .map(({ label, value }) => ({ label, value }));
};

// A chart earns its place only once the exported range actually spans more
// than a month — otherwise it's just noise on a short statement.
export const shouldIncludeChart = (transactions) => {
  if (transactions.length < 2) return false;
  const times = transactions.map((t) => new Date(t.transactionDateTime).getTime());
  const spanDays = differenceInCalendarDays(new Date(Math.max(...times)), new Date(Math.min(...times)));
  return spanDays > 31;
};
