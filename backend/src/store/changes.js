// Pure function that applies an ordered batch of admin operations to a db object.
// Throws HttpError(400) on the first invalid operation; the caller discards the copy.
//
// Operations:
//   { op: "addSite", id?, name }                  { op: "renameSite", siteId, name }   { op: "removeSite", siteId }
//   { op: "addDevice", siteId, id?, name, floor } { op: "updateDevice", siteId, deviceId, name, floor }
//   { op: "removeDevice", siteId, deviceId }
//   { op: "addPorts", input }  ("49", "49-52" or a label)
//   { op: "renamePort", from, to }                { op: "removePort", port }
//   { op: "movePort", port, toIndex }  (reorder; toIndex is the final 0-based position)
//   { op: "addTechGroup", name }                  { op: "renameTechGroup", from, to }  { op: "removeTechGroup", name }
import { randomUUID } from "node:crypto";

export class HttpError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const MAX_RANGE = 500;
const clean = (v) => (typeof v === "string" ? v.trim() : "");
const same = (a, b) => a.toLowerCase() === b.toLowerCase();

function need(value, label) {
  const v = clean(value);
  if (!v) throw new HttpError(`${label} is required`);
  return v;
}

function findSite(db, id) {
  const s = db.sites.find((x) => x.id === id);
  if (!s) throw new HttpError(`Site not found: ${id}`);
  return s;
}

function expandPorts(input) {
  const text = need(input, "Port");
  const m = text.match(/^(\d+)\s*-\s*(\d+)$/);
  if (!m) return [text];
  const [lo, hi] = [Number(m[1]), Number(m[2])];
  if (hi < lo) throw new HttpError(`Invalid port range: ${text}`);
  if (hi - lo + 1 > MAX_RANGE)
    throw new HttpError(`Port range too large (max ${MAX_RANGE})`);
  return Array.from({ length: hi - lo + 1 }, (_, i) => String(lo + i));
}

const handlers = {
  addSite(db, o) {
    const name = need(o.name, "Site name");
    if (db.sites.some((s) => same(s.name, name)))
      throw new HttpError(`Site already exists: ${name}`);
    const id = clean(o.id) || `site-${randomUUID().slice(0, 8)}`;
    if (db.sites.some((s) => s.id === id))
      throw new HttpError(`Duplicate site id: ${id}`);
    db.sites.push({ id, name, devices: [] });
  },
  renameSite(db, o) {
    const site = findSite(db, o.siteId);
    const name = need(o.name, "Site name");
    if (db.sites.some((s) => s !== site && same(s.name, name)))
      throw new HttpError(`Site already exists: ${name}`);
    site.name = name;
  },
  removeSite(db, o) {
    findSite(db, o.siteId);
    db.sites = db.sites.filter((s) => s.id !== o.siteId); // cascades devices
  },
  addDevice(db, o) {
    const site = findSite(db, o.siteId);
    const name = need(o.name, "Device name");
    const floor = need(String(o.floor ?? ""), "Floor");
    if (site.devices.some((d) => same(d.name, name) && same(d.floor, floor))) {
      throw new HttpError(
        `Device already exists at this site: ${name} · Floor ${floor}`,
      );
    }
    const id = clean(o.id) || `dev-${randomUUID().slice(0, 8)}`;
    if (db.sites.some((s) => s.devices.some((d) => d.id === id)))
      throw new HttpError(`Duplicate device id: ${id}`);
    site.devices.push({ id, name, floor });
  },
  updateDevice(db, o) {
    const site = findSite(db, o.siteId);
    const dev = site.devices.find((d) => d.id === o.deviceId);
    if (!dev) throw new HttpError(`Device not found: ${o.deviceId}`);
    const name = need(o.name, "Device name");
    const floor = need(String(o.floor ?? ""), "Floor");
    if (
      site.devices.some(
        (d) => d !== dev && same(d.name, name) && same(d.floor, floor),
      )
    ) {
      throw new HttpError(
        `Device already exists at this site: ${name} · Floor ${floor}`,
      );
    }
    dev.name = name;
    dev.floor = floor;
  },
  removeDevice(db, o) {
    const site = findSite(db, o.siteId);
    if (!site.devices.some((d) => d.id === o.deviceId))
      throw new HttpError(`Device not found: ${o.deviceId}`);
    site.devices = site.devices.filter((d) => d.id !== o.deviceId);
  },
  addPorts(db, o) {
    for (const p of expandPorts(o.input)) {
      if (db.ports.some((x) => same(x, p)))
        throw new HttpError(`Port already exists: ${p}`);
      db.ports.push(p);
    }
  },
  renamePort(db, o) {
    const i = db.ports.indexOf(o.from);
    if (i < 0) throw new HttpError(`Port not found: ${o.from}`);
    const to = need(o.to, "Port");
    if (db.ports.some((x, j) => j !== i && same(x, to)))
      throw new HttpError(`Port already exists: ${to}`);
    db.ports[i] = to;
  },
  removePort(db, o) {
    if (!db.ports.includes(o.port))
      throw new HttpError(`Port not found: ${o.port}`);
    db.ports = db.ports.filter((p) => p !== o.port);
  },
  movePort(db, o) {
    const from = db.ports.indexOf(o.port);
    if (from < 0) throw new HttpError(`Port not found: ${o.port}`);
    if (
      !Number.isInteger(o.toIndex) ||
      o.toIndex < 0 ||
      o.toIndex >= db.ports.length
    ) {
      throw new HttpError(`Invalid position: ${o.toIndex}`);
    }
    db.ports.splice(from, 1);
    db.ports.splice(o.toIndex, 0, o.port);
  },
  addTechGroup(db, o) {
    const name = need(o.name, "Technology group");
    if (db.techGroups.some((g) => same(g, name)))
      throw new HttpError(`Technology group already exists: ${name}`);
    db.techGroups.push(name);
  },
  renameTechGroup(db, o) {
    const i = db.techGroups.indexOf(o.from);
    if (i < 0) throw new HttpError(`Technology group not found: ${o.from}`);
    const to = need(o.to, "Technology group");
    if (db.techGroups.some((g, j) => j !== i && same(g, to)))
      throw new HttpError(`Technology group already exists: ${to}`);
    db.techGroups[i] = to;
  },
  removeTechGroup(db, o) {
    if (!db.techGroups.includes(o.name))
      throw new HttpError(`Technology group not found: ${o.name}`);
    db.techGroups = db.techGroups.filter((g) => g !== o.name);
  },
};

export function applyChanges(db, changes) {
  if (!Array.isArray(changes))
    throw new HttpError("Body must contain a 'changes' array");
  changes.forEach((c, i) => {
    const fn = c && Object.hasOwn(handlers, c.op) ? handlers[c.op] : null;
    if (!fn)
      throw new HttpError(`Change #${i + 1}: unknown operation '${c?.op}'`);
    try {
      fn(db, c);
    } catch (e) {
      if (e instanceof HttpError)
        throw new HttpError(
          `Change #${i + 1} (${c.op}): ${e.message}`,
          e.status,
        );
      throw e;
    }
  });
  return db;
}
