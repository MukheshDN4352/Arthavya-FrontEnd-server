import React from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import { needsOnboarding } from "../../utils/onboarding";

// Guards every authenticated page (dashboard, income, expense, reports, ...).
// Not logged in -> /login. Logged in but the Opening Balance onboarding
// hasn't been completed yet -> /onboarding, no exceptions — the whole app
// is meaningless without it, so a direct URL visit can't bypass it either.
const ProtectedRoute = ({ children }) => {
  const authUser = useAuthStore((state) => state.authUser);

  if (!authUser) return <Navigate to="/login" replace />;
  if (needsOnboarding(authUser)) return <Navigate to="/onboarding" replace />;

  return children;
};

export default ProtectedRoute;
