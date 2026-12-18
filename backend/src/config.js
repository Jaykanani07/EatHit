import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

const trimSlash = (s) => String(s).replace(/\/+$/, "");

export const config = {
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGODB_URI || "",
  clientOrigin: trimSlash(process.env.CLIENT_ORIGIN || "http://localhost:3000"),
  publicUrl: trimSlash(process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 4000}`),
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "8h",
  adminUsername: (process.env.ADMIN_USERNAME || "").trim(),
  adminPassword: process.env.ADMIN_PASSWORD || "",
  uploadsDir: path.resolve(here, "..", "uploads"),
};

export function requireConfig(...keys) {
  const missing = keys.filter((k) => !config[k]);
  if (missing.length) {
    throw new Error(`Missing settings in backend/.env: ${missing.join(", ")}`);
  }
}
