import React from "react";
import { LuTriangleAlert } from "react-icons/lu";
import Button from "../ui/Button";
import { formatCurrency } from "../../utils/budgetHelpers";

// Shown INSIDE the same Add Expense modal (not a separate stacked Modal —
// two nested Modals would both trap Escape/Tab and fight each other) once
// the backend rejects a save with `budgetExceeded: true`. Cancel returns to
// the plain expense form with every field exactly as the user left it
// (nothing was ever saved); Continue reveals the Emergency Override fields
// in that same form instead of auto-submitting — the user still has to
// fill Type/Reason/Proof and press Save again.
const EmergencyOverridePrompt = ({ overBudgetAmount, onCancel, onContinue }) => (
  <div className="flex flex-col items-center text-center gap-4 py-2">
    <div className="w-14 h-14 rounded-full flex items-center justify-center bg-danger-subtle border border-danger-subtle-border text-danger">
      <LuTriangleAlert size={26} aria-hidden="true" />
    </div>

    <div>
      <h4 className="text-lg font-semibold text-text-primary">Budget Limit Exceeded</h4>
      <p className="text-sm text-text-secondary mt-2">
        This expense exceeds your remaining budget by{" "}
        <span className="font-semibold text-danger">{formatCurrency(overBudgetAmount)}</span>.
      </p>
      <p className="text-sm text-text-secondary mt-2">
        Emergency expenses should only be recorded for genuine emergencies.
      </p>
      <p className="text-sm text-text-primary font-medium mt-4">Do you want to continue?</p>
    </div>

    <div className="flex gap-3 pt-2">
      <Button type="button" variant="secondary" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="button" variant="danger" onClick={onContinue}>
        Continue as Emergency
      </Button>
    </div>
  </div>
);

export default EmergencyOverridePrompt;
