import { useState } from "react";
import { useAdmin } from "./AdminContext.jsx";
import Button from "../components/Button/Button.jsx";
import AdminPageHeader from "./AdminPageHeader.jsx";
import { Pencil, Plus, Trash } from "./icons.jsx";
import { plural } from "./plural.js";
import { useAddForm } from "./useAddForm.js";

// One group row: name with edit/remove, or an inline rename form.
function GroupRow({ name }) {
  const { queue } = useAdmin();
  const [editing, setEditing] = useState(false);
  const rename = useAddForm(
    (to) => ({ op: "renameTechGroup", from: name, to }),
    "Enter a group name.",
    { initial: name, keep: true, onDone: () => setEditing(false) },
  );
  const cancel = () => {
    rename.setValue(name);
    rename.setError("");
    setEditing(false);
  };
  const remove = () => {
    try {
      queue({ op: "removeTechGroup", name });
    } catch (err) {
      rename.setError(err.message);
    }
  };

  if (editing) {
    return (
      <form className="admin-device" onSubmit={rename.onSubmit} noValidate>
        <div className="admin-edit-row">
          <input
            className="fc"
            type="text"
            autoComplete="off"
            autoFocus
            aria-label={`Rename ${name}`}
            value={rename.value}
            onChange={rename.onChange}
            onKeyDown={(e) => e.key === "Escape" && (e.stopPropagation(), cancel())}
            aria-invalid={rename.error ? true : undefined}
          />
          <Button variant="primary" type="submit">
            Save
          </Button>
          <Button variant="secondary" type="button" onClick={cancel}>
            Cancel
          </Button>
          {rename.error && (
            <p className="admin-add_error admin-edit-error" role="alert">
              {rename.error}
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
          <span className="admin-device_name">{name}</span>
        </div>
        <button
          type="button"
          className="admin-icon-btn"
          aria-label={`Edit ${name}`}
          onClick={() => setEditing(true)}
        >
          <Pencil />
        </button>
        <button
          type="button"
          className="admin-icon-btn"
          aria-label={`Remove ${name}`}
          onClick={remove}
        >
          <Trash />
        </button>
      </div>
      {rename.error && (
        <p className="admin-add_error" role="alert">
          {rename.error}
        </p>
      )}
    </>
  );
}

// Technology groups. Edits are queued as pending changes.
export default function TechGroupsPage({ onBack }) {
  const { techGroups } = useAdmin();
  const add = useAddForm(
    (name) => ({ op: "addTechGroup", name }),
    "Enter a group name.",
  );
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
          <GroupRow key={g} name={g} />
        ))}

        <form className="admin-add" onSubmit={add.onSubmit} noValidate>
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
              value={add.value}
              onChange={add.onChange}
              aria-invalid={add.error ? true : undefined}
            />
            <Button variant="primary" type="submit">
              <Plus size={16} /> Add group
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
