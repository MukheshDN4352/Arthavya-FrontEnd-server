import React, { useEffect, Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { Loader } from "lucide-react";

import { useAuthStore } from "./store/useAuthStore";
import { useThemeStore } from "./store/useThemeStore";
import ProtectedRoute from "./components/routing/ProtectedRoute";
import OnboardingRoute from "./components/routing/OnboardingRoute";

// Route-level code splitting — every page loads as its own chunk instead of
// all being bundled into the initial download. This matters most for
// Login/Signup (the very first thing a logged-out visitor downloads: it
// used to also carry the entire authenticated app with it) and equally for
// every dashboard page (an authenticated user landing on /dashboard no
// longer pays for Income/Expense/Bills/Budget/Timeline/Profile code they
// haven't navigated to yet). Reports was already split this way (it pulls
// in @react-pdf/renderer, ~1.5MB on its own) — the rest now follow the same
// pattern for consistency and the same initial-bundle win.
const Login = lazy(() => import("./pages/Auth/Login"));
const Signup = lazy(() => import("./pages/Auth/Signup"));
const Onboarding = lazy(() => import("./pages/Auth/Onboarding"));

const Home = lazy(() => import("./pages/Dashboard/Home"));
const Income = lazy(() => import("./pages/Dashboard/Income"));
const Expense = lazy(() => import("./pages/Dashboard/Expense"));
const BudgetCycle = lazy(() => import("./pages/Dashboard/BudgetCycle"));
const BudgetCycleDetails = lazy(() => import("./pages/Dashboard/BudgetCycleDetails"));
const Profile = lazy(() => import("./pages/Dashboard/Profile"));
const FinancialTimeline = lazy(() => import("./pages/Dashboard/FinancialTimeline"));
const DailyTimeline = lazy(() => import("./pages/Dashboard/DailyTimeline"));
const BillsAndDues = lazy(() => import("./pages/Dashboard/BillsAndDues"));
const Reports = lazy(() => import("./pages/Dashboard/Reports"));

const PageLoader = () => (
  <div className="flex items-center justify-center h-screen">
    <Loader className="size-10 animate-spin" />
  </div>
);

const App = () => {
  const {
    authUser,
    isCheckingAuth,
    checkAuth,
  } = useAuthStore();
  const initTheme = useThemeStore((state) => state.initTheme);

  // Check authentication when app loads
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Reconcile the theme store with whatever index.html's anti-FOUC inline
  // script already applied, and start watching OS-preference changes.
  useEffect(() => {
    initTheme();
  }, [initTheme]);

  // ✅ Show loader while checking auth
  if (isCheckingAuth && !authUser) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="size-10 animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Root Route — ProtectedRoute itself resolves /login vs /onboarding vs /dashboard */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Navigate to="/dashboard" replace />
            </ProtectedRoute>
          }
        />

        {/* Auth Routes */}
        <Route
          path="/login"
          element={
            !authUser ? <Login /> : <Navigate to="/dashboard" />
          }
        />
        <Route
          path="/signup"
          element={
            !authUser ? <Signup /> : <Navigate to="/dashboard" />
          }
        />

        {/* Opening Balance Onboarding — mandatory, one-time, after first login */}
        <Route
          path="/onboarding"
          element={
            <OnboardingRoute>
              <Onboarding />
            </OnboardingRoute>
          }
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/income"
          element={
            <ProtectedRoute>
              <Income />
            </ProtectedRoute>
          }
        />
        <Route
          path="/expense"
          element={
            <ProtectedRoute>
              <Expense />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        {/* Categories now lives inside the Profile page */}
        <Route path="/categories" element={<Navigate to="/profile" />} />
        <Route
          path="/bills"
          element={
            <ProtectedRoute>
              <BillsAndDues />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/timeline"
          element={
            <ProtectedRoute>
              <FinancialTimeline />
            </ProtectedRoute>
          }
        />
        <Route
          path="/timeline/:date"
          element={
            <ProtectedRoute>
              <DailyTimeline />
            </ProtectedRoute>
          }
        />

        {/* Budget Cycle Routes */}
          <Route
            path="/budgetCycle"
            element={
              <ProtectedRoute>
                <BudgetCycle />
              </ProtectedRoute>
            }
          />

          <Route
            path="/budgetCycle/:id"
            element={
              <ProtectedRoute>
                <BudgetCycleDetails />
              </ProtectedRoute>
            }
          />
      </Routes>
      </Suspense>

     <Toaster
  position="top-center"
  toastOptions={{
    style: {
      background: "transparent",
      boxShadow: "none",
      padding: 0,
    },
  }}/>
  
    </div>
  );
};

export default App;