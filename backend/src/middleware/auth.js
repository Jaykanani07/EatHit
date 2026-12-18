import jwt from "jsonwebtoken";
import { config } from "../config.js";

/* Lets a request through only when it carries a valid admin token. */
export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return res.status(401).json({ error: "Please log in." });
  try {
    req.admin = jwt.verify(token, config.jwtSecret);
    next();
  } catch {
    res.status(401).json({ error: "Your session has ended. Please log in again." });
  }
}

/* Small in-memory brake on wrong passwords: 8 failures per address per 15 minutes. */
const failures = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 8;

export function loginGuard(req, res, next) {
  const now = Date.now();
  const entry = failures.get(req.ip);
  if (entry && now - entry.first < WINDOW_MS && entry.count >= MAX_FAILURES) {
    return res.status(429).json({ error: "Too many attempts. Please wait a few minutes and try again." });
  }
  next();
}

export function noteLoginFailure(ip) {
  const now = Date.now();
  const entry = failures.get(ip);
  if (!entry || now - entry.first >= WINDOW_MS) failures.set(ip, { first: now, count: 1 });
  else entry.count += 1;
}

export function clearLoginFailures(ip) {
  failures.delete(ip);
}
