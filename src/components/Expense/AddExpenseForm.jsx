import React, { useEffect, useMemo, useRef, useState } from "react";
import { format, parse, isValid, isAfter } from "date-fns";
import ImageUploader from "../Inputs/ImageUploader";
import TimePicker from "../Inputs/TimePicker";
import DatePickerField from "../Inputs/DatePickerField";
import CategoryDropdown from "../Categories/CategoryDropdown";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Button from "../ui/Button";
import Select from "../ui/Select";
import EmergencyOverridePrompt from "./EmergencyOverridePrompt";
import EmergencyExpenseFields from "./EmergencyExpenseFields";
import { MAX_AMOUNT, MAX_AMOUNT_MESSAGE, MAX_NOTES_LENGTH, MIN_EMERGENCY_REASON_LENGTH } from "../../utils/validationLimits";
import { useUnsavedChangesGuard } from "../../hooks/useUnsavedChangesGuard";
import { useBudgetCycleStore } from "../../store/useBudgetCycleStore";
import { toUTCDateOnlyISOString } from "../../utils/billHelpers";

const NO_BUDGET_TAG_OPTION = { id: "", label: "None" };

// Merges a parsed "date-only" Date object with a "HH:mm" time string into a
// single Date instance — this is what gets sent to the backend as transactionDateTime.
const combineDateAndTime = (dateObj, timeStr) => {
  const [hours, minutes] = (timeStr || "00:00").split(":").map(Number);
  const combined = new Date(dateObj);
  combined.setHours(hours || 0, minutes || 0, 0, 0);
  return combined;
};

// Render this form with `key={initialExpense?._id || "new"}` from the parent
// so switching between add-mode and different edit targets remounts it fresh
// (initial state below) instead of needing an effect to resync on prop change.
const AddExpenseForm = ({ onAddExpense, onEditExpense, initialExpense, isSubmitting = false, onDirtyChange }) => {
  const isEditMode = Boolean(initialExpense);

  const budgetTags = useBudgetCycleStore((state) => state.budgetTags);
  const isFetchingBudgetTags = useBudgetCycleStore((state) => state.isFetchingBudgetTags);
  const fetchBudgetTags = useBudgetCycleStore((state) => state.fetchBudgetTags);
  const clearBudgetTags = useBudgetCycleStore((state) => state.clearBudgetTags);

  const budgetTagOptions = useMemo(
    () => [NO_BUDGET_TAG_OPTION, ...budgetTags.map((tag) => ({ id: tag._id, label: tag.name }))],
    [budgetTags]
  );

  const [expense, setExpense] = useState(() => {
    const initialDateTime = initialExpense?.transactionDateTime
      ? new Date(initialExpense.transactionDateTime)
      : null;

    return {
      name: initialExpense?.name || "",
      // initialExpense.category comes back populated (an object) from the API —
      // the dropdown just needs its id.
      category: initialExpense?.category?._id || "",
      amount: initialExpense?.amount != null ? String(initialExpense.amount) : "",
      date: initialDateTime ? format(initialDateTime, "dd-MM-yyyy") : "",
      time: initialDateTime ? format(initialDateTime, "HH:mm") : format(new Date(), "HH:mm"),
      notes: initialExpense?.notes || "",
      // Never populated by the API (bare ObjectId or null) — unlike category,
      // no ._id unwrapping needed here.
      budgetTagId: initialExpense?.budgetTagId || "",
    };
  });

  const [images, setImages] = useState(() =>
    (initialExpense?.attachments || []).map((att) => ({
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

  // ===== Emergency Budget Override =====
  // Only ever reachable from CREATE mode (`onEditExpense` never sees these
  // fields at all — editing an over-budget expense stays a hard block, see
  // expenseController.js's updateExpense). Emergency-specific state lives
  // entirely here, separate from the plain `expense`/`errors` state above,
  // so the everyday add-expense path can't accidentally pick any of it up.
  const [showOverridePrompt, setShowOverridePrompt] = useState(false);
  const [overBudgetAmount, setOverBudgetAmount] = useState(0);
  const [isEmergencyMode, setIsEmergencyMode] = useState(false);
  const [emergencyType, setEmergencyType] = useState("");
  const [emergencyReason, setEmergencyReason] = useState("");
  const [emergencyImages, setEmergencyImages] = useState([]);
  const [emergencyErrors, setEmergencyErrors] = useState({
    emergencyType: "",
    emergencyReason: "",
    emergencyProofImages: "",
  });
  // Emergency Override Details renders far below the fold of an already-long
  // form — without this, "Continue as Emergency" swaps the prompt back for
  // the full form but leaves the user staring at the top of it, with no
  // indication the new section even appeared, unless they scroll down
  // themselves. Scrolled into view (inside the modal's own scroll
  // container) the instant the section mounts, instead of relying on that.
  const emergencyFieldsRef = useRef(null);

  useEffect(() => {
    if (isEmergencyMode) {
      emergencyFieldsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [isEmergencyMode]);

  const today = new Date();

  // Captured once, from this exact same initial render — a fixed snapshot
  // to diff future edits against, regardless of how many times the form
  // itself re-renders afterward. Plain state (never updated again) instead
  // of a ref, since its value needs to be read during render below.
  const [initialSnapshot] = useState(expense);
  const [initialImageCount] = useState(images.length);
  // isEmergencyMode alone is enough to flag "dirty" once entered — a user
  // who's typed an Emergency Reason and picked proof images has real work
  // to lose even if the base expense fields haven't changed since open.
  const isDirty = useMemo(
    () =>
      JSON.stringify(expense) !== JSON.stringify(initialSnapshot) ||
      images.length !== initialImageCount ||
      isEmergencyMode,
    [expense, images, initialSnapshot, initialImageCount, isEmergencyMode]
  );

  useUnsavedChangesGuard(isDirty);
  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const handleChange = (key, value) => {
    setExpense((prev) => ({ ...prev, [key]: value }));

    // Clear error when user starts typing
    setErrors((prev) => ({ ...prev, [key]: "" }));

    if (key === "budgetTagId") {
      setTagClearedNotice(false);
    }
  };

  // Budget Tag eligibility is keyed on the EXPENSE DATE, never today's date
  // — encoded the same way the backend expects (UTC midnight of the picked
  // calendar day), matching how Custom Budget start/end dates are
  // themselves stored (see CreateBudgetCycle.jsx's handleSubmit). A plain
  // `parsed.toISOString()` would bake in the browser's local UTC offset —
  // for any timezone ahead of UTC that silently rolls the date back a day
  // once the backend reads it, making a same-day Custom Budget's tag never
  // show up. Recomputed only when the date string actually changes (not on
  // every keystroke of a still-invalid partial date), which also debounces
  // the fetch for free — DatePickerField only calls onChange on a discrete
  // date pick or a fully-typed valid date, never mid-keystroke garbage.
  const expenseDateISO = useMemo(() => {
    if (!expense.date) return null;
    const parsed = parse(expense.date, "dd-MM-yyyy", new Date());
    return isValid(parsed) ? toUTCDateOnlyISOString(parsed) : null;
  }, [expense.date]);

  const [tagClearedNotice, setTagClearedNotice] = useState(false);

  useEffect(() => {
    if (!expenseDateISO) {
      clearBudgetTags();
      return undefined;
    }

    let cancelled = false;
    (async () => {
      const tags = await fetchBudgetTags(expenseDateISO);
      if (cancelled) return;
      // Re-validate whatever tag is currently selected against the FRESH
      // list for this date — if it's no longer eligible (date changed out
      // of range, or the budget completed/archived meanwhile), clear it
      // instead of silently submitting a now-invalid selection.
      setExpense((prev) => {
        if (!prev.budgetTagId) return prev;
        const stillValid = (tags || []).some((tag) => tag._id === prev.budgetTagId);
        if (stillValid) return prev;
        setTagClearedNotice(true);
        return { ...prev, budgetTagId: "" };
      });
    })();

    return () => {
      cancelled = true;
    };
    // Intentionally keyed only on the date — re-running this on every
    // budgetTagId change would refetch on the user's own tag selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expenseDateISO]);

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

    if (!expense.name.trim()) {
      newErrors.name = "Name is required";
      isValidForm = false;
    }

    if (!expense.category) {
      newErrors.category = "Category is required";
      isValidForm = false;
    }

    if (!expense.amount || Number(expense.amount) <= 0) {
      newErrors.amount = "Valid amount is required";
      isValidForm = false;
    } else if (Number(expense.amount) > MAX_AMOUNT) {
      newErrors.amount = MAX_AMOUNT_MESSAGE;
      isValidForm = false;
    }

    if (!expense.date) {
      newErrors.date = "Date is required";
      isValidForm = false;
    } else {
      parsedDate = parse(expense.date, "dd-MM-yyyy", new Date());
      if (!isValid(parsedDate)) {
        newErrors.date = "Invalid format (dd-MM-yyyy)";
        isValidForm = false;
        parsedDate = null;
      }
    }

    if (!expense.time) {
      newErrors.time = "Time is required";
      isValidForm = false;
    }

    if (parsedDate && expense.time) {
      const combined = combineDateAndTime(parsedDate, expense.time);
      if (isAfter(combined, today)) {
        newErrors.time = "Future date/time is not allowed";
        isValidForm = false;
      }
    }

    setErrors(newErrors);
    return isValidForm;
  };

  // ===== Emergency Fields Validation =====
  const validateEmergencyFields = () => {
    const newErrors = { emergencyType: "", emergencyReason: "", emergencyProofImages: "" };
    let isValidForm = true;

    if (!emergencyType) {
      newErrors.emergencyType = "Select an Emergency Type";
      isValidForm = false;
    }
    if (emergencyReason.trim().length < MIN_EMERGENCY_REASON_LENGTH) {
      newErrors.emergencyReason = `Emergency Reason must be at least ${MIN_EMERGENCY_REASON_LENGTH} characters`;
      isValidForm = false;
    }
    if (emergencyImages.length === 0) {
      newErrors.emergencyProofImages = "At least one proof image is required";
      isValidForm = false;
    }

    setEmergencyErrors(newErrors);
    return isValidForm;
  };

  const emergencyFieldsValid =
    Boolean(emergencyType) && emergencyReason.trim().length >= MIN_EMERGENCY_REASON_LENGTH && emergencyImages.length > 0;

  const resetEmergencyState = () => {
    setShowOverridePrompt(false);
    setIsEmergencyMode(false);
    setEmergencyType("");
    setEmergencyReason("");
    setEmergencyImages([]);
    setEmergencyErrors({ emergencyType: "", emergencyReason: "", emergencyProofImages: "" });
  };

  const handleSubmit = async () => {
    // Belt-and-suspenders alongside the submit button's own disabled state
    // below — guards against a stray double-fire (e.g. Enter key + click)
    // slipping through before the button re-renders as disabled.
    if (isSubmitting) return;
    if (!validateForm()) return;
    if (isEmergencyMode && !validateEmergencyFields()) return;

    const parsedDate = parse(expense.date, "dd-MM-yyyy", new Date());
    const transactionDateTime = combineDateAndTime(parsedDate, expense.time).toISOString();

    if (isEditMode) {
      onEditExpense(initialExpense._id, {
        name: expense.name.trim(),
        category: expense.category,
        amount: Number(expense.amount),
        notes: expense.notes,
        transactionDateTime,
        budgetTagId: expense.budgetTagId || null,
        keepAttachmentIds: images
          .filter((img) => img.type === "existing")
          .map((img) => img.publicId),
        newAttachments: images
          .filter((img) => img.type === "new")
          .map((img) => img.base64),
      });
      return;
    }

    const payload = {
      name: expense.name.trim(),
      category: expense.category,
      amount: Number(expense.amount),
      notes: expense.notes,
      transactionDateTime,
      budgetTagId: expense.budgetTagId || null,
      attachments: images.map((img) => img.base64),
    };
    if (isEmergencyMode) {
      payload.isEmergency = true;
      payload.emergencyType = emergencyType;
      payload.emergencyReason = emergencyReason.trim();
      payload.emergencyProofImages = emergencyImages.map((img) => img.base64);
    }

    // Awaited (this used to fire-and-forget, resetting the form before the
    // request even resolved) so a rejection — including a budgetExceeded
    // one — can be caught here instead of silently discarding what the user
    // typed. onAddExpense/onEditExpense now both reject on failure (see
    // useExpenseStore.js), matching each other.
    try {
      await onAddExpense(payload);
    } catch (error) {
      if (error.response?.data?.budgetExceeded) {
        setOverBudgetAmount(error.response.data.overBudgetAmount || 0);
        setShowOverridePrompt(true);
      }
      // Any other failure: the store already showed an error toast: leave
      // the form exactly as the user left it so nothing typed is lost.
      return;
    }

    // Success — reset everything, including any Emergency Override state.
    setExpense({
      name: "",
      category: "",
      amount: "",
      date: "",
      time: format(new Date(), "HH:mm"),
      notes: "",
      budgetTagId: "",
    });
    setImages([]);
    resetEmergencyState();
  };

  // Replaces the whole form body while the user decides — not a second
  // stacked Modal (two would both trap Escape/Tab and fight each other),
  // just an alternate view inside this same modal. Cancel returns to the
  // form with every field exactly as it was; Continue reveals the
  // Emergency Override fields in that same form instead of auto-submitting.
  if (showOverridePrompt) {
    return (
      <EmergencyOverridePrompt
        overBudgetAmount={overBudgetAmount}
        onCancel={() => setShowOverridePrompt(false)}
        onContinue={() => {
          setShowOverridePrompt(false);
          setIsEmergencyMode(true);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Name */}
      <Input
        label="Name *"
        type="text"
        value={expense.name}
        onChange={(e) => handleChange("name", e.target.value)}
        placeholder="e.g. Zomato order, Grocery run..."
        error={errors.name}
      />

      {/* Category */}
      <div>
        <label className="text-sm text-text-secondary font-medium">Category *</label>
        <CategoryDropdown
          type="expense"
          value={expense.category}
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
        value={expense.amount}
        onChange={(e) => handleChange("amount", e.target.value)}
        error={errors.amount}
      />

      {/* Date + Time */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <DatePickerField
          label="Date *"
          value={expense.date}
          onChange={(value) => handleChange("date", value)}
          error={errors.date}
          disabledMatcher={{ after: today }}
        />

        <div>
          <label className="text-sm text-text-secondary font-medium">Time *</label>
          <TimePicker
            value={expense.time}
            onChange={(value) => handleChange("time", value)}
          />
          {errors.time && (
            <p className="text-danger text-xs mt-2">{errors.time}</p>
          )}
        </div>
      </div>

      {/* Budget Tag — optional link to a Custom Budget (festival, vacation,
          wedding...) this expense should also count against. Eligibility
          is entirely server-determined from the Expense Date above (never
          today's date) — this never offers a budget the backend wouldn't
          also accept, so there's nothing to reject after the fact. Placed
          after Date/Time so the dependency reads naturally: pick a date,
          then see which budgets are eligible for it. */}
      <div>
        <Select
          label="Budget Tag (optional)"
          value={expense.budgetTagId}
          onChange={(value) => handleChange("budgetTagId", value)}
          options={expenseDateISO ? budgetTagOptions : [NO_BUDGET_TAG_OPTION]}
        />
        {!expenseDateISO && (
          <p className="text-text-tertiary text-xs mt-1.5">Pick an expense date to see eligible budgets.</p>
        )}
        {expenseDateISO && !isFetchingBudgetTags && budgetTags.length === 0 && (
          <p className="text-text-tertiary text-xs mt-1.5">No active budget available for the selected expense date.</p>
        )}
        {tagClearedNotice && (
          <p className="text-warning text-xs mt-1.5">Selected budget cleared — not valid for the new expense date.</p>
        )}
      </div>

      {/* Notes */}
      <Textarea
        label="Notes (optional)"
        value={expense.notes}
        onChange={(e) => handleChange("notes", e.target.value)}
        placeholder="Any additional details..."
        rows={2}
        maxLength={MAX_NOTES_LENGTH}
      />

      {/* Attachments */}
      <ImageUploader images={images} onChange={setImages} />

      {/* Emergency Override — only ever present after "Continue as
          Emergency" was clicked on EmergencyOverridePrompt; never visible
          during normal expense entry. */}
      {isEmergencyMode && (
        <div ref={emergencyFieldsRef}>
          <EmergencyExpenseFields
            emergencyType={emergencyType}
            onEmergencyTypeChange={setEmergencyType}
            emergencyReason={emergencyReason}
            onEmergencyReasonChange={setEmergencyReason}
            emergencyImages={emergencyImages}
            onEmergencyImagesChange={setEmergencyImages}
            errors={emergencyErrors}
            onRemove={resetEmergencyState}
          />
        </div>
      )}

      {/* Submit */}
      <div className="flex justify-end pt-4">
        <Button
          variant="primary"
          onClick={handleSubmit}
          loading={isSubmitting}
          disabled={isEmergencyMode && !emergencyFieldsValid}
        >
          {isSubmitting ? "Saving..." : isEditMode ? "Save Changes" : "Add Expense"}
        </Button>
      </div>
    </div>
  );
};

export default AddExpenseForm;
