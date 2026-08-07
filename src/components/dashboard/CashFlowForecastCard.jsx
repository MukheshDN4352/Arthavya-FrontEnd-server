import React from "react";
import { LuWallet, LuCalendarClock, LuTriangleAlert } from "react-icons/lu";
import Card from "../ui/Card";
import { Skeleton } from "../ui/Skeleton";
import { addThousandsSeperator } from "../../utils/helper";

const Row = ({ label, value, icon, strong, tone = "default" }) => {
  const toneClass =
    tone === "danger" ? "text-danger" : tone === "muted" ? "text-text-secondary" : "text-text-primary";

  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-sm text-text-secondary">
        {icon}
        {label}
      </span>
      <span className={`font-semibold ${strong ? "text-lg" : "text-sm"} ${toneClass}`}>
        {value < 0 ? "-" : ""}₹{addThousandsSeperator(Math.abs(value))}
      </span>
    </div>
  );
};

// Answers the question users constantly have: "after paying all my fixed
// bills this month, how much will I actually have left?" — combines the
// dashboard's all-time balance with unpaid Bills & Dues instances due this
// month or earlier.
const CashFlowForecastCard = ({ currentBalance, upcomingBills, isLoading }) => {
  const projectedBalance = currentBalance - upcomingBills;
  const isNegative = projectedBalance < 0;

  return (
    <Card>
      <h5 className="text-lg font-semibold text-text-primary mb-5">Monthly Cash Flow Forecast</h5>

      {isLoading ? (
        <div className="space-y-4" aria-busy="true">
          <Skeleton className="w-full" />
          <Skeleton className="w-full" />
          <Skeleton className="w-full" />
        </div>
      ) : (
        <>
          <div className="space-y-4">
            <Row label="Current Balance" value={currentBalance} icon={<LuWallet size={16} />} />
            <div className="border-t border-border-hairline" />
            <Row
              label="Upcoming Bills"
              value={-upcomingBills}
              icon={<LuCalendarClock size={16} />}
              tone="muted"
            />
            <div className="border-t border-border-hairline" />
            <Row
              label="Projected Balance"
              value={projectedBalance}
              strong
              tone={isNegative ? "danger" : "default"}
            />
          </div>

          {isNegative && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 text-xs text-danger bg-danger-subtle
                border border-danger-subtle-border rounded-md px-3 py-2.5"
            >
              <LuTriangleAlert size={14} className="shrink-0" aria-hidden="true" />
              Your upcoming bills exceed your current balance.
            </div>
          )}
        </>
      )}
    </Card>
  );
};

export default CashFlowForecastCard;
