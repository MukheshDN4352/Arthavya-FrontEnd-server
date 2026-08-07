// JS-side mirror of index.css's motion intent. CSS custom properties can't
// feed a framer-motion `transition={{ duration }}` prop directly, so these
// numbers are the single source of truth for framer-motion call sites —
// kept in sync with the durations described in the design system by
// convention/comment, not by mechanical derivation from CSS.
export const DURATION = {
  hover: 0.12,
  button: 0.15,
  dropdown: 0.18,
  card: 0.2,
  shell: 0.25, // sidebar / modal / page
  chart: 0.4,
};

export const EASE = {
  standard: [0.22, 1, 0.36, 1],
  out: "easeOut",
};
