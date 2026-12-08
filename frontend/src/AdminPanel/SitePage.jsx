import Button from "../components/Button/Button.jsx";
import AdminPageHeader from "./AdminPageHeader.jsx";
import { ChevronDown, Pencil, Plus, Trash } from "./icons.jsx";
import { plural } from "./plural.js";

// Site detail. Only the back caret works; every other control is visual only for now.
export default function SitePage({ site, onBack }) {
  const count = plural(site.devices.length, "device", "devices");
  return (
    <>
      <AdminPageHeader
        crumbs={["Admin", "Sites", site.name]}
        title={site.name}
        subtitle={`${count} at this site`}
        onBack={onBack}
        action={
          <Button variant="secondary">
            <Pencil size={16} /> Rename site
          </Button>
        }
      />
      <div className="admin-panel_body">
        <div className="admin-section-head">
          <h3 className="admin-section-title">Network devices at this site</h3>
          <span className="admin-pill">{count}</span>
        </div>

        {site.devices.map((d) => (
          <div key={d.id} className="admin-device">
            <div className="admin-device_text">
              <span className="admin-device_name">{d.name}</span>
              <span className="admin-device_floor">Floor {d.floor}</span>
            </div>
            <button
              type="button"
              className="admin-icon-btn"
              aria-label={`Edit ${d.name}`}
            >
              <Pencil />
            </button>
            <button
              type="button"
              className="admin-icon-btn"
              aria-label={`Remove ${d.name}`}
            >
              <Trash />
            </button>
          </div>
        ))}

        <div className="admin-add">
          <h3 className="admin-add_title">Add a device + floor</h3>
          <label className="admin-add_label" htmlFor="admin-prefill">
            Choose an existing device and floor (optional)
          </label>
          <div className="admin-prefill">
            <select id="admin-prefill" className="fc" defaultValue="">
              <option value="">Select to prefill…</option>
            </select>
            <span className="admin-prefill_chevron">
              <ChevronDown size={18} />
            </span>
          </div>
          <div className="admin-divider">
            <span>Or type your own</span>
          </div>
          <div className="admin-add_fields">
            <div className="admin-add_field">
              <label className="admin-add_label" htmlFor="admin-device-name">
                Device name <span className="req">*</span>
              </label>
              <input
                id="admin-device-name"
                className="fc"
                type="text"
                autoComplete="off"
                placeholder="Any text"
              />
            </div>
            <div className="admin-add_field">
              <label className="admin-add_label" htmlFor="admin-device-floor">
                Floor <span className="req">*</span>
              </label>
              <input
                id="admin-device-floor"
                className="fc"
                type="text"
                autoComplete="off"
                placeholder="Any text"
              />
            </div>
          </div>
          <div>
            <Button variant="primary">
              <Plus size={16} /> Add to {site.name}
            </Button>
          </div>
        </div>

        <div className="admin-danger">
          <div>
            <div className="admin-danger_title">Remove this site</div>
            <div className="admin-danger_text">
              Also removes its {count} from the request form.
            </div>
          </div>
          <button type="button" className="btn admin-danger_btn">
            <Trash size={16} /> Remove site
          </button>
        </div>
      </div>
    </>
  );
}
