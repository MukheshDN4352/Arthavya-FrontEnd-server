import React from "react";
import Select from "../ui/Select";
import Textarea from "../ui/Textarea";
import ImageUploader from "../Inputs/ImageUploader";
import { EMERGENCY_TYPE_OPTIONS } from "../../utils/emergencyHelpers";
import { MIN_EMERGENCY_REASON_LENGTH, MAX_EMERGENCY_REASON_LENGTH } from "../../utils/validationLimits";

const EMERGENCY_TYPE_SELECT_OPTIONS = [
  { id: "", label: "Select an Emergency Type" },
  ...EMERGENCY_TYPE_OPTIONS.map((t) => ({ id: t.id, label: t.label })),
];

// Only ever rendered after the user explicitly clicks "Continue as
// Emergency" on EmergencyOverridePrompt — never during normal expense
// creation, keeping that everyday flow exactly as clean as it was before
// this feature existed. Independent of the expense's own Category (a
// Category "Bills" expense can still carry Emergency Type "Essential
// Utility Restoration") — two separate classifications, never merged.
const EmergencyExpenseFields = ({
  emergencyType,
  onEmergencyTypeChange,
  emergencyReason,
  onEmergencyReasonChange,
  emergencyImages,
  onEmergencyImagesChange,
  errors,
  onRemove,
}) => (
  <div className="space-y-5 rounded-md border border-danger-subtle-border bg-danger-subtle/40 p-4">
    <div className="flex items-center justify-between gap-3">
      <h5 className="text-sm font-semibold text-danger">Emergency Override Details</h5>
      <button
        type="button"
        onClick={onRemove}
        className="text-xs text-text-tertiary hover:text-text-secondary underline underline-offset-2
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded-sm"
      >
        Remove Emergency Override
      </button>
    </div>

    <div>
      <label className="text-sm text-text-secondary font-medium">Emergency Type *</label>
      <Select value={emergencyType} onChange={onEmergencyTypeChange} options={EMERGENCY_TYPE_SELECT_OPTIONS} />
      {errors.emergencyType && <p className="text-danger text-xs mt-2">{errors.emergencyType}</p>}
    </div>

    <Textarea
      label="Emergency Reason *"
      value={emergencyReason}
      onChange={(e) => onEmergencyReasonChange(e.target.value)}
      placeholder="Briefly describe the emergency..."
      rows={3}
      maxLength={MAX_EMERGENCY_REASON_LENGTH}
      error={errors.emergencyReason}
      helperText={`${emergencyReason.trim().length}/${MIN_EMERGENCY_REASON_LENGTH} characters minimum`}
    />

    <div>
      <ImageUploader
        images={emergencyImages}
        onChange={onEmergencyImagesChange}
        label="Proof Images * (at least 1 required)"
      />
      <p className="text-[11px] text-text-tertiary mt-1.5">
        Hospital bill, prescription, repair invoice, utility notice, or other supporting document.
      </p>
      {errors.emergencyProofImages && <p className="text-danger text-xs mt-2">{errors.emergencyProofImages}</p>}
    </div>
  </div>
);

export default EmergencyExpenseFields;
