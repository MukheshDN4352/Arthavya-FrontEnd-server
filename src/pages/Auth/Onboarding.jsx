import React, { useState } from "react";
import AuthLayout from "../../components/layouts/AuthLayout.jsx";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useAuthStore } from "../../store/useAuthStore";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { MAX_AMOUNT, MAX_AMOUNT_MESSAGE } from "../../utils/validationLimits";
import { DURATION, EASE } from "../../styles/motion";

// One-time, mandatory screen shown right after a user's first successful
// login (see components/routing/OnboardingRoute.jsx — it's the only way
// here, and a completed user can never reach it again). No Skip button by
// design: a user who genuinely wants to start from zero enters 0.
const Onboarding = () => {
  const [openingBalance, setOpeningBalance] = useState("");
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const { saveOpeningBalance, isSavingOpeningBalance } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (openingBalance.trim() === "") {
      setError("Opening balance is required.");
      return;
    }

    const value = Number(openingBalance);
    if (Number.isNaN(value)) {
      setError("Enter a valid number.");
      return;
    }
    if (value < 0) {
      setError("Opening balance cannot be negative.");
      return;
    }
    if (value > MAX_AMOUNT) {
      setError(MAX_AMOUNT_MESSAGE);
      return;
    }

    setError(null);

    try {
      await saveOpeningBalance(value);
      navigate("/dashboard");
    } catch {
      // failure toast already shown by the store
    }
  };

  return (
    <AuthLayout>
      <motion.div
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: DURATION.shell, ease: EASE.out }}
        className="w-full max-w-md"
      >
        <Card variant="glass" padding="lg">
          <h3 className="text-2xl font-semibold text-text-primary">Welcome!</h3>

          <p className="text-text-secondary text-sm mt-2 mb-8">
            Let&apos;s set up your account before you start tracking your finances.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Opening Balance *"
              type="number"
              inputMode="decimal"
              min="0"
              max={MAX_AMOUNT}
              step="any"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(e.target.value)}
              placeholder="10000"
              helperText="This is the amount of money you currently have. It is NOT treated as income."
              error={error}
              autoFocus
            />

            <Button type="submit" variant="primary" size="lg" fullWidth loading={isSavingOpeningBalance}>
              {isSavingOpeningBalance ? "Saving..." : "Continue"}
            </Button>
          </form>
        </Card>
      </motion.div>
    </AuthLayout>
  );
};

export default Onboarding;
