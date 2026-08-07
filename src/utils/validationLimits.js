// Shared frontend validation limits — kept in sync with the backend's
// identical constants in backend/src/validators/common.validator.js so the
// same value is rejected on both sides, not just re-derived independently.

// Blocks unrealistic values from an accidental extra digit or two (e.g.
// "999999999999999999") while staying generous enough for any legitimate
// personal-finance entry. Applies to income, expense, bill, budget, and
// opening-balance amounts alike.
export const MAX_AMOUNT = 999_999_999;

export const MAX_AMOUNT_MESSAGE = `Amount cannot exceed ${MAX_AMOUNT.toLocaleString("en-IN")}`;

// Matches common.validator.js's notesSchema.
export const MAX_NOTES_LENGTH = 1000;

// Matches budgetCycleController.js's MAX_CUSTOM_BUDGETS_PER_MONTH — a
// live DB count on that side (can't live in a Zod schema), so this copy
// exists purely to drive the frontend's own pre-emptive UI gating
// (disabling "Add Custom Budget" / the Create button before the user ever
// hits the backend's own rejection).
export const MAX_CUSTOM_BUDGETS_PER_MONTH = 4;

// Matches expense.validator.js's Emergency Budget Override fields.
export const MIN_EMERGENCY_REASON_LENGTH = 20;
export const MAX_EMERGENCY_REASON_LENGTH = 1000;
export const MAX_EMERGENCY_PROOF_IMAGES = 3;
