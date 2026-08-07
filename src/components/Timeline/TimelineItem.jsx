import React from "react";
import { LuArrowUpRight, LuArrowDownRight, LuCamera, LuReceipt, LuWallet } from "react-icons/lu";
import moment from "moment";
import { motion, useReducedMotion } from "framer-motion";
import Badge from "../ui/Badge";
import { CategoryIcon } from "../../utils/categoryOptions";
import { DURATION } from "../../styles/motion";

// Wrapped in React.memo since this renders once per transaction in a day's
// timeline — `transaction` is a stable reference from the parent's array
// (unchanged entries keep the same object identity) and `onSelect` is a
// stable setState function from the DailyTimeline page, so memo can skip
// re-rendering rows that haven't changed.
const TimelineItem = ({ transaction, isLast, onSelect }) => {
  const reduceMotion = useReducedMotion();
  const isIncome = transaction.type === "income";
  const category = transaction.category;
  const title = transaction.name || "Untitled";
  const hasAttachments =
    Array.isArray(transaction.attachments) && transaction.attachments.length > 0;

  return (
    <div className="relative flex gap-3 sm:gap-6">
      {/* Time column */}
      <div className="w-12 sm:w-20 shrink-0 text-right pt-3">
        <span className="text-[10px] sm:text-xs text-text-tertiary font-medium">
          {moment(transaction.transactionDateTime).format("hh:mm A")}
        </span>
      </div>

      {/* Line + dot */}
      <div className="relative flex flex-col items-center">
        <span
          className={`w-3 h-3 rounded-full mt-3 ring-4 shrink-0 ${
            isIncome ? "bg-success ring-success-subtle" : "bg-danger ring-danger-subtle"
          }`}
        />
        {!isLast && <span className="w-px flex-1 bg-border-hairline mt-1" />}
      </div>

      {/* Content card */}
      <motion.button
        type="button"
        whileHover={reduceMotion ? undefined : { x: 4 }}
        transition={{ duration: DURATION.hover }}
        onClick={() => onSelect(transaction)}
        className="flex-1 mb-6 text-left p-4 rounded-md bg-surface-elevated
          border border-border-hairline hover:border-border-strong hover:shadow-1 transition-colors duration-150
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center border shrink-0"
              style={
                category
                  ? {
                      backgroundColor: `${category.color}22`,
                      borderColor: `${category.color}55`,
                      color: category.color,
                    }
                  : { borderColor: "var(--color-border-hairline)", color: "var(--color-text-secondary)" }
              }
            >
              {category ? (
                <CategoryIcon name={category.icon} size={16} />
              ) : (
                <LuReceipt size={16} aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-text-primary truncate">{title}</p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                {category && (
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                    style={{ backgroundColor: `${category.color}22`, color: category.color }}
                  >
                    <CategoryIcon name={category.icon} size={10} />
                    {category.name}
                  </span>
                )}
                {transaction.budgets?.map((b) => (
                  <Badge key={b._id} tone="primary" icon={<LuWallet size={10} aria-hidden="true" />}>
                    {b.name}
                  </Badge>
                ))}
                {hasAttachments && (
                  <p className="text-xs text-text-tertiary flex items-center gap-1">
                    <LuCamera size={11} aria-hidden="true" />
                    {transaction.attachments.length}{" "}
                    {transaction.attachments.length === 1 ? "Attachment" : "Attachments"}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div
            className={`flex items-center gap-1 text-sm font-semibold shrink-0 ${
              isIncome ? "text-success" : "text-danger"
            }`}
          >
            {isIncome ? "+" : "-"}₹{transaction.amount}
            {isIncome ? (
              <LuArrowUpRight size={14} aria-hidden="true" />
            ) : (
              <LuArrowDownRight size={14} aria-hidden="true" />
            )}
          </div>
        </div>
      </motion.button>
    </div>
  );
};

export default React.memo(TimelineItem);
