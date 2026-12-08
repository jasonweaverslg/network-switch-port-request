import { useEffect, useMemo, useRef, useState } from "react";
import Button from "../components/Button/Button.jsx";
import { AdminProvider, useAdmin } from "./AdminContext.jsx";
import { applyOps, describeOp } from "./applyOps.js";
import AdminOption from "./AdminOption.jsx";
import SitesPage from "./SitesPage.jsx";
import SitePage from "./SitePage.jsx";
import SwitchPortsPage from "./SwitchPortsPage.jsx";
import TechGroupsPage from "./TechGroupsPage.jsx";
import { Close } from "./icons.jsx";
import { plural } from "./plural.js";
import "./AdminPanel.css";

const HOME = { page: "home" };

function HomeView({ onOpen }) {
  const { sites, ports, techGroups } = useAdmin();
  const options = [
    {
      title: "Sites & network devices",
      description: "Add, rename or remove sites and the devices at each site",
      count: plural(sites.length, "site", "sites"),
      onClick: () => onOpen("sites"),
    },
    {
      title: "Switch ports",
      description: "Add, rename or remove port numbers",
      count: plural(ports.length, "port", "ports"),
      onClick: () => onOpen("ports"),
    },
    {
      title: "Technology groups",
      description: "Add, rename or remove technology groups",
      count: plural(techGroups.length, "group", "groups"),
      onClick: () => onOpen("techGroups"),
    },
  ];
  return (
    <>
      <div className="admin-panel_header">
        <div className="admin-panel_heading">
          <span className="admin-panel_eyebrow">Admin</span>
          <h2 className="admin-panel_title">Admin panel</h2>
          <p className="admin-panel_subtitle">
            Manage the options in the request form dropdowns.
          </p>
        </div>
      </div>
      <div className="admin-panel_body">
        <p className="admin-panel_intro">
          Choose what to manage. Changes are held until you confirm them.
        </p>
        {options.map((o) => (
          <AdminOption key={o.title} {...o} />
        ))}
      </div>
    </>
  );
}

// Footer: pending-change summary with Discard / Confirm.
function PendingFooter() {
  const { ops, confirmed, discard, confirm, confirming, confirmError } = useAdmin();
  const lines = useMemo(() => {
    const out = [];
    let before = confirmed;
    for (const op of ops) {
      out.push(describeOp(op, before));
      before = applyOps(before, [op]);
    }
    return out;
  }, [ops, confirmed]);
  const n = ops.length;
  return (
    <div className="admin-panel_footer">
      <div className="admin-panel_summary">
        <div className="admin-panel_status">
          {n === 0 ? "No pending changes" : `${plural(n, "pending change", "pending changes")}`}
        </div>
        {n > 0 && (
          <details className="admin-pending">
            <summary>Review changes</summary>
            <ol className="admin-pending_list">
              {lines.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ol>
          </details>
        )}
        {confirmError && (
          <div className="admin-add_error" role="alert">
            {confirmError}
          </div>
        )}
        <div className="admin-panel_hint">
          Nothing changes on the request form until you confirm.
        </div>
      </div>
      <div className="admin-panel_actions">
        <Button variant="secondary" disabled={n === 0 || confirming} onClick={discard}>
          Discard
        </Button>
        <Button variant="primary" disabled={n === 0 || confirming} onClick={confirm}>
          {confirming ? "Saving…" : "Confirm changes"}
        </Button>
      </div>
    </div>
  );
}

// Fixed "Admin Panel" ribbon + right-hand slide-in drawer.
// The ribbon toggles the drawer and rides the drawer's left edge while it is open.
// Pages (home > sites > site) are switched with local state. Edits are queued as
// pending changes (AdminContext) until the footer's Confirm is used.
export default function AdminPanel() {
  return (
    <AdminProvider>
      <AdminPanelShell />
    </AdminProvider>
  );
}

function AdminPanelShell() {
  const { sites } = useAdmin();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(HOME);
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

  // Reopen on the home page once the close animation has finished.
  useEffect(() => {
    if (open) return;
    const t = setTimeout(() => setView(HOME), 300);
    return () => clearTimeout(t);
  }, [open]);

  const site =
    view.page === "site" ? sites.find((s) => s.id === view.siteId) : null;

  let page;
  if (view.page === "sites") {
    page = (
      <SitesPage
        onBack={() => setView(HOME)}
        onOpenSite={(siteId) => setView({ page: "site", siteId })}
      />
    );
  } else if (view.page === "ports") {
    page = <SwitchPortsPage onBack={() => setView(HOME)} />;
  } else if (view.page === "techGroups") {
    page = <TechGroupsPage onBack={() => setView(HOME)} />;
  } else if (site) {
    page = <SitePage site={site} onBack={() => setView({ page: "sites" })} />;
  } else {
    page = <HomeView onOpen={(p) => setView({ page: p })} />;
  }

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
        <button
          ref={closeRef}
          type="button"
          className="admin-panel_close"
          aria-label="Close admin panel"
          onClick={() => setOpen(false)}
        >
          <Close />
        </button>

        {page}

        <PendingFooter />
      </aside>
    </>
  );
}
