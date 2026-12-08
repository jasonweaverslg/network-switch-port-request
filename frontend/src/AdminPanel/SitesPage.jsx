import { useAdmin } from "./AdminContext.jsx";
import Button from "../components/Button/Button.jsx";
import AdminPageHeader from "./AdminPageHeader.jsx";
import AdminOption from "./AdminOption.jsx";
import { Plus } from "./icons.jsx";
import { plural } from "./plural.js";
import { useAddForm } from "./useAddForm.js";
import { newId } from "./applyOps.js";

// Sites list. Navigation and "Add site" work; rename/remove live on the site page.
export default function SitesPage({ onBack, onOpenSite }) {
  const { sites } = useAdmin();
  const add = useAddForm(
    (name) => ({ op: "addSite", id: newId("site"), name }),
    "Enter a site name.",
  );
  return (
    <>
      <AdminPageHeader
        crumbs={["Admin", "Sites"]}
        title="Sites"
        subtitle={`${plural(sites.length, "site", "sites")} in the Building location dropdown`}
        onBack={onBack}
      />
      <div className="admin-panel_body">
        <p className="admin-panel_intro">
          Select a site to manage its network devices, rename it, or remove it.
        </p>
        {sites.map((s) => (
          <AdminOption
            key={s.id}
            variant="row"
            title={s.name}
            count={plural(s.devices.length, "device", "devices")}
            onClick={() => onOpenSite(s.id)}
          />
        ))}

        <form className="admin-add" onSubmit={add.onSubmit} noValidate>
          <label className="admin-add_label" htmlFor="admin-new-site">
            New site name <span className="req">*</span>
          </label>
          <div className="admin-add_row">
            <input
              id="admin-new-site"
              className="fc"
              type="text"
              autoComplete="off"
              placeholder="e.g. 750 Third Avenue"
              value={add.value}
              onChange={add.onChange}
              aria-invalid={add.error ? true : undefined}
            />
            <Button variant="primary" type="submit">
              <Plus size={16} /> Add site
            </Button>
          </div>
          {add.error && (
            <p className="admin-add_error" role="alert">
              {add.error}
            </p>
          )}
          <p className="admin-add_hint">
            A network device isn’t required. Until one is added, users who pick
            this site see “No valid devices found.”
          </p>
        </form>
      </div>
    </>
  );
}
