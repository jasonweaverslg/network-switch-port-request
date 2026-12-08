// Temporary JSON-file "database". Everything the routes need goes through this
// repository interface (getConfig, applyChanges, addRequest), so it can later be
// replaced by SQLite / SQL Server without touching routes.
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { applyChanges as applyToDb } from "./changes.js";

const here = dirname(fileURLToPath(import.meta.url));
const FILE = process.env.DB_FILE || resolve(here, "../../data/db.json");

let db = null;
let queue = Promise.resolve(); // serializes writes

function load() {
  if (db) return db;
  if (!existsSync(FILE)) {
    throw new Error(`Database file not found at ${FILE}. Run "npm run seed" first.`);
  }
  db = JSON.parse(readFileSync(FILE, "utf8"));
  return db;
}

function persist(next) {
  const tmp = FILE + ".tmp";
  writeFileSync(tmp, JSON.stringify(next, null, 2));
  renameSync(tmp, FILE); // atomic replace
  db = next;
}

function configOf(d) {
  return { sites: d.sites, ports: d.ports, techGroups: d.techGroups };
}

export function getConfig() {
  return configOf(load());
}

// Applies a batch atomically: validates against a copy, persists only on success.
export function applyChanges(changes) {
  const run = queue.then(() => {
    const next = applyToDb(structuredClone(load()), changes); // throws on invalid
    persist(next);
    return configOf(next);
  });
  queue = run.catch(() => {});
  return run;
}

export function addRequest(req) {
  const run = queue.then(() => {
    const next = structuredClone(load());
    const saved = { id: randomUUID(), submittedAt: new Date().toISOString(), ...req };
    next.requests.push(saved);
    persist(next);
    return saved;
  });
  queue = run.catch(() => {});
  return run;
}
