import React, { useEffect, useState } from "react";
import { HiOutlineMenu, HiOutlineX } from "react-icons/hi";
import SideMenu from "./SideMenu";

const Hero = ({ activeMenu }) => {
  const [openSideMenu, setOpenSideMenu] = useState(false);

  // Escape closes the mobile drawer, matching Modal's behavior — this is
  // functionally a modal (it traps the user's attention on top of the page)
  // even though it's laid out like a sidebar.
  useEffect(() => {
    if (!openSideMenu) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpenSideMenu(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [openSideMenu]);

  return (
    <>
      <div
        className="
        mx-4 mt-4
        rounded-lg
        bg-nav-surface
        border border-glass-border
        shadow-3
        px-4 sm:px-8 py-5
        flex items-center justify-between
        relative
      "
        style={{ paddingTop: "max(1.25rem, env(safe-area-inset-top))" }}
      >
        {/* Left Section */}
        <div className="flex items-center gap-5">
          <button
            type="button"
            className="
              block lg:hidden text-nav-text-secondary hover:text-nav-text-primary
              rounded-md p-1 -m-1 transition-colors duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring
            "
            onClick={() => setOpenSideMenu((open) => !open)}
            aria-label={openSideMenu ? "Close menu" : "Open menu"}
            aria-expanded={openSideMenu}
            aria-controls="mobile-side-menu"
          >
            {openSideMenu ? (
              <HiOutlineX className="text-2xl" />
            ) : (
              <HiOutlineMenu className="text-2xl" />
            )}
          </button>

          <h2 className="text-xl font-semibold text-nav-text-primary tracking-wide">
            ARTHAVYA
          </h2>
        </div>

        {/* Center Quote (hidden on small screens) */}
        <div className="absolute left-1/2 -translate-x-1/2 hidden lg:block">
          <p
            className="
              text-sm
              text-nav-text-secondary
              italic
              tracking-wide
              text-center
              max-w-xl
              opacity-80
            "
          >
            “It’s not about having lots of money. It’s knowing how to manage it.”
          </p>
        </div>

        {/* Right Spacer (keeps symmetry) */}
        <div className="w-[120px] hidden lg:block" />
      </div>

      {openSideMenu && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-(--z-drawer) lg:hidden flex items-center justify-start p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          onClick={() => setOpenSideMenu(false)}
        >
          <div
            id="mobile-side-menu"
            className="rounded-lg overflow-y-auto overflow-x-hidden shadow-4 bg-nav-surface border border-nav-border"
            style={{ maxHeight: "calc(100vh - 32px)", paddingBottom: "env(safe-area-inset-bottom)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <SideMenu activeMenu={activeMenu} />
          </div>
        </div>
      )}
    </>
  );
};

export default Hero;
