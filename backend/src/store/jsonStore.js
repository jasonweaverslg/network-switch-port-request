// Temporary JSON-file "database": config in db.json, submitted requests in
// requests.json. Everything the routes need goes through this
// repository interface (getConfig, applyChanges, addRequest), so it can later be
// replaced by SQLite / SQL Server without touching routes.
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { applyChanges as applyToDb } from "./changes.js";

const here = dirname(fileURLToPath(import.meta.url));
const FILE = process.env.DB_FILE || resolve(here, "../../data/db.json");
const REQUESTS_FILE =
  process.env.REQUESTS_FILE || resolve(here, "../../data/requests.json");

let db = null;
let requests = null;
let queue = Promise.resolve(); // serializes writes

function writeAtomic(file, data) {
  const tmp = file + ".tmp";
  writeFileSync(tmp, JSON.stringify(data, null, 2));
  renameSync(tmp, file); // atomic replace
}

function load() {
  if (db) return db;
  if (!existsSync(FILE)) {
    throw new Error(`Database file not found at ${FILE}. Run "npm run seed" first.`);
  }
  db = JSON.parse(readFileSync(FILE, "utf8"));
  loadRequests(); // also migrates legacy requests out of db.json
  return db;
}

function persist(next) {
  writeAtomic(FILE, next);
  db = next;
}

// Requests live in their own file (requests.json), separate from the config db.
function loadRequests() {
  if (requests) return requests;
  if (existsSync(REQUESTS_FILE)) {
    requests = JSON.parse(readFileSync(REQUESTS_FILE, "utf8"));
    return requests;
  }
  // First run with the split: move any requests still stored in db.json.
  const legacy = db?.requests;
  requests = Array.isArray(legacy) ? [...legacy] : [];
  writeAtomic(REQUESTS_FILE, requests);
  if (legacy !== undefined) {
    const { requests: _moved, ...rest } = db;
    persist(rest);
  }
  return requests;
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
    load(); // ensures requests are loaded / migrated
    const saved = { id: randomUUID(), submittedAt: new Date().toISOString(), ...req };
    const next = [...loadRequests(), saved];
    writeAtomic(REQUESTS_FILE, next);
    requests = next;
    return saved;
  });
  queue = run.catch(() => {});
  return run;
}
