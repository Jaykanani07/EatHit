import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { User } from "../models/User.js";
import { clearLoginFailures, loginGuard, noteLoginFailure, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.post("/login", loginGuard, async (req, res, next) => {
  try {
    const username = String(req.body?.username || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    if (!username || !password) return res.status(400).json({ error: "Enter your admin ID and password." });

    const user = await User.findOne({ username });
    const ok = user && (await bcrypt.compare(password, user.passwordHash));
    if (!ok) {
      noteLoginFailure(req.ip);
      return res.status(401).json({ error: "Wrong admin ID or password." });
    }

    clearLoginFailures(req.ip);
    const token = jwt.sign({ sub: String(user._id), username: user.username }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
    });
    res.json({ token, username: user.username });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAdmin, (req, res) => {
  res.json({ username: req.admin.username });
});

export default router;
