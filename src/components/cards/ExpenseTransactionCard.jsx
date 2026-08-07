import React from "react";
import {
  LuTrendingDown,
  LuTrash2,
  LuPencil,
  LuReceipt,
  LuCamera,
  LuReceiptText,
  LuWallet,
  LuTriangleAlert,
} from "react-icons/lu";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import { CategoryIcon } from "../../utils/categoryOptions";

// Expense's dedicated card — split out from the Income card (TransactionInfoCard)
// because expenses regularly carry extra metadata Income never has (a
// "settled from Bills & Dues" tag, one badge per budget it's tracked
// against), on top of the category/date/photo every transaction has.
// Cramming all of that into one wrapping row (as the shared card used to)
// pushed the icon to whatever vertical position the wrapped lines happened
// to land on, differently on every card. Here the icon is top-aligned and
// the extra tags get their own row, so the layout stays predictable no
// matter how many badges a given expense has.
// Wrapped in React.memo since this renders once per expense in ExpenseList's
// grid (potentially dozens of items) — `id`/`item` are stable references
// from the parent's array and `onDelete`/`onEdit` are stable callbacks, so
// memo can skip re-rendering rows that haven't changed.
const ExpenseTransactionCard = ({
  id,
  item,
  name,
  category,
  date,
  amount,
  attachments,
  billInstanceID,
  budgets,
  isEmergency,
  hideDeleteBtn,
  onDelete,
  onEdit,
  onViewAttachments,
  onViewDetails,
}) => {
  const hasAttachments = Array.isArray(attachments) && attachments.length > 0;
  const hasTags = Boolean(billInstanceID) || (budgets?.length ?? 0) > 0 || isEmergency;
  const title = name || "Untitled";

  return (
    // `interactive` only when a details view is actually wired up — the row
    // opens ExpenseDetailsModal on click; Edit/Delete/attachments each
    // stopPropagation() so clicking them doesn't also open it. `items-start`
    // (not `items-center`) keeps the icon pinned beside the title regardless
    // of how many rows follow below it.
    <Card
      padding="sm"
      interactive={Boolean(onViewDetails)}
      onClick={onViewDetails ? () => onViewDetails(item) : undefined}
      className="flex items-start gap-4 max-w-md transition-shadow duration-200 hover:shadow-2"
    >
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

      {/* Content — a fixed vertical stack: title, core info, tags (if any),
          actions. Always the same shape, never conditionally wrapping. */}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-text-primary truncate">{title}</p>

          {/* Core info: category, date, photo */}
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
                onClick={(e) => {
                  e.stopPropagation();
                  onViewAttachments?.(attachments);
                }}
                className="flex items-center gap-1 text-xs text-text-tertiary hover:text-primary
                  transition-colors duration-150 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <LuCamera size={12} aria-hidden="true" />
                {attachments.length} {attachments.length === 1 ? "Photo" : "Photos"}
              </button>
            )}
          </div>

          {/* Tags: Bills & Dues / budgets / Emergency — their own row, only when present */}
          {hasTags && (
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              {isEmergency && (
                <Badge tone="danger" icon={<LuTriangleAlert size={10} aria-hidden="true" />} title="Recorded as an Emergency Budget Override">
                  Emergency
                </Badge>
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
          )}
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Edit Button */}
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(item);
              }}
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
              onClick={(e) => {
                e.stopPropagation();
                onDelete(id);
              }}
              aria-label={`Delete ${title}`}
              className="p-2 rounded-sm bg-danger-subtle border border-danger-subtle-border text-danger
                transition-colors duration-150 hover:bg-danger-subtle
                active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <LuTrash2 size={16} aria-hidden="true" />
            </button>
          )}

          {/* Amount — always an outflow */}
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-md border text-sm font-medium bg-danger-subtle border-danger-subtle-border text-danger">
            -${amount}
            <LuTrendingDown size={16} aria-hidden="true" />
          </div>
        </div>
      </div>
    </Card>
  );
};

export default React.memo(ExpenseTransactionCard);
