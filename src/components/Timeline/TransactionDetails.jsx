import React from "react";
import Modal from "../Modal";
import moment from "moment";
import { LuCamera, LuArrowUpRight, LuArrowDownRight, LuReceipt, LuReceiptText, LuWallet } from "react-icons/lu";
import Badge from "../ui/Badge";
import { CategoryIcon } from "../../utils/categoryOptions";

const DetailRow = ({ label, value }) => (
  <div>
    <p className="text-xs text-text-tertiary">{label}</p>
    <p className="text-sm text-text-primary mt-1">{value}</p>
  </div>
);

const TransactionDetails = ({ transaction, onClose, onViewAttachments }) => {
  const isIncome = transaction?.type === "income";
  const category = transaction?.category;
  const title = transaction?.name || "Untitled";
  const categoryName = category?.name || "Uncategorized";
  const hasAttachments =
    Array.isArray(transaction?.attachments) && transaction.attachments.length > 0;

  return (
    <Modal isOpen={Boolean(transaction)} onClose={onClose} title="Transaction Details">
      {transaction && (
        <div className="space-y-5">
          {/* Category icon + title + amount */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center border shrink-0"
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
                  <CategoryIcon name={category.icon} size={20} />
                ) : (
                  <LuReceipt size={20} aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs text-text-tertiary uppercase tracking-wide">
                  {isIncome ? "Income" : "Expense"}
                </p>
                <h4 className="text-xl font-semibold text-text-primary mt-0.5 truncate">{title}</h4>
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  {category && (
                    <span
                      className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: `${category.color}22`, color: category.color }}
                    >
                      <CategoryIcon name={category.icon} size={11} />
                      {category.name}
                    </span>
                  )}
                  {transaction?.billInstanceID && (
                    <Badge tone="neutral" icon={<LuReceiptText size={10} aria-hidden="true" />} title="Settled from Bills & Dues">
                      Bills & Dues
                    </Badge>
                  )}
                  {transaction?.budgets?.map((b) => (
                    <Badge key={b._id} tone="primary" icon={<LuWallet size={10} aria-hidden="true" />} title={`Included in ${b.name}`}>
                      {b.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
            <div
              className={`text-xl sm:text-2xl font-bold flex items-center gap-1 shrink-0 ${
                isIncome ? "text-success" : "text-danger"
              }`}
            >
              {isIncome ? "+" : "-"}₹{transaction.amount}
              {isIncome ? (
                <LuArrowUpRight size={20} aria-hidden="true" />
              ) : (
                <LuArrowDownRight size={20} aria-hidden="true" />
              )}
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-4">
            <DetailRow label="Category" value={categoryName} />
            <DetailRow label="Type" value={isIncome ? "Income" : "Expense"} />
            <DetailRow
              label="Date"
              value={moment(transaction.transactionDateTime).format("Do MMM YYYY")}
            />
            <DetailRow
              label="Time"
              value={moment(transaction.transactionDateTime).format("hh:mm A")}
            />
            <DetailRow
              label="Created"
              value={moment(transaction.createdAt).format("Do MMM YYYY, hh:mm A")}
            />
            <DetailRow
              label="Updated"
              value={moment(transaction.updatedAt).format("Do MMM YYYY, hh:mm A")}
            />
          </div>

          {/* Notes */}
          {transaction.notes && (
            <div>
              <p className="text-xs text-text-tertiary mb-1">Notes</p>
              <p className="text-sm text-text-secondary bg-surface-sunken border border-border-hairline rounded-md p-3">
                {transaction.notes}
              </p>
            </div>
          )}

          {/* Attachments */}
          {hasAttachments && (
            <button
              type="button"
              onClick={() => onViewAttachments(transaction.attachments)}
              className="flex items-center gap-2 text-sm text-primary hover:text-primary-hover transition-colors duration-150
                rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <LuCamera size={16} aria-hidden="true" />
              View {transaction.attachments.length}{" "}
              {transaction.attachments.length === 1 ? "Attachment" : "Attachments"}
            </button>
          )}
        </div>
      )}
    </Modal>
  );
};

export default TransactionDetails;
