import React from "react";
import Dashboardlayout from "../../components/layouts/DashboardLayout";
import CharAvatar from "../../components/cards/CharAvatar";
import CategoryManager from "../../components/Categories/CategoryManager";
import FinancialSettings from "../../components/Settings/FinancialSettings";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { useAuthStore } from "../../store/useAuthStore";
import { useThemeStore } from "../../store/useThemeStore";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { LuMail, LuCalendar, LuBadgeCheck, LuLogOut, LuSun, LuMoon } from "react-icons/lu";
import moment from "moment";
import { DURATION } from "../../styles/motion";

const DetailRow = ({ icon, iconClassName, label, children }) => (
  <div className="flex items-center justify-between gap-3 p-4 rounded-md bg-surface-sunken border border-border-hairline">
    <div className="flex items-center gap-3 text-text-secondary shrink-0">
      {React.cloneElement(icon, { size: 18, className: iconClassName, "aria-hidden": true })}
      <span className="text-sm">{label}</span>
    </div>
    <div className="min-w-0 shrink text-right">{children}</div>
  </div>
);

const Profile = () => {
  const { authUser, logout } = useAuthStore();
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <Dashboardlayout activeMenu="Profile">
      <div className="my-5 mx-auto space-y-6">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: DURATION.card }}
          >
            <Card padding="lg">
              {/* ================= AVATAR + NAME ================= */}
              <div className="flex flex-col items-center text-center gap-4 mb-8">
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center"
                >
                  <CharAvatar
                    fullName={authUser?.fullName}
                    width="w-24"
                    height="h-24"
                    style="text-3xl text-text-on-primary"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-text-primary">{authUser?.fullName}</h3>
                  <p className="text-sm text-text-secondary">{authUser?.email}</p>
                </div>
              </div>

              {/* ================= DETAILS ================= */}
              <div className="space-y-4">
                <DetailRow icon={<LuMail />} iconClassName="text-primary" label="Email">
                  <span className="text-sm text-text-primary truncate block" title={authUser?.email}>
                    {authUser?.email}
                  </span>
                </DetailRow>

                <DetailRow icon={<LuBadgeCheck />} iconClassName="text-success" label="Email Verified">
                  <Badge tone="success">Verified</Badge>
                </DetailRow>

                <DetailRow icon={<LuCalendar />} iconClassName="text-warning" label="Member Since">
                  <span className="text-sm text-text-primary">
                    {authUser?.createdAt ? moment(authUser.createdAt).format("Do MMMM YYYY") : "-"}
                  </span>
                </DetailRow>

                <DetailRow
                  icon={resolvedTheme === "dark" ? <LuMoon /> : <LuSun />}
                  iconClassName="text-text-secondary"
                  label="Appearance"
                >
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="text-sm text-primary hover:text-primary-hover transition-colors duration-150
                      rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                  >
                    Switch to {resolvedTheme === "dark" ? "Light" : "Dark"}
                  </button>
                </DetailRow>
              </div>

              {/* ================= LOGOUT ================= */}
              <Button variant="danger" fullWidth className="mt-8" icon={<LuLogOut size={18} aria-hidden="true" />} onClick={handleLogout}>
                Logout
              </Button>
            </Card>
          </motion.div>
        </div>

        {/* ================= FINANCIAL SETTINGS ================= */}
        <FinancialSettings />

        {/* ================= CATEGORIES ================= */}
        <CategoryManager />
      </div>
    </Dashboardlayout>
  );
};

export default Profile;
