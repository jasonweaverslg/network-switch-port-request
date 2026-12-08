import { useState } from "react";
import { useApp } from "../state/AppContext.jsx";
import Button from "../components/Button/Button.jsx";
import AdminPageHeader from "./AdminPageHeader.jsx";
import { Plus } from "./icons.jsx";

// Switch ports. Selecting a port only changes what this page shows; rename,
// remove and add are not wired yet.
export default function SwitchPortsPage({ onBack }) {
  const { ports } = useApp();
  const [selected, setSelected] = useState(null);
  return (
    <>
      <AdminPageHeader
        crumbs={["Admin", "Switch ports"]}
        title="Switch ports"
        subtitle={`${ports.length} ports in the port dropdown`}
        onBack={onBack}
      />
      <div className="admin-panel_body">
        <p className="admin-panel_intro">
          Ports are independent of site and device. Select a port to rename or
          remove it.
        </p>
        <div className="admin-port-grid">
          {ports.map((p) => {
            const sel = selected === p;
            return (
              <button
                key={p}
                type="button"
                className={"admin-port" + (sel ? " admin-port-selected" : "")}
                aria-pressed={sel}
                aria-label={`Port ${p}`}
                onClick={() => setSelected(p)}
              >
                {p}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className="admin-add">
            <h3 className="admin-add_title">Port {selected}</h3>
            <label className="admin-add_label" htmlFor="admin-port-rename">
              Rename to
            </label>
            <div className="admin-add_row">
              <input
                key={selected}
                id="admin-port-rename"
                className="fc"
                type="text"
                autoComplete="off"
                defaultValue={selected}
              />
              <Button variant="primary">Rename</Button>
              <button type="button" className="btn admin-danger_btn">
                Remove
              </button>
            </div>
          </div>
        )}

        <div className="admin-add">
          <h3 className="admin-add_title">Add ports</h3>
          <label className="admin-add_label" htmlFor="admin-port-add">
            Port number, label or range <span className="req">*</span>
          </label>
          <div className="admin-add_row">
            <input
              id="admin-port-add"
              className="fc"
              type="text"
              autoComplete="off"
              placeholder="49 or 49-52"
            />
            <Button variant="primary">
              <Plus size={16} /> Add
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
