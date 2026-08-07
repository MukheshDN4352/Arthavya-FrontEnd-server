import React, { useId } from "react";
import clsx from "clsx";

// Textarea counterpart to Input.jsx — same token/focus-ring/aria treatment,
// replacing the inline `<textarea>` recipe duplicated in every form.
const Textarea = React.forwardRef(
  ({ label, error, helperText, id, rows = 3, className, ...rest }, ref) => {
    const autoId = useId();
    const textareaId = id || autoId;
    const errorId = error ? `${textareaId}-error` : undefined;
    const helperId = !error && helperText ? `${textareaId}-helper` : undefined;

    return (
      <div>
        {label && (
          <label htmlFor={textareaId} className="text-sm text-text-secondary font-medium">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={errorId || helperId}
          className={clsx(
            "w-full px-4 py-3 rounded-md bg-surface-sunken border text-text-primary resize-none",
            "placeholder:text-text-tertiary transition-colors duration-150",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:border-transparent",
            error ? "border-danger" : "border-border-hairline",
            label && "mt-2",
            className
          )}
          {...rest}
        />
        {error && (
          <p id={errorId} role="alert" className="text-danger text-xs mt-1.5">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={helperId} className="text-text-tertiary text-xs mt-1.5">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export default Textarea;
