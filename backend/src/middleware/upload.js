import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { config } from "../config.js";

fs.mkdirSync(config.uploadsDir, { recursive: true });

const TYPES = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp" };

const storage = multer.diskStorage({
  destination: config.uploadsDir,
  filename: (_req, file, cb) => {
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${TYPES[file.mimetype]}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 2 },
  fileFilter: (_req, file, cb) => {
    if (TYPES[file.mimetype]) return cb(null, true);
    cb(new Error("Images must be PNG, JPG or WebP."));
  },
});

/* Accepts the two product images: `pouch` (the pack) and `disc` (the khakhra round). */
export const productImages = upload.fields([
  { name: "pouch", maxCount: 1 },
  { name: "disc", maxCount: 1 },
]);

/* Deletes an uploaded image from disk. Images that ship with the website are never touched. */
export function removeUploadedFile(storedPath) {
  if (!storedPath || !storedPath.startsWith("/uploads/")) return;
  const file = path.join(config.uploadsDir, path.basename(storedPath));
  fs.promises.unlink(file).catch(() => {});
}
