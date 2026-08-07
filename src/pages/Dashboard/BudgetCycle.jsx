import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Dashboardlayout from "../../components/layouts/DashboardLayout";
import Modal from "../../components/Modal";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

import { useBudgetCycleStore } from "../../store/useBudgetCycleStore";
import BudgetCycleOverview from "../../components/BudgetCycle/BudgetCycleOverview";
import CreateBudgetCycle from "../../components/BudgetCycle/CreateBudgetCycle";
import { LuPlus } from "react-icons/lu";

const TABS = [
  { id: "active", label: "Active Budgets" },
  { id: "history", label: "Budget History" },
];

const BudgetCycle = () => {
  const navigate = useNavigate();

  // Individual selectors instead of one whole-store destructure — this page
  // renders a BudgetCard grid, so an unrelated flag (e.g. isCreatingBudgetCycle
  // while the Create modal is open) shouldn't re-render it.
  const activeBudgetCycles = useBudgetCycleStore((state) => state.activeBudgetCycles);
  const historyBudgetCycles = useBudgetCycleStore((state) => state.historyBudgetCycles);
  const isFetchingActive = useBudgetCycleStore((state) => state.isFetchingActive);
  const isFetchingHistory = useBudgetCycleStore((state) => state.isFetchingHistory);
  const fetchActiveBudgetCycles = useBudgetCycleStore((state) => state.fetchActiveBudgetCycles);
  const fetchBudgetHistory = useBudgetCycleStore((state) => state.fetchBudgetHistory);

  const [activeTab, setActiveTab] = useState("active");
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    fetchActiveBudgetCycles();
    fetchBudgetHistory();
  }, [fetchActiveBudgetCycles, fetchBudgetHistory]);

  const cycles = activeTab === "active" ? activeBudgetCycles : historyBudgetCycles;
  const isLoading = activeTab === "active" ? isFetchingActive : isFetchingHistory;

  // Stable across re-renders so the memoized BudgetCard grid doesn't
  // re-render every card just because BudgetCycle re-rendered.
  const handleSelectCycle = useCallback(
    (id) => navigate(`/budgetCycle/${id}`),
    [navigate]
  );

  return (
    <Dashboardlayout activeMenu="BudgetCycle">
      <div className="my-5 mx-auto space-y-6">
        {/* Header */}
        <Card padding="lg" className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h5 className="text-xl font-semibold text-text-primary">Budget Coach</h5>
            <p className="text-sm text-text-secondary mt-1">
              Track spending, forecast where you'll land, and stay on pace.
            </p>
          </div>
          <Button variant="primary" icon={<LuPlus size={16} aria-hidden="true" />} onClick={() => setOpenModal(true)}>
            Create Budget
          </Button>
        </Card>

        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-md bg-surface-elevated border border-border-hairline w-fit" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-sm text-sm font-medium transition-colors duration-150
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                activeTab === tab.id
                  ? "bg-primary-subtle text-primary border border-primary-subtle-border"
                  : "text-text-secondary hover:text-text-primary border border-transparent"
              }`}
            >
              {tab.label}
              {tab.id === "active" && activeBudgetCycles.length > 0 && (
                <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded-full bg-glass-surface-strong">
                  {activeBudgetCycles.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Cycles */}
        <Card padding="lg">
          <BudgetCycleOverview
            cycles={cycles}
            isLoading={isLoading}
            emptyMessage={
              activeTab === "active"
                ? "No active budgets. Create one to start tracking your spending."
                : "No completed budgets yet."
            }
            onSelect={handleSelectCycle}
          />
        </Card>
      </div>

      <Modal
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        title="Create Budget"
      >
        <CreateBudgetCycle
          onSuccess={() => setOpenModal(false)}
        />
      </Modal>
    </Dashboardlayout>
  );
};

export default BudgetCycle;
