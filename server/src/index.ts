import "./config/load-env.js";
import express from "express";
import cors from "cors";
import { sql } from "drizzle-orm";
import { db } from "./config/database.js";
import assistants from "./routes/assistants.js";
import calls from "./routes/calls.js";
import webhooks from "./routes/webhooks.js";
import voices from "./routes/voices.js";
import llm from "./routes/llm.js";
import phoneNumbers from "./routes/phone-numbers.js";
import location from "./routes/location.js";
import numberAssign from "./routes/phone-numbers.assign.js";
import numbersProvision from "./routes/numbers.provision.js";
import metricsCalls from "./routes/metrics.calls.js";
import places from "./routes/places.js";

const app = express();
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:3000"], credentials: false }));
app.use(express.json({ limit: "2mb" }));

app.use("/api/assistants", assistants);
app.use("/api/calls", calls);
app.use("/api/voices", voices);
app.use("/api/phone-numbers", phoneNumbers);
app.use("/api/location", location);
app.use(places);
app.use(numberAssign);
app.use(numbersProvision);
app.use("/api", webhooks);
app.use("/api/llm", llm);
app.use(metricsCalls);

const port = Number(process.env.PORT || 8787);
app.listen(port, async () => {
  console.log(`Server listening on http://localhost:${port}`);
  try {
    await db.execute(sql`SELECT NOW()`);
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection failed", error);
  }
});
