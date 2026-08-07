import React, { useState } from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../Modal";
import { useAuthStore } from "../../store/useAuthStore";
import { addThousandsSeperator } from "../../utils/helper";
import { MAX_AMOUNT, MAX_AMOUNT_MESSAGE } from "../../utils/validationLimits";
import { LuWallet, LuPencil } from "react-icons/lu";

// Profile page section for viewing/editing the Opening Balance set during
// onboarding (components/routing/OnboardingRoute.jsx + pages/Auth/
// Onboarding.jsx). Reuses the exact same store action (saveOpeningBalance)
// as onboarding — one endpoint, one code path, two entry points.
const FinancialSettings = () => {
  const authUser = useAuthStore((state) => state.authUser);
  const saveOpeningBalance = useAuthStore((state) => state.saveOpeningBalance);
  const isSavingOpeningBalance = useAuthStore((state) => state.isSavingOpeningBalance);

  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState(null);

  const openEditor = () => {
    setValue(authUser?.openingBalance != null ? String(authUser.openingBalance) : "");
    setError(null);
    setIsEditing(true);
  };

  const closeEditor = () => {
    setIsEditing(false);
    setError(null);
  };

  // The modal itself (warning + explicit "Save Changes" click) IS the
  // required confirmation step — there's no accidental one-click path here.
  const handleSave = async (e) => {
    e.preventDefault();

    if (value.trim() === "") {
      setError("Opening balance is required.");
      return;
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
      setError("Enter a valid number.");
      return;
    }
    if (num < 0) {
      setError("Opening balance cannot be negative.");
      return;
    }
    if (num > MAX_AMOUNT) {
      setError(MAX_AMOUNT_MESSAGE);
      return;
    }

    setError(null);
    try {
      await saveOpeningBalance(num);
      closeEditor();
    } catch {
      // failure toast already shown by the store
    }
  };

  return (
    <>
      <Card padding="lg" className="max-w-2xl mx-auto">
        <h5 className="text-base font-semibold text-text-primary mb-1">Financial Settings</h5>
        <p className="text-sm text-text-secondary mb-6">
          The starting balance set during onboarding — it only affects your Current Balance,
          never your income or expense history.
        </p>

        <div className="flex items-center justify-between p-4 rounded-md bg-surface-sunken border border-border-hairline">
          <div className="flex items-center gap-3 text-text-secondary">
            <LuWallet size={18} className="text-primary shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm">Opening Balance</p>
              <p className="text-lg font-semibold text-text-primary mt-0.5">
                ₹{addThousandsSeperator(authUser?.openingBalance ?? 0)}
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={<LuPencil size={14} aria-hidden="true" />}
            onClick={openEditor}
          >
            Edit
          </Button>
        </div>
      </Card>

      <Modal isOpen={isEditing} onClose={closeEditor} title="Edit Opening Balance">
        <form onSubmit={handleSave} className="space-y-5">
          <p
            role="alert"
            className="text-sm text-warning bg-warning-subtle border border-warning-subtle-border rounded-md p-3"
          >
            Changing your opening balance will affect your current balance. It will not change
            your income or expense history.
          </p>

          <Input
            label="Opening Balance *"
            type="number"
            inputMode="decimal"
            min="0"
            max={MAX_AMOUNT}
            step="any"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            error={error}
            autoFocus
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={closeEditor}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={isSavingOpeningBalance}>
              {isSavingOpeningBalance ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default FinancialSettings;
