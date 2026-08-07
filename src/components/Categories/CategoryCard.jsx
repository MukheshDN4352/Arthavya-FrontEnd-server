import React from "react";
import { LuPencil, LuTrash2 } from "react-icons/lu";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import { CategoryIcon } from "../../utils/categoryOptions";

// Wrapped in React.memo since this renders once per category in a grid —
// `onEdit`/`onDelete` are stable setState functions (see CategoryManager.jsx),
// so memo can skip re-rendering cards that haven't changed.
const CategoryCard = ({ category, onEdit, onDelete }) => {
  return (
    // Not `interactive` — this card isn't clickable as a whole, only its
    // Edit/Delete buttons are.
    <Card padding="sm" className="transition-shadow duration-200 hover:shadow-2">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${category.color}22`, color: category.color }}
        >
          <CategoryIcon name={category.icon} size={20} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-text-primary truncate">{category.name}</p>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <Badge tone={category.isDefault ? "neutral" : "primary"}>
              {category.isDefault ? "Default" : "Custom"}
            </Badge>
            <Badge tone="neutral" className="capitalize">
              {category.type}
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4">
        <button
          type="button"
          onClick={() => onEdit(category)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-sm
            bg-primary-subtle border border-primary-subtle-border text-primary text-xs font-medium
            hover:bg-primary-subtle transition-colors duration-150
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          <LuPencil size={13} aria-hidden="true" /> Edit
        </button>

        {/* Default categories are shared across every user and can never be
            deleted — only a user's own custom categories get this button. */}
        {!category.isDefault && (
          <button
            type="button"
            onClick={() => onDelete(category)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-sm text-xs font-medium
              bg-danger-subtle border border-danger-subtle-border text-danger
              hover:bg-danger-subtle transition-colors duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <LuTrash2 size={13} aria-hidden="true" /> Delete
          </button>
        )}
      </div>
    </Card>
  );
};

export default React.memo(CategoryCard);
