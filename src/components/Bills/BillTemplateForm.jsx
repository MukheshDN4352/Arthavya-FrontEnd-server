import React, { useState } from "react";
import { format, parse, isValid } from "date-fns";
import CategoryDropdown from "../Categories/CategoryDropdown";
import DatePickerField from "../Inputs/DatePickerField";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Button from "../ui/Button";
import {
  REPEAT_TYPE_OPTIONS,
  isBeforeToday,
  toUTCDateOnlyISOString,
  DUE_DATE_PAST_ERROR,
} from "../../utils/billHelpers";
import { MAX_AMOUNT, MAX_AMOUNT_MESSAGE, MAX_NOTES_LENGTH } from "../../utils/validationLimits";

const toDateFieldValue = (date) => (date ? format(new Date(date), "dd-MM-yyyy") : "");

// The first due date is immutable after creation (see billController.js —
// it anchors every generated instance's periodKey), so this only ever
// needs to reject a past date at creation time. Editing can never resubmit
// this field at all, so a bill's due date can never be moved into the past
// from Edit either.
const todayStartOfDay = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const BillTemplateForm = ({ initialTemplate = null, onSubmit, onCancel, isSubmitting }) => {
  const isEdit = Boolean(initialTemplate);

  const [name, setName] = useState(initialTemplate?.name || "");
  const [amount, setAmount] = useState(
    initialTemplate?.amount != null ? String(initialTemplate.amount) : ""
  );
  const [category, setCategory] = useState(initialTemplate?.category?._id || "");
  const [recurrence, setRecurrence] = useState(initialTemplate?.recurrence || "monthly");
  const [startDueDate, setStartDueDate] = useState(
    toDateFieldValue(initialTemplate?.startDueDate) || format(new Date(), "dd-MM-yyyy")
  );
  const [endDate, setEndDate] = useState(toDateFieldValue(initialTemplate?.endDate));
  const [notes, setNotes] = useState(initialTemplate?.notes || "");
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!amount || Number(amount) <= 0) newErrors.amount = "Valid amount is required";
    else if (Number(amount) > MAX_AMOUNT) newErrors.amount = MAX_AMOUNT_MESSAGE;

    const parsedStart = parse(startDueDate, "dd-MM-yyyy", new Date());
    if (!startDueDate) {
      newErrors.startDueDate = "First due date is required";
    } else if (!isValid(parsedStart)) {
      newErrors.startDueDate = "Invalid format (dd-MM-yyyy)";
    } else if (!isEdit && isBeforeToday(parsedStart)) {
      // Bills & Dues tracks upcoming/current obligations, not history — a
      // past payment belongs in Expenses instead. Editing never resubmits
      // this field (it's immutable — see below), so this only needs to
      // guard creation.
      newErrors.startDueDate = DUE_DATE_PAST_ERROR;
    }

    let parsedEnd = null;
    if (endDate) {
      parsedEnd = parse(endDate, "dd-MM-yyyy", new Date());
      if (!isValid(parsedEnd)) {
        newErrors.endDate = "Invalid format (dd-MM-yyyy)";
      } else if (isValid(parsedStart) && parsedEnd < parsedStart) {
        newErrors.endDate = "End date cannot be before the first due date";
      }
    }

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }
    setErrors({});

    const commonFields = {
      name: name.trim(),
      amount: Number(amount),
      category: category || null,
      endDate: recurrence === "one_time" || !parsedEnd ? null : toUTCDateOnlyISOString(parsedEnd),
      notes,
    };

    try {
      if (isEdit) {
        await onSubmit(commonFields);
      } else {
        await onSubmit({ ...commonFields, recurrence, startDueDate: toUTCDateOnlyISOString(parsedStart) });
      }
    } catch {
      // failure toast already shown by the store
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Name */}
      <Input
        label="Bill Name *"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. House Rent, Electricity Bill..."
        error={errors.name}
      />

      {/* Amount */}
      <Input
        label="Amount *"
        type="number"
        min="0"
        max={MAX_AMOUNT}
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        error={errors.amount}
      />

      {/* Category */}
      <div>
        <label className="text-sm text-text-secondary font-medium">Category (optional)</label>
        <CategoryDropdown type="expense" value={category} onChange={setCategory} />
        <p className="text-[11px] text-text-tertiary mt-1.5">
          Used to file the expense automatically when you settle this bill. Falls back to
          Miscellaneous if left blank.
        </p>
      </div>

      {/* Repeat */}
      <div>
        <label className="text-sm text-text-secondary font-medium">Repeat *</label>
        <div className="flex gap-2 mt-2">
          {REPEAT_TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={isEdit}
              onClick={() => setRecurrence(opt.id)}
              className={`flex-1 py-2.5 rounded-md border text-sm font-medium transition-colors duration-150
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                recurrence === opt.id
                  ? "bg-primary-subtle border-primary-subtle-border text-primary"
                  : "bg-surface-sunken border-border-hairline text-text-secondary hover:text-text-primary"
              } ${isEdit ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {isEdit && (
          <p className="text-[11px] text-text-tertiary mt-1.5">
            Repeat type can&apos;t be changed after a bill is created.
          </p>
        )}
      </div>

      {/* Dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <DatePickerField
          label="First Due Date *"
          value={startDueDate}
          onChange={setStartDueDate}
          disabled={isEdit}
          error={errors.startDueDate}
          disabledMatcher={{ before: todayStartOfDay() }}
        />

        {recurrence !== "one_time" && (
          <DatePickerField
            label="End Date (optional)"
            value={endDate}
            onChange={setEndDate}
            allowClear
            error={errors.endDate}
          />
        )}
      </div>

      {/* Notes */}
      <Textarea
        label="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Any additional details..."
        rows={2}
        maxLength={MAX_NOTES_LENGTH}
      />

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {isSubmitting ? "Saving..." : isEdit ? "Save Changes" : "Create Bill"}
        </Button>
      </div>
    </form>
  );
};

export default BillTemplateForm;
