import React, { useEffect, useState } from "react";
import { parse, isValid } from "date-fns";
import moment from "moment";
import Dashboardlayout from "../../components/layouts/DashboardLayout";
import DatePickerField from "../../components/Inputs/DatePickerField";
import ReportPreview from "../../components/Reports/ReportPreview";
import FinancialReportDocument from "../../components/Reports/pdf/FinancialReportDocument";
import BudgetReportDocument from "../../components/Reports/pdf/BudgetReportDocument";
import { buildReportFileName } from "../../components/Reports/pdf/formatters";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { SkeletonGrid } from "../../components/ui/Skeleton";
import { useReportStore } from "../../store/useReportStore";
import { useBudgetCycleStore } from "../../store/useBudgetCycleStore";
import { useIncomeStore } from "../../store/useIncomeStore";
import { useExpenseStore } from "../../store/useExpenseStore";
import { LuFileText, LuWallet, LuArrowLeft, LuChartColumn } from "react-icons/lu";

const ReportTypeCard = ({ icon, title, description, onClick }) => (
  <Card interactive onClick={onClick} className="text-left">
    <div className="w-12 h-12 rounded-md flex items-center justify-center bg-primary-subtle border border-primary-subtle-border text-primary mb-4">
      {icon}
    </div>
    <h6 className="text-base font-semibold text-text-primary mb-1.5">{title}</h6>
    <p className="text-sm text-text-secondary">{description}</p>
  </Card>
);

const Reports = () => {
  const [mode, setMode] = useState("landing"); // landing | financial | budget
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [errors, setErrors] = useState({});
  const [selectedBudgetId, setSelectedBudgetId] = useState("");
  const [previewType, setPreviewType] = useState(null); // "financial" | "budget" | null

  const financialReport = useReportStore((state) => state.financialReport);
  const budgetReport = useReportStore((state) => state.budgetReport);
  const generateFinancialReport = useReportStore((state) => state.generateFinancialReport);
  const generateBudgetReport = useReportStore((state) => state.generateBudgetReport);
  const isGeneratingFinancial = useReportStore((state) => state.isGeneratingFinancial);
  const isGeneratingBudget = useReportStore((state) => state.isGeneratingBudget);
  const clearFinancialReport = useReportStore((state) => state.clearFinancialReport);
  const clearBudgetReport = useReportStore((state) => state.clearBudgetReport);

  const historyBudgetCycles = useBudgetCycleStore((state) => state.historyBudgetCycles);
  const fetchBudgetHistory = useBudgetCycleStore((state) => state.fetchBudgetHistory);
  const isFetchingHistory = useBudgetCycleStore((state) => state.isFetchingHistory);

  // Grand totals (unfiltered) — used only to know whether the user has any
  // financial data at all, so "Generate Report" can be disabled up front
  // instead of the user hitting a "no records" error after filling the form.
  const totalIncomeCount = useIncomeStore((state) => state.totalIncomeCount);
  const totalExpenseCount = useExpenseStore((state) => state.totalExpenseCount);
  const fetchIncomeCount = useIncomeStore((state) => state.fetchIncomeCount);
  const fetchExpenseCount = useExpenseStore((state) => state.fetchExpenseCount);
  const hasAnyRecords = totalIncomeCount > 0 || totalExpenseCount > 0;

  useEffect(() => {
    fetchIncomeCount();
    fetchExpenseCount();
  }, [fetchIncomeCount, fetchExpenseCount]);

  useEffect(() => {
    if (mode === "budget") fetchBudgetHistory();
  }, [mode, fetchBudgetHistory]);

  const handleGenerateFinancial = async () => {
    const newErrors = {};
    if (!startDate) newErrors.startDate = "Start date is required";
    if (!endDate) newErrors.endDate = "End date is required";

    let start = null;
    let end = null;
    if (startDate && endDate) {
      start = parse(startDate, "dd-MM-yyyy", new Date());
      end = parse(endDate, "dd-MM-yyyy", new Date());
      if (!isValid(start)) newErrors.startDate = "Invalid date";
      if (!isValid(end)) newErrors.endDate = "Invalid date";
      if (isValid(start) && isValid(end) && end < start) newErrors.endDate = "End date must be after start date";
      // A range that hasn't started yet can never contain any records.
      if (isValid(start) && !newErrors.startDate && start > new Date()) {
        newErrors.startDate = "Cannot generate a report for a future date range";
      }
    }

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }
    setErrors({});

    const result = await generateFinancialReport(start.toISOString(), end.toISOString());
    if (result) setPreviewType("financial");
  };

  const handleGenerateBudget = async () => {
    if (!selectedBudgetId) return;
    const result = await generateBudgetReport(selectedBudgetId);
    if (result) setPreviewType("budget");
  };

  const closePreview = () => setPreviewType(null);

  const resetToLanding = () => {
    setMode("landing");
    setStartDate("");
    setEndDate("");
    setSelectedBudgetId("");
    setErrors({});
    clearFinancialReport();
    clearBudgetReport();
  };

  return (
    <Dashboardlayout activeMenu="Reports">
      <div className="my-5 mx-auto space-y-6">
        {mode !== "landing" && (
          <Button variant="secondary" icon={<LuArrowLeft size={16} aria-hidden="true" />} onClick={resetToLanding}>
            Back to Reports
          </Button>
        )}

        {mode === "landing" && (
          <>
            <Card padding="lg">
              <h5 className="text-xl font-semibold text-text-primary">Reports</h5>
              <p className="text-sm text-text-secondary mt-1">
                Generate professional, shareable financial reports from your data.
              </p>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <ReportTypeCard
                icon={<LuChartColumn size={22} aria-hidden="true" />}
                title="Financial Report"
                description="A full executive summary of your income, expenses, bills, and budgets over any custom date range."
                onClick={() => setMode("financial")}
              />
              <ReportTypeCard
                icon={<LuWallet size={22} aria-hidden="true" />}
                title="Budget Report"
                description="A detailed report generated from one of your completed budgets — progress, forecast, and final result."
                onClick={() => setMode("budget")}
              />
            </div>
          </>
        )}

        {mode === "financial" && (
          <Card padding="lg" className="max-w-xl">
            <h5 className="text-lg font-semibold text-text-primary mb-1">Financial Report</h5>
            <p className="text-sm text-text-secondary mb-6">Select the period this report should cover.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <DatePickerField label="Start Date *" value={startDate} onChange={setStartDate} error={errors.startDate} />
              <DatePickerField label="End Date *" value={endDate} onChange={setEndDate} error={errors.endDate} />
            </div>

            {!hasAnyRecords && (
              <p className="text-sm text-text-tertiary mb-4">
                No records available — add some income or expenses first.
              </p>
            )}

            <div title={hasAnyRecords ? undefined : "No records available."}>
              <Button
                variant="primary"
                fullWidth
                icon={<LuFileText size={16} aria-hidden="true" />}
                onClick={handleGenerateFinancial}
                loading={isGeneratingFinancial}
                disabled={!hasAnyRecords}
              >
                {isGeneratingFinancial ? "Generating Report..." : "Generate Report"}
              </Button>
            </div>
          </Card>
        )}

        {mode === "budget" && (
          <Card padding="lg">
            <h5 className="text-lg font-semibold text-text-primary mb-1">Budget Report</h5>
            <p className="text-sm text-text-secondary mb-6">Select a completed budget to generate its report.</p>

            {isFetchingHistory ? (
              <SkeletonGrid count={2} className="grid-cols-1 sm:grid-cols-2 mb-6" />
            ) : historyBudgetCycles.length === 0 ? (
              <p className="text-sm text-text-secondary text-center py-10">
                No completed budgets yet — reports can only be generated from budgets whose cycle has ended.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {historyBudgetCycles.map((cycle) => (
                  <button
                    key={cycle._id}
                    type="button"
                    onClick={() => setSelectedBudgetId(cycle._id)}
                    className={`text-left p-4 rounded-md border transition-colors duration-150
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                      selectedBudgetId === cycle._id
                        ? "bg-primary-subtle border-primary-subtle-border"
                        : "bg-surface-sunken border-border-hairline hover:border-border-strong"
                    }`}
                  >
                    <p className="text-sm font-medium text-text-primary">{cycle.name}</p>
                    {/* startDate/endDate are UTC day boundaries, not real
                        instants (see getCanonicalMonthBounds) — .utc() avoids
                        rolling endDate into the next calendar day for any
                        timezone ahead of UTC. */}
                    <p className="text-xs text-text-tertiary mt-1">
                      {moment.utc(cycle.startDate).format("Do MMM")} – {moment.utc(cycle.endDate).format("Do MMM YYYY")}
                    </p>
                  </button>
                ))}
              </div>
            )}

            <Button
              variant="primary"
              fullWidth
              icon={<LuFileText size={16} aria-hidden="true" />}
              onClick={handleGenerateBudget}
              disabled={!selectedBudgetId}
              loading={isGeneratingBudget}
            >
              {isGeneratingBudget ? "Generating Report..." : "Generate Report"}
            </Button>
          </Card>
        )}
      </div>

      {previewType === "financial" && financialReport && (
        <ReportPreview
          title={`Financial Report — ${moment(financialReport.range.startDate).format("Do MMM YYYY")} to ${moment(
            financialReport.range.endDate
          ).format("Do MMM YYYY")}`}
          renderDocument={() => <FinancialReportDocument report={financialReport} />}
          fileName={buildReportFileName("Financial_Report", financialReport.range.startDate, financialReport.range.endDate)}
          onClose={closePreview}
        />
      )}

      {previewType === "budget" && budgetReport && (
        <ReportPreview
          title={`Budget Report — ${budgetReport.budgetCycle.name}`}
          renderDocument={() => <BudgetReportDocument report={budgetReport} />}
          fileName={`ARTHAVYA-Budget-Report-${budgetReport.budgetCycle.name.replace(/\s+/g, "-")}.pdf`}
          onClose={closePreview}
        />
      )}
    </Dashboardlayout>
  );
};

export default Reports;
