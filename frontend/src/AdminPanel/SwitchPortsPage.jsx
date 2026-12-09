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
  const { ports, queue } = useAdmin();
  const [selected, setSelected] = useState(null);
  const [dragging, setDragging] = useState(null);
  // Where the dragged port would land: { index, side, toIndex } or null.
  const [drop, setDrop] = useState(null);
  const endDrag = () => {
    setDragging(null);
    setDrop(null);
  };
  // Drop target from the cursor: the left half of a button means "before" it,
  // the right half "after". Slots that would not move the port give null.
  const dropFor = (i, e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const side = e.clientX < r.left + r.width / 2 ? "before" : "after";
    const slot = side === "before" ? i : i + 1;
    const from = ports.indexOf(dragging);
    const toIndex = slot > from ? slot - 1 : slot;
    return toIndex === from ? null : { index: i, side, toIndex };
  };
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
          remove it, or drag ports to change their order in the dropdown.
        </p>
        <div
          className="admin-port-grid"
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setDrop(null);
          }}
        >
          {ports.map((p, i) => {
            const sel = selected === p;
            const cls =
              "admin-port" +
              (sel ? " admin-port-selected" : "") +
              (dragging === p ? " admin-port-dragging" : "");
            return (
              <div className="admin-port-cell" key={p}>
              {drop?.index === i && (
                <span
                  className={`admin-port-marker admin-port-marker-${drop.side}`}
                  aria-hidden="true"
                />
              )}
              <button
                type="button"
                className={cls}
                aria-pressed={sel}
                aria-label={`Port ${p}`}
                onClick={() => setSelected(p)}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", p);
                  setDragging(p);
                }}
                onDragOver={(e) => {
                  if (dragging === null) return;
                  e.preventDefault();
                  const next = dropFor(i, e);
                  e.dataTransfer.dropEffect = next ? "move" : "none";
                  if (
                    next?.index !== drop?.index ||
                    next?.side !== drop?.side
                  ) {
                    setDrop(next);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const target = dragging !== null ? dropFor(i, e) : null;
                  if (target) {
                    try {
                      queue({ op: "movePort", port: dragging, toIndex: target.toIndex });
                    } catch (err) {
                      console.error(err);
                    }
                  }
                  endDrag();
                }}
                onDragEnd={endDrag}
              >
                {p}
              </button>
              </div>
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
