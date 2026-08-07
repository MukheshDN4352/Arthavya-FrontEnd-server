import React from "react";
import moment from "moment";
import Card from "../ui/Card";
import MiniTransactionRow from "../cards/MiniTransactionRow";

const RecentTransactions = ({ transactions }) => {
  return (
    <Card>
      {/* Header */}
      <div className="mb-6">
        <h5 className="text-lg font-semibold text-text-primary tracking-tight">
          Recent Transactions
        </h5>
      </div>

      {/* Transactions List */}
      <div className="space-y-3">
        {transactions?.slice(0, 3)?.map((item) => (
          <MiniTransactionRow
            key={item._id}
            name={item.name}
            category={item.category}
            date={moment(item.transactionDateTime).format("Do MMM YYYY, hh:mm A")}
            amount={item.amount}
            type={item.type}
          />
        ))}
      </div>
    </Card>
  );
};

export default RecentTransactions;
