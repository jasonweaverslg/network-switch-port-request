import { useEffect, useRef, useState } from "react";

// Fixed "Admin Panel" ribbon + right-hand slide-in drawer. Content comes later.
// The ribbon toggles the drawer and rides the drawer's left edge while it is open.
export default function AdminPanel() {
  const [open, setOpen] = useState(false);
  const ribbonRef = useRef(null);
  const closeRef = useRef(null);
  const wasOpen = useRef(false);

  // Esc closes the panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Move focus into the drawer on open, and back to the ribbon on close.
  useEffect(() => {
    if (open) {
      closeRef.current?.focus();
    } else if (wasOpen.current) {
      ribbonRef.current?.focus();
    }
    wasOpen.current = open;
  }, [open]);

  return (
    <>
      <button
        ref={ribbonRef}
        type="button"
        className={"admin-ribbon" + (open ? " admin-ribbon-open" : "")}
        aria-expanded={open}
        aria-controls="admin-panel"
        onClick={() => setOpen((o) => !o)}
      >
        Admin Panel
      </button>

      <div
        className={"admin-scrim" + (open ? " admin-scrim-open" : "")}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="admin-panel"
        className={"admin-panel" + (open ? " admin-panel-open" : "")}
        role="dialog"
        aria-modal="true"
        aria-label="Admin panel"
      >
        <div className="admin-panel_header">
          <button
            ref={closeRef}
            type="button"
            className="admin-panel_close"
            aria-label="Close admin panel"
            onClick={() => setOpen(false)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </aside>
    </>
  );
}
