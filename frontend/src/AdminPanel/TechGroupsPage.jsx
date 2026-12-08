import { useApp } from "../state/AppContext.jsx";
import Button from "../components/Button/Button.jsx";
import AdminPageHeader from "./AdminPageHeader.jsx";
import { Pencil, Plus, Trash } from "./icons.jsx";
import { plural } from "./plural.js";

// Technology groups. Only the back caret works; edit, remove and add are not wired yet.
export default function TechGroupsPage({ onBack }) {
  const { techGroups } = useApp();
  return (
    <>
      <AdminPageHeader
        crumbs={["Admin", "Technology groups"]}
        title="Technology groups"
        subtitle={`${plural(techGroups.length, "group", "groups")} in the dropdown`}
        onBack={onBack}
      />
      <div className="admin-panel_body">
        <p className="admin-panel_intro">
          Technology groups are independent of site and device.
        </p>
        {techGroups.map((g) => (
          <div key={g} className="admin-device">
            <div className="admin-device_text">
              <span className="admin-device_name">{g}</span>
            </div>
            <button
              type="button"
              className="admin-icon-btn"
              aria-label={`Edit ${g}`}
            >
              <Pencil />
            </button>
            <button
              type="button"
              className="admin-icon-btn"
              aria-label={`Remove ${g}`}
            >
              <Trash />
            </button>
          </div>
        ))}

        <div className="admin-add">
          <label className="admin-add_label" htmlFor="admin-group-add">
            New technology group <span className="req">*</span>
          </label>
          <div className="admin-add_row">
            <input
              id="admin-group-add"
              className="fc"
              type="text"
              autoComplete="off"
              placeholder="e.g. Wireless"
            />
            <Button variant="primary">
              <Plus size={16} /> Add group
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
