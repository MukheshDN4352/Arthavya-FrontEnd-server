import { Font } from "@react-pdf/renderer";

// @react-pdf/renderer's built-in "Helvetica"/"Helvetica-Bold" are the PDF
// spec's standard-14 fonts — WinAnsiEncoding only, no ₹ (Indian Rupee Sign,
// U+20B9) glyph. Every currency figure in these reports rendered with a
// missing-glyph artifact (visually: a stray raised mark before the number)
// until every amount in the app is in rupees. Noto Sans has full coverage
// for it (verified via fontkit — see the reportTheme.js history for how),
// self-hosted from public/fonts/ rather than a Google Fonts URL so PDF
// generation never depends on an external host being reachable. Runs once
// at module load, before any <Document> using getTheme() renders — no
// per-document setup needed. Two family names (not one + fontWeight) so
// every existing `fontFamily: theme.fonts.heading` call site keeps working
// unchanged.
//
// "Noto Sans" registers BOTH its regular and italic faces under the one
// family — AttachmentThumbnail's "No Attachment" label sets
// `fontStyle: "italic"` without its own fontFamily, so it inherits
// "Noto Sans" from the page and needs a matching italic face registered or
// react-pdf can't resolve it ("Could not resolve font for Noto Sans,
// fontWeight 400, fontStyle italic"). Nothing in this app renders bold
// italic, so "Noto Sans Bold" stays a single (non-italic) face.
Font.register({
    family: "Noto Sans",
    fonts: [
        { src: "/fonts/NotoSans-Regular.ttf" },
        { src: "/fonts/NotoSans-Italic.ttf", fontStyle: "italic" },
    ],
});
Font.register({ family: "Noto Sans Bold", src: "/fonts/NotoSans-Bold.ttf" });

// Professional, print-optimized report palette — white background,
// restrained color use, generous whitespace, one accent color reused as
// both the brand color and the "Savings" semantic (see below).
//
// This used to be one of two themes behind a `theme.gradient` flag meant
// to switch between an "Executive" (plain) and "Premium" (bordered cards,
// accent strips, muted table headers) look. The flag was never wired to
// anything reachable — every consumer always got the plain branch — so
// the app's PDFs looked flatter than the code already supported. Rather
// than keep dead branching, the nicer treatment is now just how every
// primitive renders, unconditionally.
//
// Colors are literal hex, not the app's live CSS custom properties —
// @react-pdf/renderer runs outside the DOM and has no access to those.
// `accent` is deliberately matched to the app's own --primary (blue-600)
// for brand consistency; `income`/`expense` are semantic per spec (green/
// red); `savings` is blue and `budget` is orange, also per spec — distinct
// from `accent` even though savings and accent share the same blue here.
export const reportTheme = {
  colors: {
    background: "#ffffff",
    backgroundMuted: "#f8fafc",
    backgroundCard: "#f8fafc",
    text: "#0f172a",
    textMuted: "#64748b",
    textLight: "#94a3b8",
    border: "#e2e8f0",
    borderStrong: "#cbd5e1",

    accent: "#2563eb",
    accentLight: "#eff6ff",

    income: "#16a34a",
    incomeLight: "#f0fdf4",
    expense: "#dc2626",
    expenseLight: "#fef2f2",
    savings: "#2563eb",
    savingsLight: "#eff6ff",
    budget: "#ea580c",
    budgetLight: "#fff7ed",

    success: "#16a34a",
    successLight: "#f0fdf4",
    warning: "#d97706",
    warningLight: "#fffbeb",
    danger: "#dc2626",
    dangerLight: "#fef2f2",
  },
  // Fallback rotation for a category-breakdown slice with no color of its
  // own (in practice: an "Uncategorized" bucket) — every real category
  // already carries its own user-chosen color. Muted neutrals, not a
  // saturated rainbow, since that's the only case this is ever reached for.
  chartPalette: ["#94a3b8", "#64748b", "#cbd5e1", "#e2e8f0"],
  fonts: { heading: "Noto Sans Bold", body: "Noto Sans" },
};
