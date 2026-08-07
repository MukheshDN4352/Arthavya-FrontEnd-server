import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import moment from "moment";

import Dashboardlayout from "../../components/layouts/DashboardLayout";
import Modal from "../../components/Modal";
import DeleteAlert from "../../components/layouts/DeleteAlert";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { SkeletonGrid, SkeletonStatCard } from "../../components/ui/Skeleton";
import MiniTransactionRow from "../../components/cards/MiniTransactionRow";

import { useBudgetCycleStore } from "../../store/useBudgetCycleStore";
import BudgetHealthCard from "../../components/BudgetCycle/BudgetHealthCard";
import BudgetProgressBars from "../../components/BudgetCycle/BudgetProgressBars";
import BudgetInsightsCard from "../../components/BudgetCycle/BudgetInsightsCard";
import CustomBudgetCard from "../../components/BudgetCycle/CustomBudgetCard";
import CustomBudgetsSection from "../../components/BudgetCycle/CustomBudgetsSection";
import EmergencySummaryCard from "../../components/BudgetCycle/EmergencySummaryCard";
import CreateBudgetCycle from "../../components/BudgetCycle/CreateBudgetCycle";

// Colors each row by which money track it belongs to — Random Spending
// (green), Bills (yellow), Custom Budget (cyan) — set server-side per item
// as `source` (see budgetCycleController.js's fetchMonthlyBudgetDetails /
// fetchCustomBudgetDetails).
const ACCENT_BY_SOURCE = {
  random_spending: "success",
  bill: "warning",
  custom_budget: "cyan",
};

const RecentTransactions = ({ title, expenses }) => (
  <Card padding="lg">
    <h6 className="text-sm font-semibold text-text-secondary mb-5">{title}</h6>
    {expenses?.length === 0 ? (
      <p className="text-sm text-text-tertiary py-6 text-center">No expenses in this budget window yet.</p>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {expenses?.map((item) => (
          <MiniTransactionRow
            key={item._id}
            name={item.name}
            category={item.category}
            date={moment(item.transactionDateTime).format("Do MMM YYYY, hh:mm A")}
            amount={item.amount}
            type="expense"
            expenseAccent={ACCENT_BY_SOURCE[item.source] || "success"}
          />
        ))}
      </div>
    )}
  </Card>
);

const BudgetCycleDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCreateCustomModal, setShowCreateCustomModal] = useState(false);

  const selectedBudgetCycle = useBudgetCycleStore((state) => state.selectedBudgetCycle);
  const getBudgetCycleById = useBudgetCycleStore((state) => state.getBudgetCycleById);
  const deleteBudgetCycle = useBudgetCycleStore((state) => state.deleteBudgetCycle);
  const isFetchingSingleBudgetCycle = useBudgetCycleStore((state) => state.isFetchingSingleBudgetCycle);

  useEffect(() => {
    if (id) getBudgetCycleById(id);
  }, [id, getBudgetCycleById]);

  if (isFetchingSingleBudgetCycle || !selectedBudgetCycle) {
    return (
      <Dashboardlayout activeMenu="BudgetCycle">
        <div className="space-y-6" aria-busy="true">
          <SkeletonStatCard />
          <SkeletonGrid count={4} className="grid-cols-1 md:grid-cols-2" />
        </div>
      </Dashboardlayout>
    );
  }

  const { budgetType, budgetCycle } = selectedBudgetCycle;
  const isCustom = budgetType === "custom";

  const handleDeleteConfirmed = async () => {
    setShowDeleteModal(false);
    setTimeout(async () => {
      const parentId = isCustom ? budgetCycle.parentBudgetID : null;
      await deleteBudgetCycle(budgetCycle._id);
      navigate(parentId ? `/budgetCycle/${parentId}` : "/budgetCycle");
    }, 200);
  };

  return (
    <Dashboardlayout activeMenu="BudgetCycle">
      <div className="space-y-6">
        {/* dateRangeLabel below uses moment.utc(...) — startDate/endDate are
            stored as UTC day boundaries (see getCanonicalMonthBounds /
            CreateBudgetCycle.jsx), not real instants, so local-time
            formatting would roll endDate (UTC 23:59:59.999) into the next
            calendar day for any timezone ahead of UTC. */}
        {/* Back Button */}
        <Button
          variant="primary"
          icon={<LuArrowLeft size={16} aria-hidden="true" />}
          onClick={() =>
            isCustom && budgetCycle.parentBudgetID
              ? navigate(`/budgetCycle/${budgetCycle.parentBudgetID}`)
              : navigate("/budgetCycle")
          }
        >
          {isCustom ? "Back to Monthly Budget" : "Back"}
        </Button>

        {isCustom ? (
          <>
            <CustomBudgetCard
              name={budgetCycle.name}
              purpose={budgetCycle.purpose}
              dateRangeLabel={`${moment.utc(budgetCycle.startDate).format("Do MMM YYYY")} – ${moment.utc(budgetCycle.endDate).format("Do MMM YYYY")}`}
              upperLimitAmount={budgetCycle.upperLimitAmount}
              spent={selectedBudgetCycle.spent}
              remaining={selectedBudgetCycle.remaining}
              percentUsed={selectedBudgetCycle.percentUsed}
              isCompleted={selectedBudgetCycle.isCompleted}
              onDelete={() => setShowDeleteModal(true)}
            />

            <RecentTransactions title="Recent Transactions" expenses={selectedBudgetCycle.expenses} />
          </>
        ) : (
          <>
            {/* Budget Health — a compact top strip, full width */}
            <BudgetHealthCard
              name={budgetCycle.name}
              dateRangeLabel={`${moment.utc(budgetCycle.startDate).format("Do MMM YYYY")} – ${moment.utc(budgetCycle.endDate).format("Do MMM YYYY")}`}
              upperLimitAmount={budgetCycle.upperLimitAmount}
              totalExpenses={selectedBudgetCycle.totalExpenses}
              remainingAmount={selectedBudgetCycle.remainingAmount}
              percentUsed={selectedBudgetCycle.percentUsed}
              status={selectedBudgetCycle.status}
              budgetStatus={selectedBudgetCycle.budgetStatus}
              forecast={selectedBudgetCycle.forecast}
              isCompleted={selectedBudgetCycle.isCompleted}
              daysRemaining={selectedBudgetCycle.duration.daysRemaining}
              transactionsCount={selectedBudgetCycle.insights.totalTransactions}
              availableForSpending={selectedBudgetCycle.availableForSpending}
              moneyReservedForCustomBudgets={selectedBudgetCycle.moneyReservedForCustomBudgets}
              onDelete={() => setShowDeleteModal(true)}
            />

            {/* Bills/Random Spending tracks + Budget Insights, side by side */}
            <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-5 items-start">
              <Card padding="lg">
                <BudgetProgressBars
                  reservedBills={selectedBudgetCycle.reservedBills}
                  availableForSpending={selectedBudgetCycle.availableForSpending}
                  totalExpenses={selectedBudgetCycle.totalExpenses}
                />
              </Card>
              <BudgetInsightsCard insights={selectedBudgetCycle.insights} />
            </div>

            <EmergencySummaryCard summary={selectedBudgetCycle.emergencySummary} />

            <CustomBudgetsSection
              customBudgets={selectedBudgetCycle.customBudgets}
              onSelect={(customId) => navigate(`/budgetCycle/${customId}`)}
              onCreate={() => setShowCreateCustomModal(true)}
            />

            <RecentTransactions title="Recent Budget Transactions" expenses={selectedBudgetCycle.expenses} />
          </>
        )}
      </div>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Delete Budget">
        <DeleteAlert
          content={
            isCustom
              ? "Are you sure you want to delete this custom budget? Its expenses will remain in the monthly budget, untagged. This action cannot be undone."
              : "Are you sure you want to delete this budget? This action cannot be undone."
          }
          onCancel={() => setShowDeleteModal(false)}
          onDelete={handleDeleteConfirmed}
        />
      </Modal>

      {/* CREATE CUSTOM BUDGET MODAL — only reachable from a Monthly Budget's page */}
      {!isCustom && (
        <Modal isOpen={showCreateCustomModal} onClose={() => setShowCreateCustomModal(false)} title="Create Budget">
          <CreateBudgetCycle
            defaultKind="custom"
            onSuccess={() => {
              setShowCreateCustomModal(false);
              getBudgetCycleById(id);
            }}
          />
        </Modal>
      )}
    </Dashboardlayout>
  );
};

export default BudgetCycleDetails;
