import React from "react";
import { LuPlus } from "react-icons/lu";
import Card from "../ui/Card";
import Button from "../ui/Button";

const ExpenseOverview = ({ onAddExpense }) => {
  return (
    <Card padding="lg" className="flex items-start justify-between gap-4 flex-wrap">
      <div>
        <h5 className="text-xl font-semibold text-text-primary tracking-tight">Expense Overview</h5>
        <p className="text-sm text-text-secondary mt-2 max-w-md leading-relaxed">
          Track your expenses over time and analyze your expense transactions
        </p>
      </div>

      <Button variant="primary" icon={<LuPlus size={16} aria-hidden="true" />} onClick={onAddExpense}>
        Add Expense
      </Button>
    </Card>
  );
};

export default ExpenseOverview;
