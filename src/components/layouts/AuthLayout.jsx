import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useThemeStore } from "../../store/useThemeStore";
import { DURATION } from "../../styles/motion";

const AuthLayout = ({ children }) => {
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative min-h-screen overflow-hidden bg-surface flex flex-col items-center">
      {/* ===== Background Glow ===== */}
      <motion.div
        animate={reduceMotion ? undefined : { opacity: [0.4, 0.6, 0.4] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      />

      {/* ===== Theme toggle ===== */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        className="absolute top-5 right-5 z-20 p-2.5 rounded-md bg-glass-surface backdrop-blur-glass-sm
          border border-glass-border text-text-secondary hover:text-text-primary
          transition-colors duration-150
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        {resolvedTheme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      </button>

      {/* ===== Branding Section ===== */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 pt-16">
        {/* Glass Brand Container */}
        <motion.div
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -20 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: DURATION.shell }}
          className="
            px-12 py-4
            rounded-lg
            backdrop-blur-glass-md
            bg-glass-surface
            border border-glass-border
            shadow-3
          "
        >
          <h1 className="text-3xl md:text-4xl tracking-[6px] font-semibold text-text-primary">
            ARTHAVYA
          </h1>
        </motion.div>

        {/* Description */}
        <motion.p
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reduceMotion ? 0 : 0.3, duration: DURATION.shell }}
          className="mt-5 text-base md:text-lg text-text-secondary max-w-2xl leading-relaxed"
        >
          Smart financial tracking built for clarity and control.
          <br />
          Designed to simplify the way you manage your money.
        </motion.p>
      </div>

      {/* ===== Form Section ===== */}
      <div className="relative z-10 w-full flex-1 flex items-start md:items-center justify-center px-6 mt-12 md:mt-16 pb-16">
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;
