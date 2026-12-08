import { ChevronRight } from "./icons.jsx";

// A clickable row in the admin panel: a card on the home view (with a
// description) or a compact row in lists (variant="row", no description).
export default function AdminOption({
  title,
  description,
  count,
  variant = "card",
  onClick,
}) {
  return (
    <button
      type="button"
      className={"admin-option" + (variant === "row" ? " admin-option-row" : "")}
      onClick={onClick}
    >
      <span className="admin-option_text">
        <span className="admin-option_title">{title}</span>
        {description && <span className="admin-option_desc">{description}</span>}
      </span>
      <span className="admin-option_count">{count}</span>
      <span className="admin-option_chevron">
        <ChevronRight />
      </span>
    </button>
  );
}
