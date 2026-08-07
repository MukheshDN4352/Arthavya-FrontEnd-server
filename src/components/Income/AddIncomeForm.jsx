import React, { useEffect, useMemo, useState } from "react";
import { format, parse, isValid, isAfter } from "date-fns";
import ImageUploader from "../Inputs/ImageUploader";
import TimePicker from "../Inputs/TimePicker";
import DatePickerField from "../Inputs/DatePickerField";
import CategoryDropdown from "../Categories/CategoryDropdown";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Button from "../ui/Button";
import { MAX_AMOUNT, MAX_AMOUNT_MESSAGE, MAX_NOTES_LENGTH } from "../../utils/validationLimits";
import { useUnsavedChangesGuard } from "../../hooks/useUnsavedChangesGuard";

// Merges a parsed "date-only" Date object with a "HH:mm" time string into a
// single Date instance — this is what gets sent to the backend as transactionDateTime.
const combineDateAndTime = (dateObj, timeStr) => {
  const [hours, minutes] = (timeStr || "00:00").split(":").map(Number);
  const combined = new Date(dateObj);
  combined.setHours(hours || 0, minutes || 0, 0, 0);
  return combined;
};

// Render this form with `key={initialIncome?._id || "new"}` from the parent
// so switching between add-mode and different edit targets remounts it fresh
// (initial state below) instead of needing an effect to resync on prop change.
const AddIncomeForm = ({ onAddIncome, onEditIncome, initialIncome, isSubmitting = false, onDirtyChange }) => {
  const isEditMode = Boolean(initialIncome);

  const [income, setIncome] = useState(() => {
    const initialDateTime = initialIncome?.transactionDateTime
      ? new Date(initialIncome.transactionDateTime)
      : null;

    return {
      name: initialIncome?.name || "",
      // initialIncome.category comes back populated (an object) from the API —
      // the dropdown just needs its id.
      category: initialIncome?.category?._id || "",
      amount: initialIncome?.amount != null ? String(initialIncome.amount) : "",
      date: initialDateTime ? format(initialDateTime, "dd-MM-yyyy") : "",
      time: initialDateTime ? format(initialDateTime, "HH:mm") : format(new Date(), "HH:mm"),
      notes: initialIncome?.notes || "",
    };
  });

  const [images, setImages] = useState(() =>
    (initialIncome?.attachments || []).map((att) => ({
      type: "existing",
      url: att.url,
      publicId: att.publicId,
    }))
  );

  const [errors, setErrors] = useState({
    name: "",
    category: "",
    amount: "",
    date: "",
    time: "",
  });

  const today = new Date();

  // Captured once, from this exact same initial render — a fixed snapshot
  // to diff future edits against, regardless of how many times the form
  // itself re-renders afterward. Plain state (never updated again) instead
  // of a ref, since its value needs to be read during render below.
  const [initialSnapshot] = useState(income);
  const [initialImageCount] = useState(images.length);
  const isDirty = useMemo(
    () => JSON.stringify(income) !== JSON.stringify(initialSnapshot) || images.length !== initialImageCount,
    [income, images, initialSnapshot, initialImageCount]
  );

  useUnsavedChangesGuard(isDirty);
  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const handleChange = (key, value) => {
    setIncome((prev) => ({ ...prev, [key]: value }));

    // Clear error when user types
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  // ===== Full Form Validation =====
  const validateForm = () => {
    let newErrors = {
      name: "",
      category: "",
      amount: "",
      date: "",
      time: "",
    };

    let isValidForm = true;
    let parsedDate = null;

    if (!income.name.trim()) {
      newErrors.name = "Name is required";
      isValidForm = false;
    }

    if (!income.category) {
      newErrors.category = "Category is required";
      isValidForm = false;
    }

    if (!income.amount || Number(income.amount) <= 0) {
      newErrors.amount = "Valid amount is required";
      isValidForm = false;
    } else if (Number(income.amount) > MAX_AMOUNT) {
      newErrors.amount = MAX_AMOUNT_MESSAGE;
      isValidForm = false;
    }

    if (!income.date) {
      newErrors.date = "Date is required";
      isValidForm = false;
    } else {
      parsedDate = parse(income.date, "dd-MM-yyyy", new Date());
      if (!isValid(parsedDate)) {
        newErrors.date = "Invalid format (dd-MM-yyyy)";
        isValidForm = false;
        parsedDate = null;
      }
    }

    if (!income.time) {
      newErrors.time = "Time is required";
      isValidForm = false;
    }

    if (parsedDate && income.time) {
      const combined = combineDateAndTime(parsedDate, income.time);
      if (isAfter(combined, today)) {
        newErrors.time = "Future date/time is not allowed";
        isValidForm = false;
      }
    }

    setErrors(newErrors);
    return isValidForm;
  };

  const handleSubmit = () => {
    // Belt-and-suspenders alongside the submit button's own disabled state
    // below — guards against a stray double-fire (e.g. Enter key + click)
    // slipping through before the button re-renders as disabled.
    if (isSubmitting) return;
    if (!validateForm()) return;

    const parsedDate = parse(income.date, "dd-MM-yyyy", new Date());
    const transactionDateTime = combineDateAndTime(parsedDate, income.time).toISOString();

    if (isEditMode) {
      onEditIncome(initialIncome._id, {
        name: income.name.trim(),
        category: income.category,
        amount: Number(income.amount),
        notes: income.notes,
        transactionDateTime,
        keepAttachmentIds: images
          .filter((img) => img.type === "existing")
          .map((img) => img.publicId),
        newAttachments: images
          .filter((img) => img.type === "new")
          .map((img) => img.base64),
      });
      return;
    }

    onAddIncome({
      name: income.name.trim(),
      category: income.category,
      amount: Number(income.amount),
      notes: income.notes,
      transactionDateTime,
      attachments: images.map((img) => img.base64),
    });

    // Reset form after submit
    setIncome({
      name: "",
      category: "",
      amount: "",
      date: "",
      time: format(new Date(), "HH:mm"),
      notes: "",
    });
    setImages([]);
  };

  return (
    <div className="space-y-6">
      {/* Name */}
      <Input
        label="Name *"
        type="text"
        value={income.name}
        onChange={(e) => handleChange("name", e.target.value)}
        placeholder="e.g. July Salary, Freelance payout..."
        error={errors.name}
      />

      {/* Category */}
      <div>
        <label className="text-sm text-text-secondary font-medium">Category *</label>
        <CategoryDropdown
          type="income"
          value={income.category}
          onChange={(value) => handleChange("category", value)}
        />
        {errors.category && (
          <p className="text-danger text-xs mt-2">{errors.category}</p>
        )}
      </div>

      {/* Amount */}
      <Input
        label="Amount *"
        type="number"
        min="0"
        max={MAX_AMOUNT}
        value={income.amount}
        onChange={(e) => handleChange("amount", e.target.value)}
        error={errors.amount}
      />

      {/* Date + Time */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <DatePickerField
          label="Date *"
          value={income.date}
          onChange={(value) => handleChange("date", value)}
          error={errors.date}
          disabledMatcher={{ after: today }}
        />

        <div>
          <label className="text-sm text-text-secondary font-medium">Time *</label>
          <TimePicker
            value={income.time}
            onChange={(value) => handleChange("time", value)}
          />
          {errors.time && (
            <p className="text-danger text-xs mt-2">{errors.time}</p>
          )}
        </div>
      </div>

      {/* Notes */}
      <Textarea
        label="Notes (optional)"
        value={income.notes}
        onChange={(e) => handleChange("notes", e.target.value)}
        placeholder="Any additional details..."
        rows={2}
        maxLength={MAX_NOTES_LENGTH}
      />

      {/* Attachments */}
      <ImageUploader images={images} onChange={setImages} />

      {/* Submit */}
      <div className="flex justify-end pt-4">
        <Button variant="primary" onClick={handleSubmit} loading={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditMode ? "Save Changes" : "Add Income"}
        </Button>
      </div>
    </div>
  );
};

export default AddIncomeForm;
