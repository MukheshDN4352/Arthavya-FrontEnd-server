import React, { useState, useRef, useEffect } from "react";
import AuthLayout from "../../components/layouts/AuthLayout";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { validateEmail, validatePassword, PASSWORD_REQUIREMENTS_TEXT } from "../../utils/helper.js";
import { Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { DURATION } from "../../styles/motion";

// Registration steps: 1 = name + email, 2 = otp verification, 3 = password
const STEP_NAME_EMAIL = 1;
const STEP_OTP = 2;
const STEP_PASSWORD = 3;

const Signup = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const {
    sendOtp,
    verifyOtp,
    createAccount,
    authUser,
    isSendingOtp,
    isVerifyingOtp,
    isCreatingAccount,
  } = useAuthStore();

  const [step, setStep] = useState(STEP_NAME_EMAIL);

  // ================= STATES =================
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  // OTP state
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const inputsRef = useRef([]);

  // Account created + logged in -> go straight to the dashboard
  useEffect(() => {
    if (authUser) {
      navigate("/dashboard");
    }
  }, [authUser, navigate]);

  // ================= STEP 1: SEND OTP =================
  const handleSendOtp = async (e) => {
    e.preventDefault();

    if (!fullName.trim()) return setError("Full name is required");
    if (!validateEmail(email)) return setError("Enter a valid email");

    setError("");

    try {
      await sendOtp({ fullName, email });
      setOtp(new Array(6).fill(""));
      setStep(STEP_OTP);
    } catch {
      // failure toast already shown by the store
    }
  };

  // ================= STEP 2: OTP HANDLING =================
  const handleOtpChange = (element, index) => {
    if (!/^[0-9]?$/.test(element.value)) return;

    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    if (element.value && index < 5) {
      inputsRef.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    const pasteData = e.clipboardData.getData("text").trim();
    if (!/^\d{6}$/.test(pasteData)) return;

    const newOtp = pasteData.split("");
    setOtp(newOtp);

    newOtp.forEach((digit, index) => {
      if (inputsRef.current[index]) {
        inputsRef.current[index].value = digit;
      }
    });

    inputsRef.current[5]?.focus();
  };

  const handleVerifyOtp = async () => {
    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      return setError("Please enter the complete 6-digit OTP");
    }

    setError("");

    try {
      await verifyOtp({ email, otp: enteredOtp });
      setStep(STEP_PASSWORD);
    } catch {
      // failure toast already shown by the store
    }
  };

  const handleResendOtp = async () => {
    setError("");
    try {
      await sendOtp({ fullName, email });
      setOtp(new Array(6).fill(""));
    } catch {
      // failure toast already shown by the store
    }
  };

  // ================= STEP 3: CREATE ACCOUNT =================
  const handleCreateAccount = async (e) => {
    e.preventDefault();

    if (!validatePassword(password)) {
      return setError(PASSWORD_REQUIREMENTS_TEXT);
    }
    if (password !== confirmPassword) {
      return setError("Passwords do not match");
    }

    setError("");

    try {
      await createAccount({ email, password });
      // authUser gets set on success -> useEffect above redirects to /dashboard
    } catch {
      // failure toast already shown by the store
    }
  };

  return (
    <AuthLayout>
      <motion.div
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: DURATION.shell }}
        className="w-full max-w-lg"
      >
        <Card variant="glass" padding="lg">
          <h3 className="text-2xl font-semibold text-text-primary text-center">Create Account</h3>

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-2 mt-4 mb-2">
            {[STEP_NAME_EMAIL, STEP_OTP, STEP_PASSWORD].map((s) => (
              <div
                key={s}
                className={`h-1.5 w-8 rounded-full transition-colors duration-300 ${
                  step === s ? "bg-primary" : step > s ? "bg-success" : "bg-surface-sunken"
                }`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === STEP_NAME_EMAIL && (
              <motion.form
                key="step-1"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -20 }}
                transition={{ duration: DURATION.shell }}
                onSubmit={handleSendOtp}
                className="space-y-6 mt-6"
              >
                <Input
                  label="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                />

                <Input
                  label="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="john@gmail.com"
                />

                {error && (
                  <p role="alert" className="text-danger text-sm">
                    {error}
                  </p>
                )}

                <Button type="submit" variant="primary" size="lg" fullWidth loading={isSendingOtp}>
                  {isSendingOtp ? "Sending OTP..." : "Send OTP"}
                </Button>

                <p className="text-sm text-text-secondary text-center mt-6">
                  Already have an account?{" "}
                  <Link to="/login" className="text-primary hover:text-primary-hover transition-colors duration-150">
                    Login
                  </Link>
                </p>
              </motion.form>
            )}

            {step === STEP_OTP && (
              <motion.div
                key="step-2"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -20 }}
                transition={{ duration: DURATION.shell }}
                className="space-y-6 mt-6"
              >
                <p className="text-sm text-text-secondary text-center">
                  Enter the 6-digit code sent to{" "}
                  <span className="text-text-primary font-medium">{email}</span>
                </p>

                <div className="grid grid-cols-6 gap-2 sm:gap-3" onPaste={handlePaste}>
                  {otp.map((data, index) => (
                    <input
                      key={index}
                      type="text"
                      inputMode="numeric"
                      maxLength="1"
                      value={data}
                      ref={(el) => (inputsRef.current[index] = el)}
                      onChange={(e) => handleOtpChange(e.target, index)}
                      onKeyDown={(e) => handleKeyDown(e, index)}
                      aria-label={`OTP digit ${index + 1}`}
                      className="w-full max-w-12 mx-auto aspect-square text-center text-lg sm:text-xl rounded-md bg-surface-sunken border border-border-hairline
                        text-text-primary transition-colors duration-150
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                    />
                  ))}
                </div>

                {error && (
                  <p role="alert" className="text-danger text-sm">
                    {error}
                  </p>
                )}

                <Button type="button" variant="success" size="lg" fullWidth onClick={handleVerifyOtp} loading={isVerifyingOtp}>
                  {isVerifyingOtp ? "Verifying..." : "Verify OTP"}
                </Button>

                <p className="text-sm text-text-secondary text-center">
                  Didn&apos;t get the code?{" "}
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isSendingOtp}
                    className="text-primary hover:text-primary-hover transition-colors duration-150 disabled:opacity-50"
                  >
                    {isSendingOtp ? "Resending..." : "Resend OTP"}
                  </button>
                </p>
              </motion.div>
            )}

            {step === STEP_PASSWORD && (
              <motion.form
                key="step-3"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -20 }}
                transition={{ duration: DURATION.shell }}
                onSubmit={handleCreateAccount}
                className="space-y-6 mt-6"
              >
                <p className="text-sm text-text-secondary text-center">
                  Email verified. Set a password to finish creating your account.
                </p>

                <Input
                  label="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  helperText={PASSWORD_REQUIREMENTS_TEXT}
                  trailingIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="text-text-tertiary hover:text-primary transition-colors duration-150"
                    >
                      {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                    </button>
                  }
                />

                <Input
                  label="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  trailingIcon={
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      className="text-text-tertiary hover:text-primary transition-colors duration-150"
                    >
                      {showConfirmPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                    </button>
                  }
                />

                {error && (
                  <p role="alert" className="text-danger text-sm">
                    {error}
                  </p>
                )}

                <Button type="submit" variant="primary" size="lg" fullWidth loading={isCreatingAccount}>
                  {isCreatingAccount ? "Creating Account..." : "Create Account"}
                </Button>
              </motion.form>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    </AuthLayout>
  );
};

export default Signup;
