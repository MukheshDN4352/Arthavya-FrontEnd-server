import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LuClock } from "react-icons/lu";
import Button from "../ui/Button";

const POPUP_WIDTH = 300;
const POPUP_HEIGHT = 428;

// Hour marks are two concentric rings sharing the same 12 angular positions
// (0/12 at top, going clockwise) so the whole 0-23 range is selectable
// without an AM/PM toggle — outer ring = 00-11, inner ring = 12-23.
const OUTER_HOUR_MARKS = Array.from({ length: 12 }, (_, i) => i); // 0..11
const INNER_HOUR_MARKS = Array.from({ length: 12 }, (_, i) => i + 12); // 12..23
const MINUTE_MARKS = Array.from({ length: 12 }, (_, i) => i * 5); // 0,5,...,55 (quick-pick marks)

const FACE_OUTER_RADIUS = 98;
const FACE_INNER_RADIUS = 56;
// Which ring (00-11 outer vs 12-23 inner) a touch/drag point resolves to,
// by distance from center alone — same trick a physical 24h alarm clock
// (and Android's Material time picker) uses so the whole face is draggable,
// not just the two rings of number buttons.
const HOUR_RING_THRESHOLD = (FACE_OUTER_RADIUS + FACE_INNER_RADIUS) / 2;

const polarPosition = (index, radius) => {
  const angleRad = ((index * 30 - 90) * Math.PI) / 180;
  return {
    left: `calc(50% + ${radius * Math.cos(angleRad)}px)`,
    top: `calc(50% + ${radius * Math.sin(angleRad)}px)`,
  };
};

// A self-contained glass "24-hour analog clock" popup — replaces the native
// <input type="time">, whose browser-default dropdown doesn't match the
// app's dark glass theme and renders inconsistently across browsers.
// `value`/`onChange` use "HH:mm" (24-hour), same contract the native input had.
const TimePicker = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState("hour"); // "hour" | "minute"
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const wrapperRef = useRef(null);
  const popupRef = useRef(null);
  const faceRef = useRef(null);

  const [hh, mm] = (value || "00:00").split(":").map(Number);
  const hour = hh || 0;
  const minute = mm || 0;

  const openPicker = () => {
    if (!wrapperRef.current) return;

    // Popup is `position: fixed`, so it's already positioned relative to the
    // viewport — getBoundingClientRect() values are exactly what's needed,
    // no scroll offset should be added (that was the bug sending it flying
    // off to a corner on scrolled pages).
    const rect = wrapperRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < 440;

    setPosition({
      top: openUpward ? rect.top - POPUP_HEIGHT : rect.bottom + 8,
      // Clamped so the 300px-wide popup never overflows past the right
      // edge on narrow/mobile viewports — same fix DatePickerField uses.
      left: Math.min(rect.left, window.innerWidth - POPUP_WIDTH - 16),
    });

    setMode("hour");
    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (e) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(e.target) &&
        !wrapperRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Sets the hour without touching mode — used while a drag is still in
  // progress (see handleFacePointerMove) so the dial doesn't jump to minute
  // mode mid-gesture. commitHour (below) is the "selection finished" variant
  // that also advances to minute mode, used by the number buttons' onClick
  // and by endDrag once the pointer lifts.
  const setHour = (h24) => {
    onChange(`${String(h24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
  };

  const commitHour = (h24) => {
    setHour(h24);
    setMode("minute");
  };

  const commitMinute = (m) => {
    const clamped = ((m % 60) + 60) % 60;
    onChange(`${String(hour).padStart(2, "0")}:${String(clamped).padStart(2, "0")}`);
  };

  // Converts a pointer position anywhere on the dial into an exact minute
  // (0-59) — lets users pick any value (e.g. :32), not just the 5-minute
  // quick-pick marks, by clicking or dragging around the face.
  const minuteFromPointer = (e) => {
    if (!faceRef.current) return null;
    const rect = faceRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const angleDeg = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
    return Math.round(angleDeg / 6) % 60;
  };

  // Same idea as minuteFromPointer, but the hour ring has two rings sharing
  // the face (00-11 outer, 12-23 inner) — distance from center resolves
  // which one a touch/drag point lands on, so any point on the dial (not
  // just the small number buttons) is a valid hour target.
  const hourFromPointer = (e) => {
    if (!faceRef.current) return null;
    const rect = faceRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const angleDeg = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
    const base = Math.round(angleDeg / 30) % 12;
    const distance = Math.hypot(dx, dy);
    return distance >= HOUR_RING_THRESHOLD ? base : base + 12;
  };

  // Attached to the whole face (not just the number buttons) so tapping or
  // dragging anywhere on the dial works, the way a physical clock does —
  // pointerdown targeting a button still bubbles up here, and capturing on
  // the face (not the button) keeps the drag tracking even once the pointer
  // moves off whatever element it started on.
  const handleFacePointerDown = (e) => {
    const picked = mode === "minute" ? minuteFromPointer(e) : hourFromPointer(e);
    if (picked === null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    if (mode === "minute") commitMinute(picked);
    else setHour(picked);
  };

  const handleFacePointerMove = (e) => {
    if (!isDragging) return;
    const picked = mode === "minute" ? minuteFromPointer(e) : hourFromPointer(e);
    if (picked === null) return;
    if (mode === "minute") commitMinute(picked);
    else setHour(picked);
  };

  const endDrag = (e) => {
    if (!isDragging) return;
    setIsDragging(false);
    // Mirrors the number buttons' own click behavior — finishing an hour
    // pick (by tap or by drag-release) advances to minute mode; a minute
    // drag just ends where it is.
    if (mode === "hour") setMode("minute");
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // pointer capture may already be released — safe to ignore
    }
  };

  const handAngle = mode === "minute" ? minute * 6 : (hour % 12) * 30;
  const handRadius =
    mode === "minute" ? FACE_OUTER_RADIUS : hour < 12 ? FACE_OUTER_RADIUS : FACE_INNER_RADIUS;

  return (
    <div ref={wrapperRef} className="relative mt-2">
      <button
        type="button"
        onClick={openPicker}
        className="w-full px-4 py-3 pr-10 rounded-md
          bg-surface-sunken border border-border-hairline
          text-text-primary text-left transition-colors duration-150
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:border-transparent"
      >
        {String(hour).padStart(2, "0")}:{String(minute).padStart(2, "0")}
      </button>

      <LuClock
        size={18}
        onClick={openPicker}
        className="absolute right-3 top-1/2 -translate-y-1/2
          text-text-tertiary cursor-pointer hover:text-text-primary"
      />

      {isOpen &&
        createPortal(
          <>
            {/* Rendered into document.body — a Modal's animated wrapper applies
                a CSS transform, which would otherwise turn this position:fixed
                popup (and its full-screen backdrop) into a child of that
                (clipped, mispositioned) box instead of the viewport. */}
            <div
              className="fixed inset-0 z-[9998] backdrop-blur-sm bg-black/20"
              onClick={() => setIsOpen(false)}
            />
            <div
              ref={popupRef}
              style={{ position: "fixed", top: position.top, left: position.left }}
              className="z-[9999] w-[300px] rounded-lg
                bg-glass-surface-strong backdrop-blur-glass-lg
                border border-glass-border
                shadow-4
                p-5"
            >
          {/* Digital readout (24-hour) */}
          <div className="flex items-center justify-center gap-2 mb-5">
            <button
              type="button"
              onClick={() => setMode("hour")}
              className={`text-3xl font-semibold px-3 py-1 rounded-md transition-colors duration-150 ${
                mode === "hour" ? "text-primary bg-primary-subtle" : "text-text-primary"
              }`}
            >
              {String(hour).padStart(2, "0")}
            </button>
            <span className="text-3xl font-semibold text-text-tertiary">:</span>
            <button
              type="button"
              onClick={() => setMode("minute")}
              className={`text-3xl font-semibold px-3 py-1 rounded-md transition-colors duration-150 ${
                mode === "minute" ? "text-primary bg-primary-subtle" : "text-text-primary"
              }`}
            >
              {String(minute).padStart(2, "0")}
            </button>
            <span className="text-xs text-text-tertiary ml-1">24h</span>
          </div>

          {/* Clock face */}
          <div
            ref={faceRef}
            onPointerDown={handleFacePointerDown}
            onPointerMove={handleFacePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className={`relative w-60 h-60 mx-auto rounded-full bg-surface-sunken border border-border-hairline touch-none ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {/* Hand */}
            <div
              style={{
                height: handRadius - 14,
                transformOrigin: "50% 100%",
                transform: `translate(-50%, -100%) rotate(${handAngle}deg)`,
              }}
              className="absolute left-1/2 top-1/2 w-0.5 bg-primary/70 rounded-full pointer-events-none"
            />
            {/* Center dot */}
            <div className="absolute left-1/2 top-1/2 w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary z-10 pointer-events-none" />

            {mode === "hour" &&
              OUTER_HOUR_MARKS.map((h) => {
                const pos = polarPosition(h % 12, FACE_OUTER_RADIUS);
                const isActive = h === hour;
                return (
                  <button
                    type="button"
                    key={h}
                    onClick={() => commitHour(h)}
                    style={{ left: pos.left, top: pos.top }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2
                      w-8 h-8 rounded-full flex items-center justify-center
                      text-xs font-medium transition-colors duration-150
                      ${
                        isActive
                          ? "bg-primary text-text-on-primary"
                          : "text-text-secondary hover:bg-glass-surface-strong"
                      }`}
                  >
                    {String(h).padStart(2, "0")}
                  </button>
                );
              })}

            {mode === "hour" &&
              INNER_HOUR_MARKS.map((h) => {
                const pos = polarPosition(h % 12, FACE_INNER_RADIUS);
                const isActive = h === hour;
                return (
                  <button
                    type="button"
                    key={h}
                    onClick={() => commitHour(h)}
                    style={{ left: pos.left, top: pos.top }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2
                      w-7 h-7 rounded-full flex items-center justify-center
                      text-[11px] font-medium transition-colors duration-150
                      ${
                        isActive
                          ? "bg-primary text-text-on-primary"
                          : "text-text-tertiary hover:bg-glass-surface-strong"
                      }`}
                  >
                    {h}
                  </button>
                );
              })}

            {mode === "minute" &&
              MINUTE_MARKS.map((m) => {
                const pos = polarPosition(m / 5, FACE_OUTER_RADIUS);
                const isActive = m === minute;
                return (
                  <button
                    type="button"
                    key={m}
                    onClick={() => commitMinute(m)}
                    style={{ left: pos.left, top: pos.top }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2
                      w-8 h-8 rounded-full flex items-center justify-center
                      text-xs font-medium transition-colors duration-150
                      ${
                        isActive
                          ? "bg-primary text-text-on-primary"
                          : "text-text-secondary hover:bg-glass-surface-strong"
                      }`}
                  >
                    {String(m).padStart(2, "0")}
                  </button>
                );
              })}
          </div>

          <p className="text-[11px] text-text-tertiary text-center mt-3">
            {mode === "minute" ? "Drag anywhere on the dial to fine-tune the minute" : "Drag anywhere on the dial to set the hour"}
          </p>

          <div className="flex justify-end mt-4">
            <Button type="button" variant="primary" size="sm" onClick={() => setIsOpen(false)}>
              Done
            </Button>
          </div>
        </div>
          </>,
          document.body
        )}
    </div>
  );
};

export default TimePicker;
