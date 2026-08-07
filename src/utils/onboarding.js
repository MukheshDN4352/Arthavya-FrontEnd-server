// Single source of truth for "does this user still need the Opening
// Balance onboarding" — used by both route guards (ProtectedRoute /
// OnboardingRoute) so the rule only ever lives in one place.
//
// `openingBalance == null` (loose equality) deliberately catches both
// `null` and `undefined` while leaving `0` alone — a user who set their
// opening balance to 0 must never be sent back through onboarding.
export const needsOnboarding = (user) => {
  if (!user) return false;
  return !user.hasCompletedOnboarding || user.openingBalance == null;
};
