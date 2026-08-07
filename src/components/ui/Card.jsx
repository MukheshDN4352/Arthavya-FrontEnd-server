import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import clsx from "clsx";
import { DURATION } from "../../styles/motion";

// The mechanism that actually fixes "glass on every surface": `flat`/
// `elevated` render a clean, bordered surface with no blur at all — this is
// what most of the app's ~59 hand-rolled `bg-white/[0.04] backdrop-blur-2xl`
// cards migrate to. `glass` is reserved for chrome/overlays (sidebar,
// navbar, modals, dropdowns, toasts) per the design system's "glass is an
// enhancement, not the default" rule — don't reach for it for an ordinary
// content card.
const VARIANT_CLASSES = {
  flat: "bg-surface-elevated border border-border-hairline",
  elevated: "bg-surface-elevated border border-border-hairline shadow-1",
  glass: "bg-glass-surface backdrop-blur-glass-md border border-glass-border shadow-3",
};

const PADDING_CLASSES = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

const Card = React.forwardRef(
  ({ variant = "elevated", padding = "md", interactive = false, className, children, ...rest }, ref) => {
    const reduceMotion = useReducedMotion();
    const classes = clsx(
      "rounded-lg",
      VARIANT_CLASSES[variant],
      PADDING_CLASSES[padding],
      interactive && "cursor-pointer transition-shadow duration-200 hover:shadow-2",
      className
    );

    if (interactive && !reduceMotion) {
      return (
        <motion.div
          ref={ref}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: DURATION.card }}
          className={classes}
          {...rest}
        >
          {children}
        </motion.div>
      );
    }

    return (
      <div ref={ref} className={classes} {...rest}>
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

export default Card;
