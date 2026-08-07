import React from "react";
import Hero from "./Hero";
import SideMenu from "./SideMenu";
import { useAuthStore } from "../../store/useAuthStore";

const Dashboardlayout = ({ children, activeMenu }) => {
  const { authUser } = useAuthStore();

  return (
    <div className="min-h-screen bg-surface p-2 sm:p-4">

      {/* Rounded Main Container */}
      <div className="rounded-xl overflow-hidden shadow-4 border border-border-hairline">

        <Hero activeMenu={activeMenu} />

        {authUser && (
          <div className="flex">

            {/* Only the desktop sidebar renders here — below lg: Hero's
                hamburger/drawer (which renders its own SideMenu instance)
                is the only sidebar UI, so the two must never both be
                visible at once. */}
            <div className="hidden lg:block">
              <SideMenu activeMenu={activeMenu} />
            </div>

            {/* Content Area */}
            <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
              {children}
            </div>

          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboardlayout;