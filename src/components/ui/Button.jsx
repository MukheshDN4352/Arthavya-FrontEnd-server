import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Loader2 } from "lucide-react";
import clsx from "clsx";
import { DURATION } from "../../styles/motion";

// The one button primitive for the whole app. Consolidates: the amber CTA
// recipe duplicated across AddExpenseForm/BillTemplateForm/CategoryForm/
// TimePicker/Reports/MergeCategoryModal/CategoryDropdown, the blue tab
// recipe, the Login/Signup `.liquid-glass-btn` mechanism (retired, not
// ported — its cursor-tracking shine-sweep doesn't fit "animations should
// never attract attention"), the broken `.glass-btn` in BudgetHealthCard,
// and the ≥6 duplicated danger-button recipes.
const VARIANT_CLASSES = {
  primary:
    "bg-primary-subtle border border-primary-subtle-border text-primary hover:border-primary active:bg-primary/20",
  secondary:
    "bg-surface-sunken text-text-primary border border-border-hairline hover:border-border-strong",
  ghost: "bg-transparent text-text-secondary hover:bg-glass-surface-strong hover:text-text-primary",
  outline: "bg-transparent border border-border-strong text-text-primary hover:bg-glass-surface-strong",
  danger: "bg-danger text-text-on-primary hover:bg-danger-hover shadow-1",
  success: "bg-success text-text-on-primary hover:opacity-90 shadow-1",
};

const SIZE_CLASSES = {
  sm: "text-xs px-3 py-1.5 gap-1.5 rounded-sm",
  md: "text-sm px-4 py-2.5 gap-2 rounded-md",
  lg: "text-base px-6 py-3 gap-2 rounded-md",
};

const Button = React.forwardRef(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      disabled = false,
      fullWidth = false,
      icon,
      trailingIcon,
      type = "button",
      className,
      children,
      ...rest
    },
    ref
  ) => {
    const reduceMotion = useReducedMotion();
    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        whileTap={reduceMotion || isDisabled ? undefined : { scale: 0.97 }}
        transition={{ duration: DURATION.button }}
        className={clsx(
          "inline-flex items-center justify-center font-medium",
          "transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
          "disabled:opacity-50 disabled:pointer-events-none select-none whitespace-nowrap",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          fullWidth && "w-full",
          className
        )}
        style={{ transitionDuration: `${DURATION.button * 1000}ms` }}
        {...rest}
      >
        {loading ? (
          <Loader2 className="animate-spin" size={16} aria-hidden="true" />
        ) : (
          icon
        )}
        {children}
        {!loading && trailingIcon}
      </motion.button>
    );
  }
);

Button.displayName = "Button";

export default Button;
