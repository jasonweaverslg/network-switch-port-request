// Generates backend/data/db.json from the frontend mock data.
// Usage: npm run seed   (overwrites any existing db.json)
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SITES, TECHGROUPS } from "../../frontend/src/data/mock.js";

const here = dirname(fileURLToPath(import.meta.url));
const file = resolve(here, "../data/db.json");

const db = {
  sites: SITES.map((s) => ({
    id: s.id,
    name: s.name,
    devices: s.devices.map((d) => ({ id: d.id, name: d.name, floor: String(d.floor) })),
  })),
  ports: Array.from({ length: 48 }, (_, i) => String(i + 1)),
  techGroups: [...TECHGROUPS],
  requests: [],
};

mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, JSON.stringify(db, null, 2));
console.log(
  `Seeded ${db.sites.length} sites, ${db.ports.length} ports, ${db.techGroups.length} tech groups -> ${file}`,
);
