import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import multer from "multer";
import { config, requireConfig } from "./config.js";
import { connectDb } from "./db.js";
import authRouter from "./routes/auth.js";
import { adminRouter, InputError, publicRouter } from "./routes/products.js";

const app = express();

app.set("trust proxy", 1);
// Uploaded images are shown on the website, which lives on another address.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, database: mongoose.connection.readyState === 1 ? "connected" : "not connected" });
});

app.use("/uploads", express.static(config.uploadsDir, { maxAge: "7d", index: false }));
app.use("/api/auth", authRouter);
app.use("/api/products", publicRouter);
app.use("/api/admin", adminRouter);

app.use((_req, res) => res.status(404).json({ error: "Not found." }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof InputError) return res.status(err.status || 400).json({ error: err.message });
  if (err instanceof multer.MulterError) {
    const msg = err.code === "LIMIT_FILE_SIZE" ? "Each image must be 5 MB or smaller." : err.message;
    return res.status(400).json({ error: msg });
  }
  if (err?.message === "Images must be PNG, JPG or WebP.") return res.status(400).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

try {
  requireConfig("mongoUri", "jwtSecret");
  await connectDb();
  app.listen(config.port, () => {
    console.log(`EatHit backend running at http://localhost:${config.port}`);
  });
} catch (err) {
  console.error(`\n${err.message}\n`);
  process.exit(1);
}
