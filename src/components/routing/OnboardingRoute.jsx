import React from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import { needsOnboarding } from "../../utils/onboarding";

// Guards /onboarding itself — the mirror image of ProtectedRoute. Not
// logged in -> /login. Already completed onboarding -> straight to the
// dashboard, so a returning user can never see this screen again.
const OnboardingRoute = ({ children }) => {
  const authUser = useAuthStore((state) => state.authUser);

  if (!authUser) return <Navigate to="/login" replace />;
  if (!needsOnboarding(authUser)) return <Navigate to="/dashboard" replace />;

  return children;
};

export default OnboardingRoute;
