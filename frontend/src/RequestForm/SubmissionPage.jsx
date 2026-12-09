import { useEffect, useMemo } from "react";
import { Navigate, useNavigate } from "react-router";
import { buildRequestCsv, DUMMY_USER } from "../utils/exportCsv.js";
import { useApp } from "../state/AppContext.jsx";
import GradientTitle from "../components/GradientTitle/GradientTitle.jsx";
import SuccessIcon from "../components/SuccessIcon/SuccessIcon.jsx";
import SummaryCell from "../components/SummaryCell/SummaryCell.jsx";
import Button from "../components/Button/Button.jsx";

export default function SubmissionPage() {
  const { state, dispatch, site, device, techGroup } = useApp();
  const navigate = useNavigate();

  const csvUrl = useMemo(() => {
    if (!state.submitted || !site || !device) return null;
    const csv = buildRequestCsv({
      user: DUMMY_USER,
      submittedAt: state.submittedAt,
      site,
      device,
      port: state.port,
      techGroup,
      techGroupOther: state.techGroupOther,
      comment: state.comment,
    });
    return URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
  }, [
    state.submitted,
    state.submittedAt,
    state.port,
    state.techGroupOther,
    state.comment,
    site,
    device,
    techGroup,
  ]);

  useEffect(() => {
    return () => {
      if (csvUrl) URL.revokeObjectURL(csvUrl);
    };
  }, [csvUrl]);

  if (!state.submitted || !site || !device) return <Navigate to="/" replace />;

  const fileName = `port-request-${(state.submittedAt || "").replace(/[:.]/g, "-")}.csv`;

  return (
    <main className="center-page">
      <div className="confirm">
        <div className="panel panel-done">
          <div className="confirm_head">
            <SuccessIcon />
            <GradientTitle size="md">Request submitted</GradientTitle>
            <div className="subtitle">
              Your switch port access request has been recorded.
            </div>
          </div>
          <div className="confirm_grid">
            <SummaryCell label="Site" value={site.name} />
            <SummaryCell label="Device" value={device.name} />
            <SummaryCell label="Floor" value={device.floor} />
            <SummaryCell label="Port" value={state.port} />
            <SummaryCell
              label="Technology Group"
              value={
                techGroup === "Other"
                  ? `Other - ${state.techGroupOther.trim()}`
                  : techGroup || "—"
              }
              span2
            />
            <SummaryCell
              label="Comment"
              value={state.comment?.trim() || "No comment provided"}
              span2
            />
          </div>
          <div className="subtitle">
            <a href={csvUrl} download={fileName}>
              Download request (CSV)
            </a>
          </div>
          <div className="flex-row-wrap gap-8">
            <Button
              variant="primary"
              onClick={() => {
                dispatch({ type: "another" });
                navigate("/");
              }}
            >
              Submit another request
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
