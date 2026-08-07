// Mirrors backend/src/config/categoryOptions.js — keep both lists in sync.
// The icon *names* are validated server-side; this file additionally maps
// each name to the actual lucide-react component for rendering.

import React from "react";
import {
  UtensilsCrossed, ShoppingCart, Car, Home, Lightbulb, ShoppingBag, Clapperboard,
  HeartPulse, GraduationCap, Plane, Gift, MoreHorizontal,
  Wallet, Briefcase, Building2, TrendingUp, Landmark, Award, KeyRound, Rocket, Undo2,
  Tag, PiggyBank, Camera, Heart, Bitcoin, PawPrint, Music, Book, Dumbbell, Coffee, Fuel,
} from "lucide-react";

export const CATEGORY_ICON_MAP = {
  UtensilsCrossed, ShoppingCart, Car, Home, Lightbulb, ShoppingBag, Clapperboard,
  HeartPulse, GraduationCap, Plane, Gift, MoreHorizontal,
  Wallet, Briefcase, Building2, TrendingUp, Landmark, Award, KeyRound, Rocket, Undo2,
  Tag, PiggyBank, Camera, Heart, Bitcoin, PawPrint, Music, Book, Dumbbell, Coffee, Fuel,
};

export const CATEGORY_ICONS = Object.keys(CATEGORY_ICON_MAP);

// Returns the lucide-react component for a stored icon name, falling back to
// a generic tag icon for anything unrecognized (e.g. legacy/unknown data).
export const getCategoryIcon = (name) => CATEGORY_ICON_MAP[name] || Tag;

// A single stable component every call site renders — avoids the
// "component created during render" pitfall of doing
// `const Icon = getCategoryIcon(x); <Icon />` inline in each caller (which
// works fine here since the lookup is stable, but the pattern itself is
// fragile and React's linter flags it). Uses createElement instead of JSX
// so this file can stay a plain .js module.
export const CategoryIcon = ({ name, ...props }) => {
  const IconComponent = CATEGORY_ICON_MAP[name] || Tag;
  return React.createElement(IconComponent, props);
};

export const CATEGORY_COLORS = [
  { name: "Red", hex: "#ef4444" },
  { name: "Orange", hex: "#f97316" },
  { name: "Amber", hex: "#f59e0b" },
  { name: "Yellow", hex: "#eab308" },
  { name: "Lime", hex: "#84cc16" },
  { name: "Green", hex: "#22c55e" },
  { name: "Emerald", hex: "#10b981" },
  { name: "Teal", hex: "#14b8a6" },
  { name: "Cyan", hex: "#06b6d4" },
  { name: "Blue", hex: "#3b82f6" },
  { name: "Indigo", hex: "#6366f1" },
  { name: "Violet", hex: "#8b5cf6" },
  { name: "Purple", hex: "#a855f7" },
  { name: "Pink", hex: "#ec4899" },
  { name: "Rose", hex: "#f43f5e" },
  { name: "Slate", hex: "#64748b" },
];

export const DEFAULT_CATEGORY_COLOR = "#64748b";
export const DEFAULT_CATEGORY_ICON = "Tag";
