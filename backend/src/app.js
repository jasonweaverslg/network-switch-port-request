import express from "express";
import cors from "cors";
import { getConfig, applyChanges, addRequest } from "./store/jsonStore.js";
import { HttpError } from "./store/changes.js";
import { requireAdmin } from "./middleware/requireAdmin.js";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  // ---- Reads used by the request form ----
  app.get("/api/config", (req, res) => res.json(getConfig()));
  app.get("/api/sites", (req, res) => res.json(getConfig().sites));
  app.get("/api/sites/:siteId/devices", (req, res, next) => {
    const site = getConfig().sites.find((s) => s.id === req.params.siteId);
    if (!site) return next(new HttpError("Unknown site", 404));
    res.json(site.devices);
  });
  app.get("/api/ports",(req, res) => res.json(getConfig().ports));
  app.get("/api/tech-groups", (req, res) => res.json(getConfig().techGroups));

  // ---- Admin: apply a whole pending batch atomically ----
  app.post("/api/admin/changes", requireAdmin, async (req, res, next) => {
    try {
      res.json(await applyChanges(req.body?.changes));
    } catch (e) {
      next(e);
    }
  });

  // ---- Submissions ----
  app.post("/api/requests", async (req, res, next) => {
    try {
      const { siteId, deviceId, port, techGroup, techGroupOther, comment } =
        req.body ?? {};
      const cfg = getConfig();
      const site = cfg.sites.find((s) => s.id === siteId);
      const device = site?.devices.find((d) => d.id === deviceId);
      if (!site) throw new HttpError("Unknown site");
      if (!device) throw new HttpError("Unknown device for this site");
      if (!cfg.ports.includes(port)) throw new HttpError("Unknown port");
      if (!cfg.techGroups.includes(techGroup))
        throw new HttpError("Unknown technology group");
      const other =
        typeof techGroupOther === "string" ? techGroupOther.trim() : "";
      if (techGroup === "Other" && !other)
        throw new HttpError("Please specify the technology group");
      const note = typeof comment === "string" ? comment.trim() : "";
      if (note.length > 255)
        throw new HttpError("Comment must be 255 characters or fewer");
      const saved = await addRequest({
        siteId,
        siteName: site.name,
        deviceId,
        deviceName: device.name,
        floor: device.floor,
        port,
        techGroup,
        techGroupOther: techGroup === "Other" ? other : "",
        comment: note,
      });
      res.status(201).json(saved);
    } catch (e) {
      next(e);
    }
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res
      .status(status)
      .json({ error: status === 500 ? "Internal server error" : err.message });
  });

  return app;
}
