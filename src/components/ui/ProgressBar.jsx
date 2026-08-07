import React from "react";

// The one progress bar for every Budget Cycle card (BudgetProgressBars,
// BudgetCard, CustomBudgetsSection, CustomBudgetCard). Track and fill are
// both derived from the same status `color` — a light, low-opacity tint
// for the track and a flat, undarkened fill — instead of a neutral dark
// track or a gradient mixed toward black. Echoes the same translucent-
// background + soft-border treatment already used everywhere else in this
// app (Badge, the Monthly Summary card).
//
// A bare <div>-based track rather than the native <progress> element,
// which can't be themed consistently across browsers — role="progressbar"
// + the value attributes make it equivalent for assistive tech.
//
// `color` is a raw CSS color value (e.g. "var(--color-success)"), not a
// Tailwind class — color-mix() derives the lighter/translucent variants
// from it directly in plain CSS, independent of Tailwind's own JIT. This
// is the same browser capability Tailwind v4's own opacity modifiers
// (e.g. border-success-subtle-border/85, used elsewhere in this app)
// already compile down to, so it's a safe baseline for this app to rely on.
const ProgressBar = ({ percent, color, ariaLabel, size = "md" }) => {
  const clamped = Math.min(Math.max(percent, 0), 100);
  const height = size === "sm" ? "h-2" : "h-3";

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`${height} rounded-full border overflow-hidden`}
      style={{
        backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`,
        borderColor: `color-mix(in srgb, ${color} 35%, transparent)`,
      }}
    >
      <div
        className="h-full rounded-full transition-all duration-300 ease-out"
        style={{
          width: `${clamped}%`,
          backgroundColor: color,
        }}
      />
    </div>
  );
};

export default React.memo(ProgressBar);
