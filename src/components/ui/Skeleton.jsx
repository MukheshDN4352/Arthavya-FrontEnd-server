import React from "react";
import clsx from "clsx";

// Replaces every plain-text loading state ("Loading dashboard...", "Loading
// budgets...") with a shimmering placeholder shaped like the real content,
// so nothing jumps/reflows once the data arrives. `.animate-shimmer` (in
// index.css) already backs off under prefers-reduced-motion.
export const Skeleton = ({ variant = "text", className, ...rest }) => (
  <div
    className={clsx(
      "bg-surface-sunken animate-shimmer",
      variant === "circle" && "rounded-full",
      variant === "card" && "rounded-lg",
      variant === "text" && "rounded-sm h-3",
      className
    )}
    {...rest}
  />
);

// Matches TransactionInfoCard's footprint (icon chip + title/badge line +
// a separate actions line) — used while expenses/income are loading.
export const SkeletonTransactionRow = () => (
  <div className="flex items-center gap-4 p-4 max-w-md rounded-lg border border-border-hairline">
    <Skeleton variant="circle" className="w-12 h-12 shrink-0" />
    <div className="flex-1 space-y-2.5">
      <Skeleton className="w-1/3" />
      <Skeleton className="w-1/2 h-2.5" />
      <Skeleton className="w-20 h-7 rounded-md" />
    </div>
  </div>
);

export const SkeletonTransactionList = ({ count = 4 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonTransactionRow key={i} />
    ))}
  </div>
);

// Generic grid-card footprint (icon + title/subtitle, a 2x2 stat block) —
// matches BillCard/BudgetCard closely enough to use as their loading state.
export const SkeletonGridCard = () => (
  <div className="p-4 rounded-lg border border-border-hairline space-y-4">
    <div className="flex items-center gap-3">
      <Skeleton variant="circle" className="w-10 h-10 shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="w-2/3" />
        <Skeleton className="w-1/3 h-2.5" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <Skeleton className="h-8" />
      <Skeleton className="h-8" />
    </div>
  </div>
);

export const SkeletonGrid = ({ count = 3, className = "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" }) => (
  <div className={`grid gap-4 ${className}`}>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonGridCard key={i} />
    ))}
  </div>
);

// Matches InfoCards' stat-card footprint.
export const SkeletonStatCard = () => (
  <div className="flex items-center gap-4 p-6 rounded-lg border border-border-hairline">
    <Skeleton variant="circle" className="w-12 h-12 shrink-0" />
    <div className="flex-1 space-y-2">
      <Skeleton className="w-2/3 h-2.5" />
      <Skeleton className="w-1/3 h-4" />
    </div>
  </div>
);

export default Skeleton;
