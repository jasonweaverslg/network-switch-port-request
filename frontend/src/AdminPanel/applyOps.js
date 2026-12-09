// Frontend mirror of backend/src/store/changes.js. Replays admin ops over a
// config ({sites, ports, techGroups}) so the panel can preview pending changes.
// Keep validation and messages in step with the backend, which has the final say.

const MAX_RANGE = 500;
const clean = (v) => (typeof v === "string" ? v.trim() : "");
const same = (a, b) => a.toLowerCase() === b.toLowerCase();

function need(value, label) {
  const v = clean(value);
  if (!v) throw new Error(`${label} is required`);
  return v;
}

function findSite(cfg, id) {
  const s = cfg.sites.find((x) => x.id === id);
  if (!s) throw new Error(`Site not found: ${id}`);
  return s;
}

function expandPorts(input) {
  const text = need(input, "Port");
  const m = text.match(/^(\d+)\s*-\s*(\d+)$/);
  if (!m) return [text];
  const [lo, hi] = [Number(m[1]), Number(m[2])];
  if (hi < lo) throw new Error(`Invalid port range: ${text}`);
  if (hi - lo + 1 > MAX_RANGE) throw new Error(`Port range too large (max ${MAX_RANGE})`);
  return Array.from({ length: hi - lo + 1 }, (_, i) => String(lo + i));
}

// Ids are made here (not by the server) so later queued ops can refer to them.
export const newId = (prefix) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;

const handlers = {
  addSite(cfg, o) {
    const name = need(o.name, "Site name");
    if (cfg.sites.some((s) => same(s.name, name))) throw new Error(`Site already exists: ${name}`);
    const id = clean(o.id) || newId("site");
    if (cfg.sites.some((s) => s.id === id)) throw new Error(`Duplicate site id: ${id}`);
    cfg.sites.push({ id, name, devices: [] });
  },
  renameSite(cfg, o) {
    const site = findSite(cfg, o.siteId);
    const name = need(o.name, "Site name");
    if (cfg.sites.some((s) => s !== site && same(s.name, name))) throw new Error(`Site already exists: ${name}`);
    site.name = name;
  },
  removeSite(cfg, o) {
    findSite(cfg, o.siteId);
    cfg.sites = cfg.sites.filter((s) => s.id !== o.siteId);
  },
  addDevice(cfg, o) {
    const site = findSite(cfg, o.siteId);
    const name = need(o.name, "Device name");
    const floor = need(String(o.floor ?? ""), "Floor");
    if (site.devices.some((d) => same(d.name, name) && same(d.floor, floor))) {
      throw new Error(`Device already exists at this site: ${name} · Floor ${floor}`);
    }
    const id = clean(o.id) || newId("dev");
    if (cfg.sites.some((s) => s.devices.some((d) => d.id === id))) throw new Error(`Duplicate device id: ${id}`);
    site.devices.push({ id, name, floor });
  },
  updateDevice(cfg, o) {
    const site = findSite(cfg, o.siteId);
    const dev = site.devices.find((d) => d.id === o.deviceId);
    if (!dev) throw new Error(`Device not found: ${o.deviceId}`);
    const name = need(o.name, "Device name");
    const floor = need(String(o.floor ?? ""), "Floor");
    if (site.devices.some((d) => d !== dev && same(d.name, name) && same(d.floor, floor))) {
      throw new Error(`Device already exists at this site: ${name} · Floor ${floor}`);
    }
    dev.name = name;
    dev.floor = floor;
  },
  removeDevice(cfg, o) {
    const site = findSite(cfg, o.siteId);
    if (!site.devices.some((d) => d.id === o.deviceId)) throw new Error(`Device not found: ${o.deviceId}`);
    site.devices = site.devices.filter((d) => d.id !== o.deviceId);
  },
  addPorts(cfg, o) {
    for (const p of expandPorts(o.input)) {
      if (cfg.ports.some((x) => same(x, p))) throw new Error(`Port already exists: ${p}`);
      cfg.ports.push(p);
    }
  },
  renamePort(cfg, o) {
    const i = cfg.ports.indexOf(o.from);
    if (i < 0) throw new Error(`Port not found: ${o.from}`);
    const to = need(o.to, "Port");
    if (cfg.ports.some((x, j) => j !== i && same(x, to))) throw new Error(`Port already exists: ${to}`);
    cfg.ports[i] = to;
  },
  removePort(cfg, o) {
    if (!cfg.ports.includes(o.port)) throw new Error(`Port not found: ${o.port}`);
    cfg.ports = cfg.ports.filter((p) => p !== o.port);
  },
  movePort(cfg, o) {
    const from = cfg.ports.indexOf(o.port);
    if (from < 0) throw new Error(`Port not found: ${o.port}`);
    if (!Number.isInteger(o.toIndex) || o.toIndex < 0 || o.toIndex >= cfg.ports.length) {
      throw new Error(`Invalid position: ${o.toIndex}`);
    }
    cfg.ports.splice(from, 1);
    cfg.ports.splice(o.toIndex, 0, o.port);
  },
  addTechGroup(cfg, o) {
    const name = need(o.name, "Technology group");
    if (cfg.techGroups.some((g) => same(g, name))) throw new Error(`Technology group already exists: ${name}`);
    cfg.techGroups.push(name);
  },
  renameTechGroup(cfg, o) {
    const i = cfg.techGroups.indexOf(o.from);
    if (i < 0) throw new Error(`Technology group not found: ${o.from}`);
    const to = need(o.to, "Technology group");
    if (cfg.techGroups.some((g, j) => j !== i && same(g, to))) throw new Error(`Technology group already exists: ${to}`);
    cfg.techGroups[i] = to;
  },
  removeTechGroup(cfg, o) {
    if (!cfg.techGroups.includes(o.name)) throw new Error(`Technology group not found: ${o.name}`);
    cfg.techGroups = cfg.techGroups.filter((g) => g !== o.name);
  },
};

// Returns a new config; the input is never mutated. Throws on an invalid op.
export function applyOps(config, ops) {
  const cfg = structuredClone(config);
  for (const op of ops) {
    const fn = Object.hasOwn(handlers, op.op) ? handlers[op.op] : null;
    if (!fn) throw new Error(`Unknown operation '${op.op}'`);
    fn(cfg, op);
  }
  return cfg;
}

// One-line description of an op for the pending list. `before` is the config
// the op is applied to (used to look up names for ids).
export function describeOp(op, before) {
  const site = before.sites.find((s) => s.id === op.siteId);
  const dev = site?.devices.find((d) => d.id === op.deviceId);
  switch (op.op) {
    case "addSite":
      return `Add site “${op.name}”`;
    case "renameSite":
      return `Rename site “${site?.name}” to “${op.name}”`;
    case "removeSite":
      return `Remove site “${site?.name}”`;
    case "addDevice":
      return `Add “${op.name}” (Floor ${op.floor}) to ${site?.name}`;
    case "updateDevice":
      return `Update “${dev?.name}” at ${site?.name} to “${op.name}” (Floor ${op.floor})`;
    case "removeDevice":
      return `Remove “${dev?.name}” from ${site?.name}`;
    case "addPorts":
      return `Add port ${op.input}`;
    case "renamePort":
      return `Rename port ${op.from} to ${op.to}`;
    case "removePort":
      return `Remove port ${op.port}`;
    case "movePort":
      return `Move port ${op.port} to position ${op.toIndex + 1}`;
    case "addTechGroup":
      return `Add technology group “${op.name}”`;
    case "renameTechGroup":
      return `Rename technology group “${op.from}” to “${op.to}”`;
    case "removeTechGroup":
      return `Remove technology group “${op.name}”`;
    default:
      return op.op;
  }
}
