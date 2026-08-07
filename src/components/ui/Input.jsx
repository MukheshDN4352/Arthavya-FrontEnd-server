import React, { useId } from "react";
import clsx from "clsx";

// Replaces the ~30-file inline `<input>` recipe (`bg-white/[0.05] border
// border-white/[0.08] ... focus:border-white/[0.2]`) — that focus state was
// a border-color change only, with no visible ring, which fails WCAG
// 2.4.7/2.4.11. This adds a real focus-visible ring plus label/error/helper
// slots and aria wiring (zero aria-* existed anywhere in the app before).
const Input = React.forwardRef(
  ({ label, error, helperText, id, leadingIcon, trailingIcon, className, type, onWheel, ...rest }, ref) => {
    const autoId = useId();
    const inputId = id || autoId;
    const errorId = error ? `${inputId}-error` : undefined;
    const helperId = !error && helperText ? `${inputId}-helper` : undefined;

    // Chrome/Edge/Firefox all decrement/increment a FOCUSED number input by
    // one `step` on every mouse-wheel tick — including an incidental scroll
    // of the page while the cursor happens to be hovering it. Blurring on
    // wheel makes a scroll just scroll, instead of silently editing
    // whatever amount the user typed (e.g. Budget Limit 10000 -> 9999 from
    // a single accidental tick).
    const handleWheel = (event) => {
      if (type === "number") event.currentTarget.blur();
      onWheel?.(event);
    };

    return (
      <div>
        {label && (
          <label htmlFor={inputId} className="text-sm text-text-secondary font-medium">
            {label}
          </label>
        )}
        <div className={clsx("relative", label && "mt-2")}>
          {leadingIcon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={type}
            onWheel={handleWheel}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={errorId || helperId}
            className={clsx(
              "w-full px-4 py-3 rounded-md bg-surface-sunken border text-text-primary",
              "placeholder:text-text-tertiary transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:border-transparent",
              error ? "border-danger" : "border-border-hairline",
              leadingIcon && "pl-10",
              trailingIcon && "pr-10",
              className
            )}
            {...rest}
          />
          {trailingIcon && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary">
              {trailingIcon}
            </span>
          )}
        </div>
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

Input.displayName = "Input";

export default Input;
