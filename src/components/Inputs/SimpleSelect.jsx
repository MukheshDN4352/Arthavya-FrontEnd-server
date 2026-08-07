import React, { useEffect, useRef, useState } from "react";
import { LuChevronDown, LuCheck } from "react-icons/lu";

// A themed replacement for native <select>. Browsers render the native
// <option> popup with OS-native styling (always a plain white list) no
// matter what CSS is applied to the <select> itself, so filters/dropdowns
// that need to match the app's dark glass theme use this instead.
const SimpleSelect = ({ value, onChange, options, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const selected = options.find((o) => o.id === value);

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="w-full px-3 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08]
          text-white text-sm text-left flex items-center justify-between gap-2
          focus:outline-none focus:border-white/[0.2]"
      >
        <span className="truncate">{selected?.label ?? "Select..."}</span>
        <LuChevronDown size={14} className="text-gray-400 flex-shrink-0" />
      </button>

      {isOpen && (
        <div
          className="absolute z-50 mt-2 w-full min-w-[11rem] rounded-xl
            bg-[#12121a]
            border border-white/[0.12] backdrop-blur-xl
            shadow-[0_20px_60px_rgba(0,0,0,0.75)] overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/[0.06] to-transparent pointer-events-none" />
          <div className="relative max-h-60 overflow-y-auto py-1">
            {options.map((opt) => {
              const isSelected = opt.id === value;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onChange(opt.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 text-sm text-left transition ${
                    isSelected
                      ? "bg-blue-500/10 text-blue-300"
                      : "text-slate-200 hover:bg-white/[0.06]"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <LuCheck size={14} className="flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SimpleSelect;
