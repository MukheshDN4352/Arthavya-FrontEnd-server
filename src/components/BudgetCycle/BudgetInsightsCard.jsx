import React from "react";
import moment from "moment";
import { LuLightbulb } from "react-icons/lu";
import Card from "../ui/Card";
import { CategoryIcon } from "../../utils/categoryOptions";
import { formatCurrency } from "../../utils/budgetHelpers";

const InsightRow = ({ label, children }) => (
  <div className="flex items-center justify-between py-2.5 border-b border-border-hairline last:border-0 gap-3">
    <span className="text-xs text-text-tertiary shrink-0">{label}</span>
    <span className="text-sm text-text-primary font-medium text-right truncate">{children}</span>
  </div>
);

const BudgetInsightsCard = ({ insights }) => {
  return (
    <Card>
      <div className="flex items-center gap-2 mb-2">
        <LuLightbulb size={16} className="text-warning" aria-hidden="true" />
        <h6 className="text-sm font-semibold text-text-primary">Budget Insights</h6>
      </div>

      <InsightRow label="Highest Spending Category">
        {insights.highestCategory ? (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${insights.highestCategory.color}22`,
                color: insights.highestCategory.color,
              }}
            >
              <CategoryIcon name={insights.highestCategory.icon} size={11} />
            </span>
            {insights.highestCategory.name}
          </span>
        ) : (
          "—"
        )}
      </InsightRow>

      <InsightRow label="Highest Spending Day">
        {insights.highestDay ? moment(insights.highestDay.date).format("Do MMM YYYY") : "—"}
      </InsightRow>

      <InsightRow label="Largest Expense">
        {insights.largestExpense
          ? `${insights.largestExpense.name} · ${formatCurrency(insights.largestExpense.amount)}`
          : "—"}
      </InsightRow>

      <InsightRow label="Average Expense">{formatCurrency(insights.averageExpense)}</InsightRow>
      <InsightRow label="Average Daily Spending">{formatCurrency(insights.averageDailySpending)}</InsightRow>
      <InsightRow label="Total Transactions">{insights.totalTransactions}</InsightRow>
    </Card>
  );
};

export default BudgetInsightsCard;
