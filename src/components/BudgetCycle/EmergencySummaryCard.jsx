import React from "react";
import { LuTriangleAlert } from "react-icons/lu";
import Card from "../ui/Card";
import { formatCurrency } from "../../utils/budgetHelpers";
import { EMERGENCY_TYPE_LABELS } from "../../utils/emergencyHelpers";

const StatBlock = ({ label, value }) => (
  <div>
    <p className="text-xs text-text-secondary">{label}</p>
    <p className="font-semibold mt-1 text-lg text-text-primary">{value}</p>
  </div>
);

// Only ever rendered when this Monthly Budget's own date window has at
// least one Emergency expense — Budget Coach's fold-in of the Emergency
// Override feature's own insight cards (count / total / most common type /
// average cost), scoped to this one month instead of a dedicated
// stand-alone Analytics page.
const EmergencySummaryCard = ({ summary }) => {
  if (!summary || summary.count === 0) return null;

  return (
    <Card padding="lg">
      <div className="flex items-center gap-2 mb-5">
        <LuTriangleAlert size={16} className="text-danger" aria-hidden="true" />
        <h6 className="text-sm font-semibold text-danger">Emergency Expenses This Month</h6>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
        <StatBlock label="Emergency Expenses" value={String(summary.count)} />
        <StatBlock label="Total Emergency Spending" value={formatCurrency(summary.total)} />
        <StatBlock label="Most Common Emergency" value={EMERGENCY_TYPE_LABELS[summary.mostCommonType] || "—"} />
        <StatBlock label="Average Emergency Cost" value={formatCurrency(summary.average)} />
      </div>
    </Card>
  );
};

export default EmergencySummaryCard;
