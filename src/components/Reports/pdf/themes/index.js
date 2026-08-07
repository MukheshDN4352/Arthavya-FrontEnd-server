import { reportTheme } from "./reportTheme";

// Kept as a function (not a bare export of the object) so every call site
// stays `getTheme()` — a single source of truth for "which theme is
// active" that every document component already goes through, in case a
// second theme is ever genuinely built later.
export const getTheme = () => reportTheme;

export { reportTheme };
