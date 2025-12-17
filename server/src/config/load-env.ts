import path from "path";
import { fileURLToPath } from "url";
import { config as loadEnv } from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Attempt to load env values from the repo root and server/.env before falling back to cwd.
const candidatePaths = Array.from(
  new Set([
    path.resolve(__dirname, "../../../.env"), // repo root
    path.resolve(__dirname, "../../.env"), // server/.env
    path.resolve(__dirname, "../.env"), // server/src/.env (rare)
    path.resolve(process.cwd(), ".env"), // whatever cwd is
  ]),
);

for (const envPath of candidatePaths) {
  loadEnv({ path: envPath, override: false });
}
