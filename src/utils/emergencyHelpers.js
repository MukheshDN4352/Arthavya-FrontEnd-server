import React from "react";
import {
  LuHeartPulse,
  LuAmbulance,
  LuCar,
  LuHouse,
  LuZap,
  LuUsers,
  LuPackage,
} from "react-icons/lu";

// Single source of truth for the 7 Emergency Types (must match
// EMERGENCY_TYPES in backend/src/validators/expense.validator.js) — shared
// by the Emergency Override form and every badge/detail view that displays
// a type, so the label/icon pairing never drifts between them. Deliberately
// independent of the normal Expense Category (an expense can be Category
// "Medical" + Emergency Type "Hospital", or Category "Bills" + Emergency
// Type "Essential Utility Restoration").
export const EMERGENCY_TYPE_OPTIONS = [
  { id: "medical_hospital", label: "Medical / Hospital", icon: LuHeartPulse },
  { id: "emergency_health", label: "Emergency Health", icon: LuAmbulance },
  { id: "vehicle_breakdown", label: "Vehicle Breakdown", icon: LuCar },
  { id: "home_repair", label: "Home Repair", icon: LuHouse },
  { id: "utility_restoration", label: "Essential Utility Restoration", icon: LuZap },
  { id: "family_emergency", label: "Family Emergency", icon: LuUsers },
  { id: "other_emergency", label: "Other Emergency", icon: LuPackage },
];

export const EMERGENCY_TYPE_LABELS = Object.fromEntries(
  EMERGENCY_TYPE_OPTIONS.map((t) => [t.id, t.label])
);

// Same reasoning as budgetHelpers.js's PurposeIcon — a single stable
// component every call site renders, avoiding the "component created
// during render" pitfall.
export const EmergencyTypeIcon = ({ type, ...props }) => {
  const IconComponent = EMERGENCY_TYPE_OPTIONS.find((t) => t.id === type)?.icon || LuPackage;
  return React.createElement(IconComponent, props);
};
