import { createApp } from "./app.js";
import { getConfig } from "./store/jsonStore.js";

getConfig(); // fail fast if db.json is missing
const port = process.env.PORT || 3001;
createApp().listen(port, () =>
  console.log(`API listening on http://localhost:${port}`),
);
