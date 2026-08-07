import React, { useState, useEffect } from "react";
import AuthLayout from "../../components/layouts/AuthLayout.jsx";
import { useNavigate, Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { validateEmail } from "../../utils/helper.js";
import { Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { DURATION, EASE } from "../../styles/motion";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  // Zustand Store
  const { login, isLoggingIn, authUser } = useAuthStore();

  // If user logs in successfully -> redirect
  useEffect(() => {
    if (authUser) {
      navigate("/dashboard");
    }
  }, [authUser, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter the password.");
      return;
    }

    setError(null);

    await login({ email, password });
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
          <h3 className="text-2xl font-semibold text-text-primary">Welcome Back</h3>

          <p className="text-text-secondary text-sm mt-2 mb-8">Please enter your details to log in</p>

          <form onSubmit={handleLogin} className="space-y-5">
            <Input
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@gmail.com"
              type="email"
            />

            <Input
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              type={showPassword ? "text" : "password"}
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

            {error && (
              <p role="alert" className="text-danger text-sm">
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" size="lg" fullWidth loading={isLoggingIn}>
              {isLoggingIn ? "Logging in..." : "Login"}
            </Button>

            <p className="text-sm text-text-secondary mt-6">
              Don’t have an account?{" "}
              <Link to="/signup" className="text-primary hover:text-primary-hover transition-colors duration-150">
                Signup
              </Link>
            </p>
          </form>
        </Card>
      </motion.div>
    </AuthLayout>
  );
};

export default Login;
