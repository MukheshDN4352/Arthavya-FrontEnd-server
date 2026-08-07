import React from "react";
import { SIDE_MENU_DATA } from "../../utils/data";
import { useNavigate } from "react-router-dom";
import CharAvatar from "../cards/CharAvatar";
import { useAuthStore } from "../../store/useAuthStore";
import { useThemeStore } from "../../store/useThemeStore";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { DURATION } from "../../styles/motion";

const SideMenu = ({ activeMenu }) => {
  const navigate = useNavigate();
  const { authUser, logout } = useAuthStore();
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  // ================= NAVIGATION =================
  const handleClick = (route) => {
    if (route === "logout") {
      handleLogout();
      return;
    }
    navigate(route);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav
      aria-label="Main"
      className="
        w-72
        mt-4 ml-4
        rounded-lg
        bg-nav-surface
        border border-nav-border
        shadow-3
        p-6
        flex flex-col
      "
    >
      {/* ================= USER INFO ================= */}
      <div className="flex flex-col items-center justify-center gap-4 mb-10">
        <button
          type="button"
          onClick={() => navigate("/profile")}
          aria-label="Open profile"
          className="
            w-24 h-24
            rounded-full
            flex items-center justify-center
            hover:scale-105
            transition-transform duration-200
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-nav-surface
          "
        >
          <CharAvatar
            fullName={authUser?.fullName}
            width="w-24"
            height="h-24"
            style="text-2xl text-nav-text-primary"
          />
        </button>

        <h5 className="text-nav-text-primary font-medium text-sm tracking-wide">
          {authUser?.fullName || ""}
        </h5>
      </div>

      {/* ================= MENU ITEMS ================= */}
      <div className="flex flex-col gap-1.5">
        {SIDE_MENU_DATA.map((item, index) => {
          const isActive = activeMenu === item.label;

          return (
            <motion.button
              key={`menu_${index}`}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: DURATION.hover }}
              onClick={() => handleClick(item.path)}
              aria-current={isActive ? "page" : undefined}
              className={`
                relative
                flex items-center gap-4
                px-5 py-3
                rounded-md
                text-sm font-medium
                transition-colors duration-150
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring
                ${
                  isActive
                    ? "bg-primary-subtle border border-primary-subtle-border text-primary"
                    : "text-nav-text-secondary hover:bg-nav-surface-hover hover:text-nav-text-primary border border-transparent"
                }
              `}
            >
              <item.icon className="text-lg" aria-hidden="true" />
              {item.label}

              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full" />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* ================= APPEARANCE ================= */}
      <div className="mt-auto pt-6 border-t border-nav-border">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          className="
            w-full flex items-center gap-4 px-5 py-3
            rounded-md text-sm font-medium
            text-nav-text-secondary hover:bg-nav-surface-hover hover:text-nav-text-primary
            transition-colors duration-150
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring
          "
        >
          {resolvedTheme === "dark" ? (
            <Sun className="text-lg" size={18} aria-hidden="true" />
          ) : (
            <Moon className="text-lg" size={18} aria-hidden="true" />
          )}
          {resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
        </button>
      </div>
    </nav>
  );
};

export default SideMenu;
