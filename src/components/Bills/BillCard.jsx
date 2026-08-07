import React from "react";
import moment from "moment";
import { LuCalendarClock, LuRepeat, LuPencil, LuTrash2, LuReceipt } from "react-icons/lu";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import { CategoryIcon } from "../../utils/categoryOptions";
import { REPEAT_TYPE_LABELS, STATUS_STYLES, formatDaysRemaining } from "../../utils/billHelpers";

// Everything the user needs is on the card itself — no accordion, no
// expand-to-reveal. Clicking the card opens full details; the action row
// handles Settle/Edit/Delete without navigating away.
// Wrapped in React.memo since this renders once per bill in a grid — the
// callback props are already passed through unwrapped (not re-bound per
// item) and are now stabilized with useCallback on the BillsAndDues page,
// so memo can actually skip re-rendering cards that haven't changed.
const BillCard = ({ instance, onSettle, onViewDetails, onEdit, onDeleteSeries }) => {
  const isPaid = instance.computedStatus === "paid";
  const isOverdue = instance.computedStatus === "overdue";
  const statusStyle = STATUS_STYLES[instance.computedStatus];
  const daysText = formatDaysRemaining(instance);

  return (
    <Card
      interactive
      onClick={() => onViewDetails(instance)}
      className={isOverdue ? "border-danger-subtle-border" : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={
              instance.category
                ? { backgroundColor: `${instance.category.color}22`, color: instance.category.color }
                : { backgroundColor: "var(--color-surface-sunken)", color: "var(--color-text-tertiary)" }
            }
          >
            <CategoryIcon name={instance.category?.icon} size={17} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-text-primary truncate">{instance.name}</p>
            <p className="text-xs text-text-tertiary mt-0.5 truncate">
              {instance.category?.name || "Uncategorized"}
            </p>
          </div>
        </div>

        <Badge tone={statusStyle.tone} className="shrink-0 whitespace-nowrap">
          {isOverdue && "🔴 "}
          {statusStyle.label}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
        <div>
          <p className="text-text-tertiary">Amount</p>
          <p className="text-text-primary font-semibold mt-0.5">₹{instance.amount}</p>
        </div>
        <div>
          <p className="text-text-tertiary">Due Date</p>
          <p className="text-text-primary mt-0.5">{moment(instance.dueDate).format("Do MMM YYYY")}</p>
        </div>
        <div>
          <p className="text-text-tertiary">Repeat</p>
          <p className="text-text-primary mt-0.5 flex items-center gap-1">
            <LuRepeat size={11} aria-hidden="true" /> {REPEAT_TYPE_LABELS[instance.recurrence]}
          </p>
        </div>
        <div>
          <p className="text-text-tertiary">{isPaid ? "Paid On" : "Days Remaining"}</p>
          <p className={`mt-0.5 font-medium ${isOverdue ? "text-danger" : "text-text-primary"}`}>
            {isPaid ? moment(instance.paidDate).format("Do MMM YYYY") : daysText}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4" onClick={(e) => e.stopPropagation()}>
        {isPaid ? (
          <button
            type="button"
            onClick={() => onViewDetails(instance)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-sm
              bg-surface-sunken border border-border-hairline text-text-secondary text-xs font-medium
              hover:text-text-primary transition-colors duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <LuReceipt size={13} aria-hidden="true" /> View Expense
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSettle(instance)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-sm
              bg-success-subtle border border-success-subtle-border text-success text-xs font-medium
              hover:bg-success-subtle transition-colors duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <LuCalendarClock size={13} aria-hidden="true" /> Settle Bill
          </button>
        )}
        {!isPaid && (
          <button
            type="button"
            onClick={() => onEdit(instance)}
            aria-label={`Edit ${instance.name}`}
            className="p-2 rounded-sm bg-primary-subtle border border-primary-subtle-border text-primary
              hover:bg-primary-subtle transition-colors duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <LuPencil size={13} aria-hidden="true" />
          </button>
        )}
        {!isPaid && (
          <button
            type="button"
            onClick={() => onDeleteSeries(instance)}
            title="Delete bill"
            aria-label={`Delete bill: ${instance.name}`}
            className="p-2 rounded-sm bg-danger-subtle border border-danger-subtle-border text-danger
              hover:bg-danger-subtle transition-colors duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <LuTrash2 size={13} aria-hidden="true" />
          </button>
        )}
      </div>
    </Card>
  );
};

export default React.memo(BillCard);
