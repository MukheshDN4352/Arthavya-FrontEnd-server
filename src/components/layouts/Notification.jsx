import toast from "react-hot-toast";
import { CheckCircle2, XCircle, AlertTriangle, Info } from "lucide-react";
import { DURATION } from "../../styles/motion";

// "success" | "error" | "warning" | "info" — previously only branched
// success vs. a red fallback for everything else, so an error and a
// (nonexistent) warning toast were indistinguishable.
const TONE = {
  success: { Icon: CheckCircle2, className: "text-success" },
  error: { Icon: XCircle, className: "text-danger" },
  warning: { Icon: AlertTriangle, className: "text-warning" },
  info: { Icon: Info, className: "text-primary" },
};

const showGlassToast = (message, type = "success") => {
  const { Icon, className } = TONE[type] || TONE.success;

  toast.custom((t) => (
    <div
      role="status"
      aria-live="polite"
      className={`
        relative
        overflow-hidden
        px-6 py-3
        rounded-lg
        text-text-primary
        backdrop-blur-glass-lg
        bg-glass-surface
        border border-glass-border
        shadow-3
        transition-all ease-out
        ${t.visible
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 -translate-y-2 scale-95"}
      `}
      style={{ transitionDuration: `${DURATION.shell * 1000}ms` }}
    >
      <div className="relative flex items-center gap-3">
        <Icon size={18} className={`shrink-0 ${className}`} aria-hidden="true" />
        <span className="text-sm tracking-wide font-medium">{message}</span>
      </div>
    </div>
  ));
};

export default showGlassToast;
