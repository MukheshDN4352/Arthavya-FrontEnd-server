import React from "react";
import {
  LuTrendingUp,
  LuTrendingDown,
  LuTrash2,
  LuPencil,
  LuReceipt,
  LuCamera,
  LuReceiptText,
  LuWallet,
} from "react-icons/lu";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import { CategoryIcon } from "../../utils/categoryOptions";

// Wrapped in React.memo since this renders once per transaction in
// ExpenseList/IncomeList grids (potentially dozens of items) — `id`/`item`
// are stable references from the parent's array (unchanged rows keep the
// same object identity across store updates), and `onDelete`/`onEdit` are
// now stable callbacks too (see Expense.jsx/Income.jsx), so memo actually
// gets to skip re-rendering rows that haven't changed.
const TransactionInfoCard = ({
  id,
  item,
  name,
  category,
  date,
  amount,
  type,
  attachments,
  billInstanceID,
  budgets,
  hideDeleteBtn,
  onDelete,
  onEdit,
  onViewAttachments,
}) => {
  const isIncome = type === "income";
  const hasAttachments = Array.isArray(attachments) && attachments.length > 0;
  const title = name || "Untitled";

  return (
    // Not `interactive` — this row itself isn't clickable (only its Edit/
    // Delete/attachments controls are), so it gets a shadow-only hover lift
    // rather than the cursor-pointer + scale treatment reserved for cards
    // that are.
    <Card padding="sm" className="flex items-center gap-4 max-w-md transition-shadow duration-200 hover:shadow-2">
      {/* Category Icon */}
      <div
        className="w-12 h-12 flex items-center justify-center rounded-full border shrink-0"
        style={
          category
            ? { backgroundColor: `${category.color}22`, borderColor: `${category.color}55`, color: category.color }
            : { borderColor: "var(--color-border-hairline)", color: "var(--color-text-secondary)" }
        }
      >
        {category ? (
          <CategoryIcon name={category.icon} size={20} />
        ) : (
          <LuReceipt size={20} aria-hidden="true" />
        )}
      </div>

      {/* Content — always a vertical stack (title/badges, then photos, then
          actions) rather than trying to keep actions on the title's row and
          wrapping only when it doesn't fit. That conditional wrap made cards
          look inconsistent with each other (identical layout would silently
          break onto two rows only for whichever card had a longer badge/
          amount) — a fixed stack looks the same on every card, always. */}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-text-primary truncate">{title}</p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {category && (
              <span
                className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${category.color}22`, color: category.color }}
              >
                <CategoryIcon name={category.icon} size={11} />
                {category.name}
              </span>
            )}
            <p className="text-xs text-text-tertiary">{date}</p>
            {hasAttachments && (
              <button
                type="button"
                onClick={() => onViewAttachments?.(attachments)}
                className="flex items-center gap-1 text-xs text-text-tertiary hover:text-primary
                  transition-colors duration-150 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <LuCamera size={12} aria-hidden="true" />
                {attachments.length} {attachments.length === 1 ? "Photo" : "Photos"}
              </button>
            )}
            {billInstanceID && (
              <Badge tone="neutral" icon={<LuReceiptText size={10} aria-hidden="true" />} title="Settled from Bills & Dues">
                Bills & Dues
              </Badge>
            )}
            {budgets?.map((b) => (
              <Badge
                key={b._id}
                tone="primary"
                icon={<LuWallet size={10} aria-hidden="true" />}
                title={`Included in ${b.name}`}
              >
                {b.name}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Edit Button */}
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(item)}
              aria-label={`Edit ${title}`}
              className="p-2 rounded-sm bg-primary-subtle border border-primary-subtle-border text-primary
                transition-colors duration-150 hover:bg-primary-subtle
                active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <LuPencil size={16} aria-hidden="true" />
            </button>
          )}

          {/* Delete Button */}
          {!hideDeleteBtn && (
            <button
              type="button"
              onClick={() => onDelete(id)}
              aria-label={`Delete ${title}`}
              className="p-2 rounded-sm bg-danger-subtle border border-danger-subtle-border text-danger
                transition-colors duration-150 hover:bg-danger-subtle
                active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <LuTrash2 size={16} aria-hidden="true" />
            </button>
          )}

          {/* Amount */}
          <div
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md border text-sm font-medium ${
              isIncome
                ? "bg-success-subtle border-success-subtle-border text-success"
                : "bg-danger-subtle border-danger-subtle-border text-danger"
            }`}
          >
            {isIncome ? "+" : "-"}${amount}
            {isIncome ? (
              <LuTrendingUp size={16} aria-hidden="true" />
            ) : (
              <LuTrendingDown size={16} aria-hidden="true" />
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default React.memo(TransactionInfoCard);
