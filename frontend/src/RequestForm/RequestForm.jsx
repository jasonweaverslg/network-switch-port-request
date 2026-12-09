import "./RequestForm.css";
import { useNavigate } from "react-router";
import { useState } from "react";
import { useApp } from "../state/AppContext.jsx";
import { submitRequest } from "../api/client.js";
import NavBar from "../components/NavBar/NavBar.jsx";
import AdminPanel from "../AdminPanel/AdminPanel.jsx";
import GradientTitle from "../components/GradientTitle/GradientTitle.jsx";
import Card from "../components/Card/Card.jsx";
import Field from "../components/Field/Field.jsx";
import TextArea from "../components/Field/TextArea.jsx";
import TextInput from "../components/Field/TextInput.jsx";
import SearchableSelect from "../components/SearchableSelect/SearchableSelect.jsx";
import PortGrid from "../components/PortGrid/PortGrid.jsx";
import Button from "../components/Button/Button.jsx";

export default function RequestForm() {
  const { state, dispatch, site, device, techGroup, sites, ports, techGroups } =
    useApp();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const otherMissing = techGroup === "Other" && !state.techGroupOther.trim();

  async function submit() {
    if (site && device && state.port && techGroup !== null && !otherMissing) {
      setSubmitting(true);
      setSubmitError("");
      try {
        const saved = await submitRequest({
          siteId: site.id,
          deviceId: device.id,
          port: state.port,
          techGroup,
          techGroupOther: state.techGroupOther,
          comment: state.comment.trim(),
        });
        dispatch({ type: "submit", at: saved.submittedAt });
        navigate("/submitted");
      } catch (e) {
        setSubmitError(e.message);
      } finally {
        setSubmitting(false);
      }
    }
  }

  return (
    <>
      {/*==== Nav Header ====*/}
      <NavBar isAdmin={isAdmin} onAdminChange={setIsAdmin} />
      {isAdmin && <AdminPanel />}

      {/*==== Form Header ====*/}
      <main className="form-page">
        <div className="flex-col gap-4">
          <GradientTitle size="md">Switch Port Access Request</GradientTitle>
          <div className="subtitle">
            Choose a site, a network device, and a port, then submit.
          </div>
        </div>

        {/*==== Site Dropdown ====*/}
        <Card done={!!site} title="1. Site">
          <Field id="site" label="Building location" required>
            <SearchableSelect
              id="site"
              placeholder="Search or select a site"
              items={sites}
              selected={site}
              emptyText="No matching sites"
              getKey={(s) => s.id}
              getSearchText={(s) => s.name}
              getInputLabel={(s) => s.name}
              renderItem={(s) => s.name}
              onSelect={(s) => dispatch({ type: "pickSite", id: s.id })}
            />
          </Field>
        </Card>

        {/*==== Device Dropdown ====*/}
        {site && (
          <Card done={!!device} title="2. Network device">
            <Field id="dev" label="Device and floor" required>
              <SearchableSelect
                id="dev"
                placeholder="Search or select a device"
                items={site.devices}
                selected={device}
                emptyText="No matching devices"
                getKey={(d) => d.id}
                getSearchText={(d) => d.name + " " + d.floor}
                getInputLabel={(d) => d.name + " · Floor " + d.floor}
                renderItem={(d) => (
                  <>
                    <span className="sd_item-name">{d.name}</span>
                    <span className="sd_item-floor"> · Floor {d.floor}</span>
                  </>
                )}
                onSelect={(d) => dispatch({ type: "pickDevice", id: d.id })}
              />
            </Field>
          </Card>
        )}

        {/*==== Port Dropdown ====*/}
        {device && (
          <>
            <Card done={state.port !== null}>
              <div className="card-title">3. Select a Switch Port</div>

              <Field id="port" label="Select one port" required>
                <SearchableSelect
                  id="port"
                  placeholder="Search or select a port"
                  items={ports}
                  selected={state.port}
                  emptyText="No available ports"
                  getKey={(n) => n}
                  getSearchText={(n) => String(n)}
                  getInputLabel={(n) => n}
                  renderItem={(n) => n}
                  onSelect={(n) => dispatch({ type: "pickPort", n })}
                  matches={(n, q) => String(n) === q}
                />
              </Field>
              {/*==== Technology Group Dropdown ====*/}
              {state.port !== null && (
                <div className="field-row">
                  <Field id="tg" label="Technology Group" required>
                    <SearchableSelect
                      id="tg"
                      placeholder="Search or select a technology group"
                      items={techGroups}
                      selected={techGroup}
                      emptyText="No matching technology groups"
                      getKey={(t) => t}
                      getSearchText={(t) => t}
                      getInputLabel={(t) => t}
                      renderItem={(t) => t}
                      onSelect={(t) => dispatch({ type: "pickTechGroup", t })}
                    />
                  </Field>
                  {techGroup === "Other" && (
                    <Field id="tg-other" label="Please specify" required>
                      <TextInput
                        id="tg-other"
                        placeholder="Describe the technology group"
                        value={state.techGroupOther}
                        onChange={(e) =>
                          dispatch({
                            type: "setTechGroupOther",
                            v: e.target.value,
                          })
                        }
                      />
                    </Field>
                  )}
                </div>
              )}
            </Card>

            {/*==== Optional Comment ====*/}
            {techGroup && (
              <Card done={state.comment.trim() !== ""} title="4. Comment">
                <Field
                  id="cmt"
                  label={`Additional comments (optional) · ${state.comment.length}/255`}
                >
                  <TextInput
                    id="cmt"
                    maxLength={255}
                    placeholder="Type any comments here..."
                    value={state.comment}
                    onChange={(e) =>
                      dispatch({ type: "setComment", v: e.target.value })
                    }
                  />
                </Field>
              </Card>
            )}

            <div className="action-bar flex-row-wrap justify-end gap-8">
              <Button
                variant="secondary"
                onClick={() => dispatch({ type: "resetForm" })}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                disabled={
                  techGroup === null ||
                  techGroup === undefined ||
                  otherMissing ||
                  submitting
                }
                onClick={submit}
              >
                {submitting ? "Submitting…" : "Submit request"}
              </Button>
            </div>
            {submitError && (
              <div role="alert" className="subtitle">
                Couldn’t submit: {submitError}
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
