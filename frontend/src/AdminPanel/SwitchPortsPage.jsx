import { useState } from "react";
import { useAdmin } from "./AdminContext.jsx";
import Button from "../components/Button/Button.jsx";
import AdminPageHeader from "./AdminPageHeader.jsx";
import { Plus } from "./icons.jsx";
import { useAddForm } from "./useAddForm.js";

// Rename / remove card for the selected port. Keyed by port so its form resets.
function PortCard({ port, onRenamed, onRemoved }) {
  const { queue } = useAdmin();
  const rename = useAddForm(
    (to) => ({ op: "renamePort", from: port, to }),
    "Enter a port name.",
    { initial: port, keep: true, onDone: onRenamed },
  );
  const remove = () => {
    try {
      queue({ op: "removePort", port });
      onRemoved();
    } catch (err) {
      rename.setError(err.message);
    }
  };
  return (
    <form className="admin-add" onSubmit={rename.onSubmit} noValidate>
      <h3 className="admin-add_title">Port {port}</h3>
      <label className="admin-add_label" htmlFor="admin-port-rename">
        Rename to
      </label>
      <div className="admin-add_row">
        <input
          id="admin-port-rename"
          className="fc"
          type="text"
          autoComplete="off"
          value={rename.value}
          onChange={rename.onChange}
          aria-invalid={rename.error ? true : undefined}
        />
        <Button variant="primary" type="submit">
          Rename
        </Button>
        <button type="button" className="btn admin-danger_btn" onClick={remove}>
          Remove
        </button>
      </div>
      {rename.error && (
        <p className="admin-add_error" role="alert">
          {rename.error}
        </p>
      )}
    </form>
  );
}

// Switch ports: select a port to rename or remove it, or add new ones.
// Edits are queued as pending changes.
export default function SwitchPortsPage({ onBack }) {
  const { ports } = useAdmin();
  const [selected, setSelected] = useState(null);
  const add = useAddForm(
    (input) => ({ op: "addPorts", input }),
    "Enter a port number, label or range.",
  );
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

        {selected !== null && ports.includes(selected) && (
          <PortCard
            key={selected}
            port={selected}
            onRenamed={setSelected}
            onRemoved={() => setSelected(null)}
          />
        )}

        <form className="admin-add" onSubmit={add.onSubmit} noValidate>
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
              value={add.value}
              onChange={add.onChange}
              aria-invalid={add.error ? true : undefined}
            />
            <Button variant="primary" type="submit">
              <Plus size={16} /> Add
            </Button>
          </div>
          {add.error && (
            <p className="admin-add_error" role="alert">
              {add.error}
            </p>
          )}
        </form>
      </div>
    </>
  );
}
