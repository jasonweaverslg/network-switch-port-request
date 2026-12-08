import { useApp } from "../state/AppContext.jsx";
import Button from "../components/Button/Button.jsx";
import AdminPageHeader from "./AdminPageHeader.jsx";
import AdminOption from "./AdminOption.jsx";
import { Plus } from "./icons.jsx";
import { plural } from "./plural.js";

// Sites list. Only navigation works; the "Add site" form is not wired yet.
export default function SitesPage({ onBack, onOpenSite }) {
  const { sites } = useApp();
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

        <div className="admin-add">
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
            />
            <Button variant="primary">
              <Plus size={16} /> Add site
            </Button>
          </div>
          <p className="admin-add_hint">
            A network device isn’t required. Until one is added, users who pick
            this site see “No valid devices found.”
          </p>
        </div>
      </div>
    </>
  );
}
