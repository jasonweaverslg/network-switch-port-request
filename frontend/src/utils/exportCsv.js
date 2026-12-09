// Placeholder until real authentication exists.
export const DUMMY_USER = "Jane Doe";

function cell(value) {
  let s = String(value ?? "");
  // Guard against spreadsheet formula injection (free-text "Other" field).
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

export function buildRequestCsv({
  user,
  submittedAt,
  site,
  device,
  port,
  techGroup,
  techGroupOther,
  comment,
}) {
  const tech =
    techGroup === "Other" ? `Other - ${techGroupOther.trim()}` : techGroup;
  const header = [
    "User",
    "Submitted At",
    "Site",
    "Device",
    "Floor",
    "Port",
    "Technology Group",
    "Comment",
  ];
  const row = [
    user,
    submittedAt,
    site.name,
    device.name,
    device.floor,
    port,
    tech,
    (comment ?? "").trim(),
  ];
  // BOM so Excel detects UTF-8.
  return "﻿" + [header, row].map((r) => r.map(cell).join(",")).join("\r\n");
}
