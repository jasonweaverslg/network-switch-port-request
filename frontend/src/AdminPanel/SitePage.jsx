import { useEffect, useMemo, useState } from "react";
import { useAdmin } from "./AdminContext.jsx";
import { getSiteDevices } from "../api/client.js";
import Button from "../components/Button/Button.jsx";
import AdminPageHeader from "./AdminPageHeader.jsx";
import { ChevronDown, Pencil, Plus, Trash } from "./icons.jsx";
import { plural } from "./plural.js";
import { useAddForm } from "./useAddForm.js";
import { newId } from "./applyOps.js";

// One device row: name + floor with edit/remove, or inline name/floor inputs.
function DeviceRow({ site, device }) {
  const { queue } = useAdmin();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(device.name);
  const [floor, setFloor] = useState(device.floor);
  const [error, setError] = useState("");

  const cancel = () => {
    setName(device.name);
    setFloor(device.floor);
    setError("");
    setEditing(false);
  };
  const save = (e) => {
    e.preventDefault();
    try {
      queue({
        op: "updateDevice",
        siteId: site.id,
        deviceId: device.id,
        name,
        floor,
      });
      setError("");
      setEditing(false);
    } catch (err) {
      setError(err.message);
    }
  };
  const remove = () => {
    try {
      queue({ op: "removeDevice", siteId: site.id, deviceId: device.id });
    } catch (err) {
      setError(err.message);
    }
  };
  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation(); // don't close the whole panel
      cancel();
    }
  };

  if (editing) {
    return (
      <form className="admin-device" onSubmit={save} onKeyDown={onKeyDown} noValidate>
        <div className="admin-edit-row">
          <input
            className="fc"
            type="text"
            autoComplete="off"
            autoFocus
            aria-label="Device name"
            value={name}
            onChange={(e) => (setName(e.target.value), setError(""))}
          />
          <input
            className="fc"
            type="text"
            autoComplete="off"
            aria-label="Floor"
            style={{ maxWidth: 90 }}
            value={floor}
            onChange={(e) => (setFloor(e.target.value), setError(""))}
          />
          <Button variant="primary" type="submit">
            Save
          </Button>
          <Button variant="secondary" type="button" onClick={cancel}>
            Cancel
          </Button>
          {error && (
            <p className="admin-add_error admin-edit-error" role="alert">
              {error}
            </p>
          )}
        </div>
      </form>
    );
  }

  return (
    <>
      <div className="admin-device">
        <div className="admin-device_text">
          <span className="admin-device_name">{device.name}</span>
          <span className="admin-device_floor">Floor {device.floor}</span>
        </div>
        <button
          type="button"
          className="admin-icon-btn"
          aria-label={`Edit ${device.name}`}
          onClick={() => setEditing(true)}
        >
          <Pencil />
        </button>
        <button
          type="button"
          className="admin-icon-btn"
          aria-label={`Remove ${device.name}`}
          onClick={remove}
        >
          <Trash />
        </button>
      </div>
      {error && (
        <p className="admin-add_error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

// Site detail: rename/remove the site, manage its devices, add devices
// (optionally prefilled from this site's existing devices). Edits are queued.
export default function SitePage({ site, onBack }) {
  const { confirmed, queue } = useAdmin();
  const count = plural(site.devices.length, "device", "devices");

  // Rename site
  const [renaming, setRenaming] = useState(false);
  const rename = useAddForm(
    (name) => ({ op: "renameSite", siteId: site.id, name }),
    "Enter a site name.",
    { initial: site.name, keep: true, onDone: () => setRenaming(false) },
  );
  const cancelRename = () => {
    rename.setValue(site.name);
    rename.setError("");
    setRenaming(false);
  };

  // Add device
  const [devName, setDevName] = useState("");
  const [devFloor, setDevFloor] = useState("");
  const [devError, setDevError] = useState("");

  // Distinct "name · floor" combos already at this site, from the API.
  // Reloaded when the confirmed config changes (e.g. after confirming edits).
  const [siteDevices, setSiteDevices] = useState([]);
  useEffect(() => {
    let ignore = false;
    getSiteDevices(site.id)
      .then((list) => !ignore && setSiteDevices(list))
      .catch(() => !ignore && setSiteDevices([]));
    return () => {
      ignore = true;
    };
  }, [site.id, confirmed.sites]);
  const prefills = useMemo(() => {
    const seen = new Set();
    const out = [];
    for (const d of siteDevices) {
      const key = `${d.name.toLowerCase()}|${d.floor.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ key, name: d.name, floor: d.floor });
    }
    return out;
  }, [siteDevices]);

  const onPrefill = (e) => {
    const p = prefills.find((x) => x.key === e.target.value);
    if (p) {
      setDevName(p.name);
      setDevFloor(p.floor);
      setDevError("");
    }
  };
  const addDevice = (e) => {
    e.preventDefault();
    try {
      queue({
        op: "addDevice",
        siteId: site.id,
        id: newId("dev"),
        name: devName,
        floor: devFloor,
      });
      setDevName("");
      setDevFloor("");
      setDevError("");
    } catch (err) {
      setDevError(err.message);
    }
  };

  const removeSite = () => {
    queue({ op: "removeSite", siteId: site.id });
    onBack();
  };

  return (
    <>
      <AdminPageHeader
        crumbs={["Admin", "Sites", site.name]}
        title={site.name}
        subtitle={`${count} at this site`}
        onBack={onBack}
        action={
          <Button variant="secondary" onClick={() => setRenaming((r) => !r)}>
            <Pencil size={16} /> Rename site
          </Button>
        }
      />
      <div className="admin-panel_body">
        {renaming && (
          <form
            className="admin-add"
            onSubmit={rename.onSubmit}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.stopPropagation();
                cancelRename();
              }
            }}
            noValidate
          >
            <label className="admin-add_label" htmlFor="admin-site-rename">
              Rename site <span className="req">*</span>
            </label>
            <div className="admin-add_row">
              <input
                id="admin-site-rename"
                className="fc"
                type="text"
                autoComplete="off"
                autoFocus
                value={rename.value}
                onChange={rename.onChange}
                aria-invalid={rename.error ? true : undefined}
              />
              <Button variant="primary" type="submit">
                Save
              </Button>
              <Button variant="secondary" type="button" onClick={cancelRename}>
                Cancel
              </Button>
            </div>
            {rename.error && (
              <p className="admin-add_error" role="alert">
                {rename.error}
              </p>
            )}
          </form>
        )}

        <div className="admin-section-head">
          <h3 className="admin-section-title">Network devices at this site</h3>
          <span className="admin-pill">{count}</span>
        </div>

        {site.devices.map((d) => (
          <DeviceRow key={d.id} site={site} device={d} />
        ))}

        <form className="admin-add" onSubmit={addDevice} noValidate>
          <h3 className="admin-add_title">Add a device + floor</h3>
          <label className="admin-add_label" htmlFor="admin-prefill">
            Choose an existing device and floor (optional)
          </label>
          <div className="admin-prefill">
            <select
              id="admin-prefill"
              className="fc"
              value=""
              onChange={onPrefill}
            >
              <option value="">Select to prefill…</option>
              {prefills.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.name} · Floor {p.floor}
                </option>
              ))}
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
                value={devName}
                onChange={(e) => (setDevName(e.target.value), setDevError(""))}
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
                value={devFloor}
                onChange={(e) => (setDevFloor(e.target.value), setDevError(""))}
              />
            </div>
          </div>
          {devError && (
            <p className="admin-add_error" role="alert">
              {devError}
            </p>
          )}
          <div>
            <Button variant="primary" type="submit">
              <Plus size={16} /> Add to {site.name}
            </Button>
          </div>
        </form>

        <div className="admin-danger">
          <div>
            <div className="admin-danger_title">Remove this site</div>
            <div className="admin-danger_text">
              Also removes its {count} from the request form.
            </div>
          </div>
          <button type="button" className="btn admin-danger_btn" onClick={removeSite}>
            <Trash size={16} /> Remove site
          </button>
        </div>
      </div>
    </>
  );
}
