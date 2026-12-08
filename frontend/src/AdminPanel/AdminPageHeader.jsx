import { ChevronLeft, ChevronRight } from "./icons.jsx";

// Header for admin sub-pages: breadcrumb, back caret, title/subtitle and an
// optional action on the right. Breadcrumbs are display-only; the caret navigates.
export default function AdminPageHeader({
  crumbs,
  title,
  subtitle,
  onBack,
  action,
}) {
  return (
    <div className="admin-panel_header admin-panel_header-page">
      <nav className="admin-crumbs" aria-label="Breadcrumb">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <span key={i} className="admin-crumbs_item">
              <span className={last ? "admin-crumbs_current" : "admin-crumbs_link"}>
                {c}
              </span>
              {!last && <ChevronRight size={14} />}
            </span>
          );
        })}
      </nav>
      <div className="admin-page-title">
        <button
          type="button"
          className="admin-back"
          aria-label="Back"
          onClick={onBack}
        >
          <ChevronLeft size={18} />
        </button>
        <div className="admin-page-title_text">
          <h2 className="admin-panel_title">{title}</h2>
          <p className="admin-panel_subtitle">{subtitle}</p>
        </div>
        {action}
      </div>
    </div>
  );
}
