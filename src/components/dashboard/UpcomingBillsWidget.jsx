import React from "react";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import { LuArrowRight, LuCalendarClock } from "react-icons/lu";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { Skeleton } from "../ui/Skeleton";
import { CategoryIcon } from "../../utils/categoryOptions";
import { STATUS_STYLES, STATUS_ROW_TINT, formatDaysRemaining } from "../../utils/billHelpers";

// Only ever shows active (unpaid) bills, sorted overdue -> due today ->
// upcoming — exactly the priority the backend's upcoming-summary endpoint
// already sorts by. Paid bills never appear here.
const UpcomingBillsWidget = ({ topBills, count, isLoading }) => {
  const navigate = useNavigate();

  return (
    <Card>
      <div className="flex items-center justify-between mb-5">
        <h5 className="text-lg font-semibold text-text-primary">Upcoming Bills</h5>
        <Button
          variant="primary"
          size="sm"
          trailingIcon={<LuArrowRight size={12} aria-hidden="true" />}
          onClick={() => navigate("/bills")}
        >
          View All
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          <Skeleton className="w-full h-14 rounded-md" />
          <Skeleton className="w-full h-14 rounded-md" />
        </div>
      ) : !topBills || topBills.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <LuCalendarClock size={22} className="text-text-tertiary" aria-hidden="true" />
          <p className="text-sm text-text-secondary">No upcoming bills. You're all caught up.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {topBills.map((instance) => (
            <button
              key={instance._id}
              type="button"
              onClick={() => navigate("/bills")}
              className={`w-full flex items-center gap-3 p-3 rounded-md border transition-shadow duration-200 hover:shadow-1 text-left
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring
                ${STATUS_ROW_TINT[instance.computedStatus]}`}
            >
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                style={
                  instance.category
                    ? { backgroundColor: `${instance.category.color}22`, color: instance.category.color }
                    : { backgroundColor: "var(--color-surface-elevated)", color: "var(--color-text-tertiary)" }
                }
              >
                <CategoryIcon name={instance.category?.icon} size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-text-primary font-semibold truncate">{instance.name}</p>
                <p
                  className={`text-xs mt-0.5 ${
                    instance.computedStatus === "overdue" ? "text-danger" : "text-text-tertiary"
                  }`}
                >
                  {instance.computedStatus === "overdue" && "🔴 "}
                  {formatDaysRemaining(instance)} · {moment(instance.dueDate).format("Do MMM")}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold text-text-primary">₹{instance.amount}</p>
                <Badge tone={STATUS_STYLES[instance.computedStatus].tone}>
                  {STATUS_STYLES[instance.computedStatus].label}
                </Badge>
              </div>
            </button>
          ))}
          {count > topBills.length && (
            <p className="text-xs text-text-tertiary text-center pt-1">
              +{count - topBills.length} more upcoming bill{count - topBills.length === 1 ? "" : "s"}
            </p>
          )}
        </div>
      )}
    </Card>
  );
};

export default UpcomingBillsWidget;
