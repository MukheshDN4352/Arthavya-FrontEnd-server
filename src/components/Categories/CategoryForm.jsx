import React, { useState } from "react";
import { CATEGORY_COLORS, CATEGORY_ICONS, CategoryIcon } from "../../utils/categoryOptions";
import Input from "../ui/Input";
import Button from "../ui/Button";

// Reused in three places: the inline "create new category" panel inside
// CategoryDropdown, and the Add/Edit modals on the Categories management page.
const CategoryForm = ({
  initialCategory = null,
  lockedType = null, // "income" | "expense" | null (null = user picks)
  onSubmit,
  onCancel,
  isSubmitting,
}) => {
  const isEdit = Boolean(initialCategory);
  const isDefault = Boolean(initialCategory?.isDefault);

  const [name, setName] = useState(initialCategory?.name || "");
  const [type, setType] = useState(initialCategory?.type || lockedType || "expense");
  const [icon, setIcon] = useState(initialCategory?.icon || "Tag");
  const [color, setColor] = useState(initialCategory?.color || "#64748b");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isDefault && !name.trim()) {
      setError("Name is required");
      return;
    }
    setError("");

    try {
      await onSubmit({
        ...(isDefault ? {} : { name: name.trim() }),
        type,
        icon,
        color,
      });
    } catch {
      // failure toast already shown by the store
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Preview */}
      <div className="flex items-center justify-center">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center border"
          style={{ backgroundColor: `${color}22`, borderColor: `${color}55`, color }}
        >
          <CategoryIcon name={icon} size={28} />
        </div>
      </div>

      {/* Type */}
      {!lockedType && !isEdit && (
        <div>
          <label className="text-sm text-text-secondary font-medium">Type *</label>
          <div className="flex gap-2 mt-2">
            {["expense", "income"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`flex-1 py-2.5 rounded-md border text-sm font-medium capitalize transition-colors duration-150
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                  type === t
                    ? "bg-primary-subtle border-primary-subtle-border text-primary"
                    : "bg-surface-sunken border-border-hairline text-text-secondary hover:text-text-primary"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Name */}
      <Input
        label="Name *"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        disabled={isDefault}
        placeholder="e.g. Photography, Crypto..."
        error={error}
        helperText={isDefault ? "Default category names can't be changed." : undefined}
      />

      {/* Icon picker */}
      <div>
        <label className="text-sm text-text-secondary font-medium">Icon</label>
        <div className="grid grid-cols-8 gap-2 mt-2 max-h-36 overflow-y-auto pr-1">
          {CATEGORY_ICONS.map((iconName) => {
            const isActive = iconName === icon;
            return (
              <button
                key={iconName}
                type="button"
                onClick={() => setIcon(iconName)}
                aria-label={iconName}
                className={`aspect-square rounded-sm flex items-center justify-center border transition-colors duration-150
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                  isActive
                    ? "bg-primary-subtle border-primary-subtle-border text-primary"
                    : "bg-surface-sunken border-border-hairline text-text-secondary hover:text-text-primary"
                }`}
              >
                <CategoryIcon name={iconName} size={16} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Color picker */}
      <div>
        <label className="text-sm text-text-secondary font-medium">Color</label>
        <div className="flex flex-wrap gap-2 mt-2">
          {CATEGORY_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => setColor(c.hex)}
              title={c.name}
              aria-label={c.name}
              style={{
                backgroundColor: c.hex,
                "--tw-ring-offset-color": "var(--color-surface-elevated)",
              }}
              className={`w-8 h-8 rounded-full transition-shadow duration-150 ${
                color === c.hex ? "ring-2 ring-offset-2 ring-primary" : ""
              }`}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={isSubmitting}>
          {isSubmitting ? "Saving..." : isEdit ? "Save Changes" : "Create Category"}
        </Button>
      </div>
    </form>
  );
};

export default CategoryForm;
