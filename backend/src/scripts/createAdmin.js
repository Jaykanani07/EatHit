/* npm run create-admin
   Creates the admin login from ADMIN_USERNAME and ADMIN_PASSWORD in backend/.env.
   Run it again after changing them to reset the admin. */
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { config, requireConfig } from "../config.js";
import { connectDb } from "../db.js";
import { User } from "../models/User.js";

try {
  requireConfig("mongoUri", "adminUsername", "adminPassword");
  if (config.adminPassword.length < 8) throw new Error("ADMIN_PASSWORD in backend/.env must be at least 8 characters.");

  await connectDb();
  const username = config.adminUsername.toLowerCase();
  const passwordHash = await bcrypt.hash(config.adminPassword, 12);
  const existing = await User.findOne({ username });

  if (existing) {
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`Admin "${username}" already existed. Its password was updated from backend/.env.`);
  } else {
    await User.create({ username, passwordHash });
    console.log(`Admin "${username}" created. Log in at /admin/login on the website.`);
  }
} catch (err) {
  console.error(`\n${err.message}\n`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
