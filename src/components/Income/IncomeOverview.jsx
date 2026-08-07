import React from "react";
import { LuPlus } from "react-icons/lu";
import Card from "../ui/Card";
import Button from "../ui/Button";

const IncomeOverview = ({ onAddIncome }) => {
  return (
    <Card padding="lg" className="flex items-start justify-between gap-4 flex-wrap">
      <div>
        <h5 className="text-xl font-semibold text-text-primary tracking-tight">Income Overview</h5>
        <p className="text-sm text-text-secondary mt-2 max-w-md leading-relaxed">
          Track your earnings over time and analyze your income transactions
        </p>
      </div>

      <Button variant="primary" icon={<LuPlus size={16} aria-hidden="true" />} onClick={onAddIncome}>
        Add Income
      </Button>
    </Card>
  );
};

export default IncomeOverview;
