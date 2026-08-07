// Some of @react-pdf/renderer's dependencies (fontkit's binary font
// parsing, in particular) assume Node's global `Buffer` exists — true when
// bundled for Node, not true in a browser. Vite doesn't polyfill Node
// globals by default (unlike older Webpack/CRA setups), so without this,
// generating/previewing a PDF with a custom registered font (see
// components/Reports/pdf/themes/reportTheme.js) throws
// "Buffer is not defined" wherever that parsing runs.
//
// This must be its own module, imported FIRST in main.jsx (before react,
// App.jsx, everything) — sibling imports evaluate in the order they're
// listed, each one's entire body running before the next one starts, so
// this guarantees window.Buffer exists before any other module in the
// app's dependency graph evaluates, regardless of what ends up importing
// the PDF code eagerly vs. lazily.
import { Buffer } from "buffer";

if (!window.Buffer) window.Buffer = Buffer;
