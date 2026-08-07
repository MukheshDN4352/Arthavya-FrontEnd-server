import React from "react";
import { LuArrowRight } from "react-icons/lu";
import moment from "moment";
import Card from "../ui/Card";
import Button from "../ui/Button";
import MiniTransactionRow from "../cards/MiniTransactionRow";

const RecentIncome = ({ transactions, onSeeMore }) => {
  return (
    <Card>
      <div className="flex items-center justify-between mb-6">
        <h5 className="text-lg font-semibold text-text-primary tracking-tight">Income</h5>

        <Button
          variant="primary"
          size="sm"
          onClick={onSeeMore}
          trailingIcon={<LuArrowRight size={14} aria-hidden="true" />}
        >
          See All
        </Button>
      </div>

      <div className="space-y-3">
        {transactions?.slice(0, 3)?.map((income) => (
          <MiniTransactionRow
            key={income._id}
            name={income.name}
            category={income.category}
            date={moment(income.transactionDateTime).format("Do MMM YYYY, hh:mm A")}
            amount={income.amount}
            type="income"
          />
        ))}
      </div>
    </Card>
  );
};

export default RecentIncome;
