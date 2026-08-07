import { useEffect } from "react";

// Warns on an actual browser-level navigation away (refresh, close tab,
// back/forward) while `isDirty` is true. In-app SPA navigation (e.g.
// clicking a sidebar link) isn't covered here — this app's router setup has
// no navigation-blocking API available, only the browser's native
// beforeunload hook. Explicit close actions (a modal's X/backdrop/Escape)
// are handled separately via confirmDiscardChanges below, called from the
// page that owns the modal.
export const useUnsavedChangesGuard = (isDirty) => {
  useEffect(() => {
    if (!isDirty) return undefined;

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);
};

// A plain native confirm is enough here — this only ever guards a single,
// low-stakes "close without saving" decision, not worth a themed modal
// stacked on top of the modal already open.
export const confirmDiscardChanges = () =>
  window.confirm("You have unsaved changes. Are you sure you want to discard them?");
