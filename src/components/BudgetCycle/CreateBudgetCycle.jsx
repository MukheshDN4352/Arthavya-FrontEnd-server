import React, { useEffect, useMemo, useState } from "react";
import { useBudgetCycleStore } from "../../store/useBudgetCycleStore";
import { useCategoryStore } from "../../store/useCategoryStore";
import { useBillStore } from "../../store/useBillStore";
import { parse, isValid, isAfter } from "date-fns";
import moment from "moment";
import { LuCalendarClock, LuCheck, LuLightbulb } from "react-icons/lu";
import DatePickerField from "../Inputs/DatePickerField";
import { CategoryIcon } from "../../utils/categoryOptions";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Select from "../ui/Select";
import { Skeleton } from "../ui/Skeleton";
import { MAX_AMOUNT, MAX_AMOUNT_MESSAGE, MAX_CUSTOM_BUDGETS_PER_MONTH } from "../../utils/validationLimits";
import { formatCurrency, CUSTOM_BUDGET_PURPOSE_OPTIONS, CUSTOM_BUDGET_PURPOSE_LABELS } from "../../utils/budgetHelpers";

const RESERVED_LESS_THAN_LIMIT_MESSAGE =
  "Budget limit must be greater than or equal to the total amount reserved for selected bills.";
const EXCEEDS_ALLOCATION_MESSAGE =
  "Custom Budget limit exceeds the remaining allocatable amount for this monthly budget.";

const PURPOSE_OPTIONS = CUSTOM_BUDGET_PURPOSE_OPTIONS;
const PURPOSE_LABELS = CUSTOM_BUDGET_PURPOSE_LABELS;

// The next 12 calendar months (this one first) — a Monthly Budget is
// always exactly one of these, never a free-form date range. Computed with
// UTC month boundaries so it lines up with the backend's own canonical
// bounds (see budgetAnalytics.js getCanonicalMonthBounds).
const buildMonthOptions = () => {
  const now = new Date();
  const options = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const year = d.getFullYear();
    const month = d.getMonth();
    const startDate = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
    const endDate = new Date(Date.UTC(year, month + 1, 0, 23, 59, 59, 999));
    options.push({
      id: `${year}-${String(month + 1).padStart(2, "0")}`,
      label: startDate.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }),
      startDate,
      endDate,
    });
  }
  return options;
};

// selectedMonth.startDate/endDate are UTC day boundaries (see above), not
// real instants — date-fns' `format()` reads a Date's LOCAL fields, so
// formatting endDate (UTC 23:59:59.999) directly would default the End
// Date field to the 1st of the NEXT month for any timezone ahead of UTC.
// Reads the UTC calendar fields directly instead.
const formatUTCDateOnly = (date) =>
  `${String(date.getUTCDate()).padStart(2, "0")}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${date.getUTCFullYear()}`;

const SummaryRow = ({ label, value, tone }) => (
  <div className="flex items-center justify-between py-2.5 border-b border-border-hairline last:border-0">
    <span className="text-sm text-text-secondary">{label}</span>
    <span
      className={`text-base font-bold ${
        tone === "danger" ? "text-danger" : tone === "success" ? "text-success" : "text-text-primary"
      }`}
    >
      {value}
    </span>
  </div>
);

// ============================================================
// MONTHLY BUDGET — the parent financial plan for one calendar month.
// ============================================================
const MonthlyBudgetForm = ({ onSuccess }) => {
  const createBudgetCycle = useBudgetCycleStore((state) => state.createBudgetCycle);
  const isCreatingBudgetCycle = useBudgetCycleStore((state) => state.isCreatingBudgetCycle);
  const activeBudgetCycles = useBudgetCycleStore((state) => state.activeBudgetCycles);
  const fetchActiveBudgetCycles = useBudgetCycleStore((state) => state.fetchActiveBudgetCycles);
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);

  const billsInRange = useBillStore((state) => state.billsInRange);
  const isFetchingBillsInRange = useBillStore((state) => state.isFetchingBillsInRange);
  const fetchBillsInRange = useBillStore((state) => state.fetchBillsInRange);
  const clearBillsInRange = useBillStore((state) => state.clearBillsInRange);

  const monthOptions = useMemo(() => buildMonthOptions(), []);

  useEffect(() => {
    fetchCategories();
    fetchActiveBudgetCycles();
    return () => clearBillsInRange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchCategories]);

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === "expense" && !c.isArchived),
    [categories]
  );

  const [monthId, setMonthId] = useState(monthOptions[0].id);
  const selectedMonth = monthOptions.find((m) => m.id === monthId) || monthOptions[0];

  // One Monthly Budget per calendar month — the backend rejects a
  // duplicate outright, but checking here means the user never gets that
  // far: the Create button is disabled and the reason is shown up front.
  const existingMonthlyBudget = activeBudgetCycles.find(
    (c) => c.budgetType !== "custom" && moment(c.startDate).format("YYYY-MM") === monthId
  );

  const [upperLimitAmount, setUpperLimitAmount] = useState("");
  const [amountError, setAmountError] = useState("");
  const [trackAll, setTrackAll] = useState(true);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [categoriesError, setCategoriesError] = useState("");
  const [selectedBillIds, setSelectedBillIds] = useState([]);

  const toggleCategory = (id) => {
    setSelectedCategories((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
    setCategoriesError("");
  };

  const toggleBill = (id) => {
    setSelectedBillIds((prev) => (prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]));
  };

  // Auto-fetch bills whenever the selected month changes.
  useEffect(() => {
    fetchBillsInRange(selectedMonth.startDate.toISOString(), selectedMonth.endDate.toISOString());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthId]);

  // New fetch results start fully selected — no mandatory/optional flag
  // exists on a bill in this app, so every reservable bill defaults to
  // selected and the user deselects whichever ones they don't want.
  useEffect(() => {
    setSelectedBillIds(billsInRange.map((b) => b._id));
  }, [billsInRange]);

  const reservedBillsTotal = useMemo(
    () =>
      billsInRange
        .filter((b) => selectedBillIds.includes(b._id))
        .reduce((sum, b) => sum + Number(b.amount), 0),
    [billsInRange, selectedBillIds]
  );

  const budgetLimitNum = Number(upperLimitAmount) || 0;
  const availableForSpending = budgetLimitNum - reservedBillsTotal;
  const limitBelowReserved = upperLimitAmount !== "" && budgetLimitNum < reservedBillsTotal;

  const canSubmit =
    upperLimitAmount &&
    budgetLimitNum > 0 &&
    budgetLimitNum <= MAX_AMOUNT &&
    !limitBelowReserved &&
    !existingMonthlyBudget;

  const handleSubmit = async () => {
    let hasError = false;
    if (!upperLimitAmount || budgetLimitNum <= 0) {
      setAmountError("Valid budget amount is required");
      hasError = true;
    } else if (budgetLimitNum > MAX_AMOUNT) {
      setAmountError(MAX_AMOUNT_MESSAGE);
      hasError = true;
    } else if (limitBelowReserved) {
      setAmountError(RESERVED_LESS_THAN_LIMIT_MESSAGE);
      hasError = true;
    } else {
      setAmountError("");
    }
    if (!trackAll && selectedCategories.length === 0) {
      setCategoriesError("Select at least one category, or switch to All Categories");
      hasError = true;
    }
    if (hasError || existingMonthlyBudget) return;

    const res = await createBudgetCycle({
      budgetType: "monthly",
      startDate: selectedMonth.startDate.toISOString(),
      endDate: selectedMonth.endDate.toISOString(),
      upperLimitAmount: budgetLimitNum,
      categories: trackAll ? [] : selectedCategories,
      reservedBillInstances: selectedBillIds,
    });

    if (res) onSuccess();
  };

  return (
    <div className="space-y-6">
      {/* Month */}
      <Select label="Month *" value={monthId} onChange={setMonthId} options={monthOptions} />

      {existingMonthlyBudget && (
        <p className="text-sm text-danger bg-danger-subtle border border-danger-subtle-border rounded-md px-4 py-3">
          A Monthly Budget already exists for {selectedMonth.label}.
        </p>
      )}

      {/* Upcoming Bills — auto-fetched for the selected month */}
      <div>
        <label className="text-sm text-text-secondary font-medium">Upcoming Bills</label>
        <p className="text-[11px] text-text-tertiary mt-0.5 mb-2">
          Bills due this month. Uncheck any you don't want to reserve money for.
        </p>

        {isFetchingBillsInRange ? (
          <div className="space-y-2">
            <Skeleton className="w-full h-12 rounded-md" />
            <Skeleton className="w-full h-12 rounded-md" />
          </div>
        ) : billsInRange.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-6 text-center bg-surface-sunken rounded-md border border-border-hairline">
            <LuCalendarClock size={20} className="text-text-tertiary" aria-hidden="true" />
            <p className="text-sm text-text-secondary">No bills due this month.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {billsInRange.map((bill) => {
              const isChecked = selectedBillIds.includes(bill._id);
              return (
                <label
                  key={bill._id}
                  className={`flex items-center gap-3 p-3 rounded-md border cursor-pointer transition-colors duration-150 ${
                    isChecked
                      ? "bg-primary-subtle border-primary-subtle-border"
                      : "bg-surface-sunken border-border-hairline hover:border-border-strong"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
                      isChecked ? "bg-primary border-primary" : "border-border-strong"
                    }`}
                  >
                    {isChecked && <LuCheck size={11} className="text-text-on-primary" aria-hidden="true" />}
                  </span>
                  <input type="checkbox" checked={isChecked} onChange={() => toggleBill(bill._id)} className="sr-only" />
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                    style={
                      bill.category
                        ? { backgroundColor: `${bill.category.color}22`, color: bill.category.color }
                        : { backgroundColor: "var(--color-surface-elevated)", color: "var(--color-text-tertiary)" }
                    }
                  >
                    <CategoryIcon name={bill.category?.icon} size={13} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-text-primary font-medium truncate">{bill.name}</p>
                    <p className="text-xs text-text-tertiary">{moment(bill.dueDate).format("Do MMM YYYY")}</p>
                  </div>
                  <span className="text-sm font-semibold text-text-primary shrink-0">{formatCurrency(bill.amount)}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Reserved / Limit / Available — live summary */}
      <div className="rounded-md border border-border-hairline px-4">
        <SummaryRow label="Reserved for Bills" value={formatCurrency(reservedBillsTotal)} />

        <div className="py-3 border-b border-border-hairline">
          <Input
            label="Budget Limit *"
            type="number"
            min="0"
            max={MAX_AMOUNT}
            value={upperLimitAmount}
            onChange={(e) => {
              setUpperLimitAmount(e.target.value);
              setAmountError("");
            }}
            error={amountError}
          />
        </div>

        <SummaryRow
          label="Available for Spending"
          value={formatCurrency(availableForSpending)}
          tone={availableForSpending < 0 ? "danger" : "success"}
        />
      </div>

      {/* Track Categories — optional, collapsed by default */}
      <details className="group">
        <summary className="text-sm text-text-secondary font-medium cursor-pointer select-none">
          Track Categories (optional)
        </summary>
        <div className="mt-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTrackAll(true)}
              className={`flex-1 py-2.5 rounded-md border text-sm font-medium transition-colors duration-150
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                trackAll
                  ? "bg-primary-subtle border-primary-subtle-border text-primary"
                  : "bg-surface-sunken border-border-hairline text-text-secondary hover:text-text-primary"
              }`}
            >
              All Categories
            </button>
            <button
              type="button"
              onClick={() => setTrackAll(false)}
              className={`flex-1 py-2.5 rounded-md border text-sm font-medium transition-colors duration-150
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                !trackAll
                  ? "bg-primary-subtle border-primary-subtle-border text-primary"
                  : "bg-surface-sunken border-border-hairline text-text-secondary hover:text-text-primary"
              }`}
            >
              Specific Categories
            </button>
          </div>

          {!trackAll && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3 max-h-48 overflow-y-auto pr-1">
              {expenseCategories.map((c) => {
                const isChecked = selectedCategories.includes(c._id);
                return (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => toggleCategory(c._id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md border text-xs font-medium text-left transition-colors duration-150
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                      isChecked
                        ? "bg-primary-subtle border-primary-subtle-border text-primary"
                        : "bg-surface-sunken border-border-hairline text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${c.color}22`, color: c.color }}
                    >
                      <CategoryIcon name={c.icon} size={11} />
                    </span>
                    <span className="truncate">{c.name}</span>
                  </button>
                );
              })}
            </div>
          )}
          {categoriesError && <p className="text-danger text-xs mt-2">{categoriesError}</p>}
          <p className="text-[11px] text-text-tertiary mt-1.5">
            If no categories are selected, every expense counts toward this budget.
          </p>
        </div>
      </details>

      {/* Submit */}
      <div className="flex justify-end">
        <Button variant="primary" onClick={handleSubmit} loading={isCreatingBudgetCycle} disabled={!canSubmit}>
          {isCreatingBudgetCycle ? "Creating..." : "Create"}
        </Button>
      </div>
    </div>
  );
};

// ============================================================
// CUSTOM BUDGET — a purpose-based reservation inside a Monthly Budget.
// ============================================================
const CustomBudgetForm = ({ onSuccess }) => {
  const createBudgetCycle = useBudgetCycleStore((state) => state.createBudgetCycle);
  const isCreatingBudgetCycle = useBudgetCycleStore((state) => state.isCreatingBudgetCycle);
  const activeBudgetCycles = useBudgetCycleStore((state) => state.activeBudgetCycles);
  const fetchActiveBudgetCycles = useBudgetCycleStore((state) => state.fetchActiveBudgetCycles);
  const budgetAllocation = useBudgetCycleStore((state) => state.budgetAllocation);
  const isFetchingAllocation = useBudgetCycleStore((state) => state.isFetchingAllocation);
  const fetchBudgetAllocation = useBudgetCycleStore((state) => state.fetchBudgetAllocation);
  const clearBudgetAllocation = useBudgetCycleStore((state) => state.clearBudgetAllocation);
  const suggestedBudget = useBudgetCycleStore((state) => state.suggestedBudget);
  const fetchSuggestedBudget = useBudgetCycleStore((state) => state.fetchSuggestedBudget);
  const clearSuggestedBudget = useBudgetCycleStore((state) => state.clearSuggestedBudget);

  const monthOptions = useMemo(() => buildMonthOptions(), []);

  useEffect(() => {
    fetchActiveBudgetCycles();
    return () => {
      clearBudgetAllocation();
      clearSuggestedBudget();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [monthId, setMonthId] = useState(monthOptions[0].id);
  const selectedMonth = monthOptions.find((m) => m.id === monthId) || monthOptions[0];

  const parentMonthlyBudget = activeBudgetCycles.find(
    (c) => c.budgetType !== "custom" && moment(c.startDate).format("YYYY-MM") === monthId
  );

  useEffect(() => {
    if (parentMonthlyBudget) {
      fetchBudgetAllocation(parentMonthlyBudget._id);
    } else {
      clearBudgetAllocation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parentMonthlyBudget?._id]);

  const [purpose, setPurpose] = useState("");
  const [customName, setCustomName] = useState("");
  const [startDate, setStartDate] = useState(formatUTCDateOnly(selectedMonth.startDate));
  const [endDate, setEndDate] = useState(formatUTCDateOnly(selectedMonth.endDate));
  const [upperLimitAmount, setUpperLimitAmount] = useState("");
  const [errors, setErrors] = useState({ purpose: "", customName: "", startDate: "", endDate: "", upperLimitAmount: "" });

  // Re-default the range whenever the target month changes — a Custom
  // Budget's dates default to its parent month's bounds but stay editable
  // (e.g. a festival that only runs 18-21 Jul within a July monthly budget).
  useEffect(() => {
    setStartDate(formatUTCDateOnly(selectedMonth.startDate));
    setEndDate(formatUTCDateOnly(selectedMonth.endDate));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthId]);

  useEffect(() => {
    if (purpose) fetchSuggestedBudget(purpose);
    else clearSuggestedBudget();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [purpose]);

  const generatedName = purpose && purpose !== "other" ? `${PURPOSE_LABELS[purpose]} Budget` : customName.trim();

  const availableToAllocate = budgetAllocation?.availableToAllocate ?? 0;
  const budgetLimitNum = Number(upperLimitAmount) || 0;
  const exceedsAllocation = upperLimitAmount !== "" && budgetLimitNum > availableToAllocate;

  // Same MAX_CUSTOM_BUDGETS_PER_MONTH the backend enforces — reuses the
  // count already fetched for the allocation summary below, no extra call.
  const existingCustomBudgetsCount = budgetAllocation?.existingCustomBudgets?.length ?? 0;
  const atCustomBudgetCap = Boolean(parentMonthlyBudget) && existingCustomBudgetsCount >= MAX_CUSTOM_BUDGETS_PER_MONTH;

  const canSubmit =
    Boolean(parentMonthlyBudget) &&
    !atCustomBudgetCap &&
    Boolean(purpose) &&
    (purpose !== "other" || customName.trim()) &&
    startDate &&
    endDate &&
    upperLimitAmount &&
    budgetLimitNum > 0 &&
    budgetLimitNum <= MAX_AMOUNT &&
    !exceedsAllocation;

  const handleSubmit = async () => {
    const newErrors = { purpose: "", customName: "", startDate: "", endDate: "", upperLimitAmount: "" };
    let hasError = false;

    if (!purpose) {
      newErrors.purpose = "Select a purpose";
      hasError = true;
    } else if (purpose === "other" && !customName.trim()) {
      newErrors.customName = "Custom name is required";
      hasError = true;
    }

    let parsedStart = null;
    let parsedEnd = null;
    if (!startDate) {
      newErrors.startDate = "Start date is required";
      hasError = true;
    }
    if (!endDate) {
      newErrors.endDate = "End date is required";
      hasError = true;
    }
    if (startDate && endDate) {
      parsedStart = parse(startDate, "dd-MM-yyyy", new Date());
      parsedEnd = parse(endDate, "dd-MM-yyyy", new Date());
      if (!isValid(parsedStart)) {
        newErrors.startDate = "Invalid format (dd-MM-yyyy)";
        hasError = true;
      }
      if (!isValid(parsedEnd)) {
        newErrors.endDate = "Invalid format (dd-MM-yyyy)";
        hasError = true;
      }
      if (isValid(parsedStart) && isValid(parsedEnd) && isAfter(parsedStart, parsedEnd)) {
        newErrors.startDate = "Start date must be before end date";
        hasError = true;
      }
    }

    if (!upperLimitAmount || budgetLimitNum <= 0) {
      newErrors.upperLimitAmount = "Valid budget amount is required";
      hasError = true;
    } else if (budgetLimitNum > MAX_AMOUNT) {
      newErrors.upperLimitAmount = MAX_AMOUNT_MESSAGE;
      hasError = true;
    } else if (exceedsAllocation) {
      newErrors.upperLimitAmount = EXCEEDS_ALLOCATION_MESSAGE;
      hasError = true;
    }

    setErrors(newErrors);
    if (hasError || !parentMonthlyBudget || atCustomBudgetCap) return;

    // parsedStart/parsedEnd are constructed at LOCAL midnight (date-fns
    // parse), so a plain `.toISOString()` bakes in the browser's UTC offset
    // — for any timezone ahead of UTC (most of Asia, including India) that
    // silently rolls the date back by one calendar day once the backend
    // reads it, which then fails the "must fall within the Monthly Budget's
    // date range" check against the parent's UTC-anchored bounds (see
    // getCanonicalMonthBounds in budgetAnalytics.js). Re-anchoring at UTC
    // day boundaries strips that offset out of the payload — same fix as
    // toUTCDateOnlyISOString in utils/billHelpers.js, and the same pattern
    // buildMonthOptions above already uses for the Monthly Budget's bounds.
    const startDateUTC = new Date(
      Date.UTC(parsedStart.getFullYear(), parsedStart.getMonth(), parsedStart.getDate(), 0, 0, 0, 0)
    );
    const endDateUTC = new Date(
      Date.UTC(parsedEnd.getFullYear(), parsedEnd.getMonth(), parsedEnd.getDate(), 23, 59, 59, 999)
    );

    const res = await createBudgetCycle({
      budgetType: "custom",
      parentBudgetID: parentMonthlyBudget._id,
      purpose,
      customName: purpose === "other" ? customName.trim() : undefined,
      upperLimitAmount: budgetLimitNum,
      startDate: startDateUTC.toISOString(),
      endDate: endDateUTC.toISOString(),
    });

    if (res) onSuccess();
  };

  return (
    <div className="space-y-6">
      {/* Month */}
      <Select label="Month *" value={monthId} onChange={setMonthId} options={monthOptions} />

      {!parentMonthlyBudget && !isFetchingAllocation && (
        <p className="text-sm text-danger bg-danger-subtle border border-danger-subtle-border rounded-md px-4 py-3">
          Please create the Monthly Budget first.
        </p>
      )}

      {atCustomBudgetCap && !isFetchingAllocation && (
        <p className="text-sm text-danger bg-danger-subtle border border-danger-subtle-border rounded-md px-4 py-3">
          {selectedMonth.label} already has {MAX_CUSTOM_BUDGETS_PER_MONTH} Custom Budgets — the maximum allowed per month.
        </p>
      )}

      {parentMonthlyBudget && !atCustomBudgetCap && (
        <>
          {/* Purpose */}
          <div>
            <label className="text-sm text-text-secondary font-medium">Purpose *</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
              {PURPOSE_OPTIONS.map((p) => {
                const isChecked = purpose === p.id;
                const Icon = p.icon;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPurpose(p.id);
                      setErrors((prev) => ({ ...prev, purpose: "" }));
                    }}
                    className={`flex flex-col items-center gap-1.5 px-3 py-3 rounded-md border text-xs font-medium transition-colors duration-150
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                      isChecked
                        ? "bg-primary-subtle border-primary-subtle-border text-primary"
                        : "bg-surface-sunken border-border-hairline text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {p.label}
                  </button>
                );
              })}
            </div>
            {errors.purpose && <p className="text-danger text-xs mt-2">{errors.purpose}</p>}
          </div>

          {purpose === "other" && (
            <Input
              label="Custom Name *"
              type="text"
              value={customName}
              onChange={(e) => {
                setCustomName(e.target.value);
                setErrors((prev) => ({ ...prev, customName: "" }));
              }}
              placeholder="e.g. New Laptop"
              error={errors.customName}
            />
          )}

          {purpose && (
            <p className="text-sm text-text-secondary">
              This will be created as <span className="text-text-primary font-semibold">"{generatedName || "…"}"</span>
            </p>
          )}

          {/* Suggested budget — only shown when historical data exists */}
          {suggestedBudget?.hasData && (
            <div className="flex items-start gap-3 rounded-md border border-primary-subtle-border bg-primary-subtle px-4 py-3">
              <LuLightbulb size={16} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm">
                <p className="text-text-secondary">
                  Average Spending (Last 3 Months): <span className="text-text-primary font-semibold">{formatCurrency(suggestedBudget.averageSpending)}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setUpperLimitAmount(String(Math.round(suggestedBudget.averageSpending)))}
                  className="text-primary hover:text-primary-hover font-medium mt-1 transition-colors duration-150"
                >
                  Use suggested budget: {formatCurrency(suggestedBudget.averageSpending)}
                </button>
              </div>
            </div>
          )}

          {/* Start / End Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DatePickerField label="Start Date *" value={startDate} onChange={setStartDate} error={errors.startDate} />
            <DatePickerField label="End Date *" value={endDate} onChange={setEndDate} error={errors.endDate} />
          </div>

          {/* Live allocation summary */}
          {isFetchingAllocation ? (
            <Skeleton className="w-full h-40 rounded-md" />
          ) : (
            budgetAllocation && (
              <div className="rounded-md border border-border-hairline px-4">
                <SummaryRow label="Monthly Budget" value={budgetAllocation.monthlyBudgetName} />
                <SummaryRow label="Monthly Limit" value={formatCurrency(budgetAllocation.monthlyBudgetLimit)} />
                <SummaryRow label="Bills Reserved" value={formatCurrency(budgetAllocation.reservedBillsTotal)} />
                {budgetAllocation.existingCustomBudgets.map((b) => (
                  <SummaryRow key={b._id} label={b.name} value={formatCurrency(b.upperLimitAmount)} />
                ))}
                <SummaryRow label="Already Spent" value={formatCurrency(budgetAllocation.alreadySpent)} />
                <SummaryRow
                  label="Available To Allocate"
                  value={formatCurrency(budgetAllocation.availableToAllocate)}
                  tone={budgetAllocation.availableToAllocate <= 0 ? "danger" : "success"}
                />

                <div className="py-3 border-b border-border-hairline">
                  <Input
                    label="Budget Limit *"
                    type="number"
                    min="0"
                    max={MAX_AMOUNT}
                    value={upperLimitAmount}
                    onChange={(e) => {
                      setUpperLimitAmount(e.target.value);
                      setErrors((prev) => ({ ...prev, upperLimitAmount: "" }));
                    }}
                    error={errors.upperLimitAmount}
                    helperText={`Maximum Allowed: ${formatCurrency(availableToAllocate)}`}
                  />
                </div>
              </div>
            )
          )}
        </>
      )}

      {/* Submit */}
      <div className="flex justify-end">
        <Button variant="primary" onClick={handleSubmit} loading={isCreatingBudgetCycle} disabled={!canSubmit}>
          {isCreatingBudgetCycle ? "Creating..." : "Create"}
        </Button>
      </div>
    </div>
  );
};

// ============================================================
// ENTRY POINT — Monthly is the default selection.
// ============================================================
const CreateBudgetCycle = ({ onSuccess, defaultKind = "monthly" }) => {
  const [budgetKind, setBudgetKind] = useState(defaultKind);

  return (
    <div className="space-y-6">
      <div>
        <label className="text-sm text-text-secondary font-medium">Budget Type</label>
        <div className="flex gap-2 mt-2">
          <button
            type="button"
            onClick={() => setBudgetKind("monthly")}
            className={`flex-1 py-2.5 rounded-md border text-sm font-medium transition-colors duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
              budgetKind === "monthly"
                ? "bg-primary-subtle border-primary-subtle-border text-primary"
                : "bg-surface-sunken border-border-hairline text-text-secondary hover:text-text-primary"
            }`}
          >
            Monthly Budget
          </button>
          <button
            type="button"
            onClick={() => setBudgetKind("custom")}
            className={`flex-1 py-2.5 rounded-md border text-sm font-medium transition-colors duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
              budgetKind === "custom"
                ? "bg-primary-subtle border-primary-subtle-border text-primary"
                : "bg-surface-sunken border-border-hairline text-text-secondary hover:text-text-primary"
            }`}
          >
            Custom Budget
          </button>
        </div>
      </div>

      {budgetKind === "monthly" ? <MonthlyBudgetForm onSuccess={onSuccess} /> : <CustomBudgetForm onSuccess={onSuccess} />}
    </div>
  );
};

export default CreateBudgetCycle;
