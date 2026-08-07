import React, { useEffect, useMemo, useState } from "react";
import { parse, isValid } from "date-fns";
import moment from "moment";
import Modal from "../Modal";
import DatePickerField from "../Inputs/DatePickerField";
import Select from "../ui/Select";
import Input from "../ui/Input";
import Button from "../ui/Button";
import showGlassToast from "../layouts/Notification";
import { useAuthStore } from "../../store/useAuthStore";
import { useCategoryStore } from "../../store/useCategoryStore";
import { useIncomeStore } from "../../store/useIncomeStore";
import { useExpenseStore } from "../../store/useExpenseStore";
import { buildReportFileName } from "../Reports/pdf/formatters";

// `@react-pdf/renderer` (~1.5MB) and the statement documents are loaded
// dynamically, only once the user actually clicks "Export PDF" below —
// NOT as a static top-level import here. This modal is a direct,
// always-mounted dependency of ExportMenu, which every Income/Expense page
// render pulls in; a static import here would drag that whole weight into
// the Income/Expense page's own load, not just the Reports page's (which
// is the exact regression App.jsx's route-level code-splitting was set up
// to avoid in the first place).
const loadPdfEngine = (isIncome) =>
  Promise.all([
    import("@react-pdf/renderer"),
    isIncome ? import("./pdf/IncomeStatementDocument") : import("./pdf/ExpenseStatementDocument"),
  ]);

const endOfLocalDay = (date) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

const startOfLocalDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const downloadBlob = (blob, fileName) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

// The "Export PDF" flow: pick filters -> fetch the exact same filtered
// data GET /income|expense/get already returns -> build the statement
// client-side -> download. One modal, branched by `type`, instead of
// near-duplicate Income/Expense filter modals.
const ExportFiltersModal = ({ type, isOpen, onClose }) => {
  const isIncome = type === "income";

  const authUser = useAuthStore((state) => state.authUser);
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);
  const fetchIncomeForExport = useIncomeStore((state) => state.fetchIncomeForExport);
  const fetchExpenseForExport = useExpenseStore((state) => state.fetchExpenseForExport);

  useEffect(() => {
    if (isOpen) fetchCategories();
  }, [isOpen, fetchCategories]);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [category, setCategory] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [errors, setErrors] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);

  const categoryOptions = useMemo(
    () => [
      { id: "", label: "All Categories" },
      ...categories.filter((c) => c.type === type && !c.isArchived).map((c) => ({ id: c._id, label: c.name })),
    ],
    [categories, type]
  );

  const today = new Date();

  const resetAndClose = () => {
    setStartDate("");
    setEndDate("");
    setCategory("");
    setMinAmount("");
    setMaxAmount("");
    setErrors({});
    onClose();
  };

  const handleGenerate = async () => {
    const newErrors = {};
    let parsedStart = null;
    let parsedEnd = null;

    if (startDate) {
      parsedStart = parse(startDate, "dd-MM-yyyy", new Date());
      if (!isValid(parsedStart)) newErrors.startDate = "Invalid format (dd-MM-yyyy)";
    }
    if (endDate) {
      parsedEnd = parse(endDate, "dd-MM-yyyy", new Date());
      if (!isValid(parsedEnd)) newErrors.endDate = "Invalid format (dd-MM-yyyy)";
    }
    if (parsedStart && parsedEnd && isValid(parsedStart) && isValid(parsedEnd) && parsedEnd < parsedStart) {
      newErrors.endDate = "End date cannot be before start date";
    }
    // A range that hasn't started yet can never contain any records.
    if (parsedStart && isValid(parsedStart) && !newErrors.startDate && parsedStart > new Date()) {
      newErrors.startDate = "Cannot generate a statement for a future date range";
    }

    if (!isIncome) {
      if (minAmount && (Number.isNaN(Number(minAmount)) || Number(minAmount) < 0)) {
        newErrors.minAmount = "Enter a valid non-negative amount";
      }
      if (maxAmount && (Number.isNaN(Number(maxAmount)) || Number(maxAmount) < 0)) {
        newErrors.maxAmount = "Enter a valid non-negative amount";
      }
      if (
        minAmount &&
        maxAmount &&
        !newErrors.minAmount &&
        !newErrors.maxAmount &&
        Number(maxAmount) < Number(minAmount)
      ) {
        newErrors.maxAmount = "Maximum amount cannot be less than minimum amount";
      }
    }

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }
    setErrors({});

    const params = {};
    if (parsedStart) params.startDate = startOfLocalDay(parsedStart).toISOString();
    if (parsedEnd) params.endDate = endOfLocalDay(parsedEnd).toISOString();
    if (category) params.category = category;
    if (!isIncome && minAmount) params.minAmount = Number(minAmount);
    if (!isIncome && maxAmount) params.maxAmount = Number(maxAmount);

    const dateRangeLabel =
      parsedStart && parsedEnd
        ? `${moment(parsedStart).format("D MMM YYYY")} – ${moment(parsedEnd).format("D MMM YYYY")}`
        : parsedStart
        ? `From ${moment(parsedStart).format("D MMM YYYY")}`
        : parsedEnd
        ? `Until ${moment(parsedEnd).format("D MMM YYYY")}`
        : "All Time";

    const filtersDisplay = {
      dateRangeLabel,
      categoryLabel: category ? categoryOptions.find((o) => o.id === category)?.label : null,
      amountRangeLabel:
        !isIncome && (minAmount || maxAmount)
          ? `₹${minAmount || 0} – ${maxAmount ? `₹${maxAmount}` : "No limit"}`
          : null,
    };

    setIsGenerating(true);
    try {
      const fetchFn = isIncome ? fetchIncomeForExport : fetchExpenseForExport;
      const [transactions, [{ pdf }, { default: StatementDocument }]] = await Promise.all([
        fetchFn(params),
        loadPdfEngine(isIncome),
      ]);

      if (transactions.length === 0) {
        const hasAnyFilter = parsedStart || parsedEnd || category || minAmount || maxAmount;
        showGlassToast(
          hasAnyFilter ? "No records found for the selected date range." : "No records found.",
          "error"
        );
        return;
      }

      const documentElement = (
        <StatementDocument transactions={transactions} userName={authUser?.fullName} filters={filtersDisplay} />
      );

      const blob = await pdf(documentElement).toBlob();
      const fileName = buildReportFileName(isIncome ? "Income_Report" : "Expense_Report", parsedStart, parsedEnd);
      downloadBlob(blob, fileName);

      showGlassToast("PDF exported successfully.", "success");
      resetAndClose();
    } catch (error) {
      showGlassToast(
        error.response?.data?.message || "Failed to export PDF. Please try again.",
        "error"
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={resetAndClose} title={`Export ${isIncome ? "Income" : "Expense"} PDF`}>
      <div className="space-y-5">
        <p className="text-sm text-text-secondary">
          Customize what this statement should include — leave a field blank to include everything.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DatePickerField
            label="Start Date (optional)"
            value={startDate}
            onChange={setStartDate}
            error={errors.startDate}
            allowClear
            disabledMatcher={{ after: today }}
          />
          <DatePickerField
            label="End Date (optional)"
            value={endDate}
            onChange={setEndDate}
            error={errors.endDate}
            allowClear
            disabledMatcher={{ after: today }}
          />
        </div>

        <Select
          label={isIncome ? "Income Source / Category (optional)" : "Category (optional)"}
          value={category}
          onChange={setCategory}
          options={categoryOptions}
        />

        {!isIncome && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Minimum Amount (optional)"
              type="number"
              min="0"
              value={minAmount}
              onChange={(e) => setMinAmount(e.target.value)}
              placeholder="0"
              error={errors.minAmount}
            />
            <Input
              label="Maximum Amount (optional)"
              type="number"
              min="0"
              value={maxAmount}
              onChange={(e) => setMaxAmount(e.target.value)}
              placeholder="No limit"
              error={errors.maxAmount}
            />
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={resetAndClose}>
            Cancel
          </Button>
          <Button type="button" variant="primary" onClick={handleGenerate} loading={isGenerating}>
            {isGenerating ? "Generating..." : "Export PDF"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ExportFiltersModal;
