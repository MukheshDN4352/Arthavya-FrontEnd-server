import React from "react";
import moment from "moment";
import Card from "../ui/Card";
import { SkeletonTransactionList } from "../ui/Skeleton";
import ExpenseTransactionCard from "../cards/ExpenseTransactionCard";
import ExportMenu from "../Export/ExportMenu";

const ExpenseList = ({
  transactions,
  onDelete,
  onEdit,
  onViewAttachments,
  onViewDetails,
  loading,
  hasActiveFilters = false,
  onClearFilters,
  hasRecords = true,
}) => {
  return (
    <Card padding="lg" className="mt-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h5 className="text-xl font-semibold text-text-primary tracking-tight">Expense sources</h5>

        <ExportMenu type="expense" hasRecords={hasRecords} />
      </div>

      {/* Transactions Grid */}
      {loading ? (
        <SkeletonTransactionList count={4} />
      ) : transactions?.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-sm text-text-secondary">
            {hasActiveFilters
              ? "No expenses match your filters."
              : "No expenses recorded yet. Add your first expense to get started."}
          </p>
          {hasActiveFilters && onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-3 text-sm text-primary hover:text-primary-hover underline transition-colors duration-150"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {transactions?.map((item) => (
            <ExpenseTransactionCard
              key={item._id}
              id={item._id}
              item={item}
              name={item.name}
              category={item.category}
              date={moment(item.transactionDateTime).format("Do MMM YYYY, hh:mm A")}
              amount={item.amount}
              attachments={item.attachments}
              billInstanceID={item.billInstanceID}
              budgets={item.budgets}
              isEmergency={item.isEmergency}
              onDelete={onDelete}
              onEdit={onEdit}
              onViewAttachments={onViewAttachments}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
      )}
    </Card>
  );
};

export default ExpenseList;
