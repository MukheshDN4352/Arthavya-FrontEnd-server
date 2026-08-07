import React from "react";
import moment from "moment";
import Card from "../ui/Card";
import { addThousandsSeperator } from "../../utils/helper";

const MonthlySummary = ({ monthlySummary = [] }) => {
  return (
    <Card>
      <div className="mb-6">
        <h5 className="text-lg font-semibold text-text-primary tracking-tight">Monthly Summary</h5>
      </div>

      <div className="space-y-4">
        {monthlySummary.length === 0 && (
          <p className="text-sm text-text-secondary text-center py-6">
            No income or expenses recorded this month yet.
          </p>
        )}
        {monthlySummary.map((item) => {
          const balance = item.income - item.expense;
          const monthLabel = moment(new Date(item.year, (item.month || 1) - 1, 1)).format("MMMM YYYY");

          return (
            // Deliberately no red/yellow anywhere in this card — a
            // shortfall month is shown as a lighter, more muted green
            // shade rather than the danger/warning palette, matching the
            // house style change requested for this widget specifically.
            <div
              key={`${item.year}-${item.month}`}
              className={`p-4 rounded-md border ${
                balance >= 0
                  ? "bg-linear-to-br from-success-subtle/65 to-surface-elevated border-success-subtle-border/85"
                  : "bg-linear-to-br from-success-subtle/25 to-surface-elevated border-success-subtle-border/40"
              }`}
            >
              {/* Top Row */}
              <div className="flex justify-between items-center mb-4">
                <h6 className="text-sm font-semibold text-text-primary">{monthLabel}</h6>

                <div
                  className={`px-4 py-1.5 rounded-md border text-sm font-medium ${
                    balance >= 0
                      ? "bg-success-subtle border-success-subtle-border text-success"
                      : "bg-success-subtle/40 border-success-subtle-border/50 text-success/70"
                  }`}
                >
                  {balance >= 0 ? "+" : "-"}${addThousandsSeperator(Math.abs(balance))}
                </div>
              </div>

              {/* Income & Expense */}
              <div className="grid grid-cols-2 gap-6 text-sm">
                <div className="flex flex-col">
                  <span className="text-text-secondary">Income</span>
                  <span className="text-success font-medium mt-1">
                    ${addThousandsSeperator(item.income)}
                  </span>
                </div>

                <div className="flex flex-col">
                  <span className="text-text-secondary">Expense</span>
                  <span className="text-success/60 font-medium mt-1">
                    ${addThousandsSeperator(item.expense)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default MonthlySummary;
