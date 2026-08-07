import React, { useMemo } from "react";
import { LuWallet } from "react-icons/lu";
import BudgetCard from "./BudgetCard";
import CustomBudgetChildRow from "./CustomBudgetChildRow";
import { SkeletonGrid } from "../ui/Skeleton";

// GET /budgetCycle/getAll returns one flat, mixed monthly+custom array
// (each custom item carries `parentBudgetID`) — this is where that gets
// grouped into "one month, beside the Custom Budgets reserving money from
// it" instead of scattering both types across an undifferentiated grid
// with no visual link back to the month that funds them.
const groupCycles = (cycles) => {
  const monthly = cycles.filter((cycle) => cycle.budgetType !== "custom");
  const monthlyIds = new Set(monthly.map((cycle) => cycle._id));
  const customByParent = new Map();
  const orphanCustom = [];

  cycles.forEach((cycle) => {
    if (cycle.budgetType !== "custom") return;
    if (cycle.parentBudgetID && monthlyIds.has(cycle.parentBudgetID)) {
      if (!customByParent.has(cycle.parentBudgetID)) customByParent.set(cycle.parentBudgetID, []);
      customByParent.get(cycle.parentBudgetID).push(cycle);
    } else {
      // Its Monthly parent isn't in this same list — shouldn't happen in
      // practice, but shown rather than silently dropped.
      orphanCustom.push(cycle);
    }
  });

  return { monthly, customByParent, orphanCustom };
};

const MonthlyBudgetGroup = ({ cycle, customBudgets, onSelect }) => {
  const hasCustomBudgets = customBudgets.length > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4 items-start">
      <BudgetCard cycle={cycle} onSelect={onSelect} />
      {hasCustomBudgets ? (
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-text-tertiary px-0.5">
            Custom Budgets ({customBudgets.length})
          </p>
          {customBudgets.map((child) => (
            <CustomBudgetChildRow key={child._id} cycle={child} onSelect={onSelect} />
          ))}
        </div>
      ) : (
        <div className="h-full flex flex-col items-center justify-center gap-2 py-8 px-4 rounded-lg border border-dashed border-border-hairline text-center">
          <LuWallet size={18} className="text-text-tertiary" aria-hidden="true" />
          <p className="text-sm text-text-tertiary">No custom budgets for this month.</p>
        </div>
      )}
    </div>
  );
};

// Header, tabs, and the Create modal all live on the BudgetCycle page
// itself; this just lays out whichever list (active or history) is
// currently selected — one row per Monthly Budget, beside the Custom
// Budgets reserving money from it (always visible, no expand/collapse),
// plus a defensive flat grid for any (normally nonexistent) orphaned
// Custom Budgets.
const BudgetCycleOverview = ({ cycles, isLoading, emptyMessage, onSelect }) => {
  const { monthly, customByParent, orphanCustom } = useMemo(() => groupCycles(cycles), [cycles]);

  if (isLoading && cycles.length === 0) {
    return <SkeletonGrid count={3} />;
  }

  if (cycles.length === 0) {
    return <p className="text-text-secondary text-sm text-center py-10">{emptyMessage}</p>;
  }

  return (
    <div className="space-y-4">
      {monthly.map((cycle) => (
        <MonthlyBudgetGroup
          key={cycle._id}
          cycle={cycle}
          customBudgets={customByParent.get(cycle._id) || []}
          onSelect={onSelect}
        />
      ))}

      {orphanCustom.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 pt-1">
          {orphanCustom.map((cycle) => (
            <BudgetCard key={cycle._id} cycle={cycle} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
};

export default BudgetCycleOverview;
