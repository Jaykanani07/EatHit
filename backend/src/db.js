import mongoose from "mongoose";
import { config, requireConfig } from "./config.js";

export async function connectDb() {
  requireConfig("mongoUri");
  mongoose.set("strictQuery", true);
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
  } catch (err) {
    throw new Error(
      `Could not connect to MongoDB. Check MONGODB_URI in backend/.env and that your database is running.\n${err.message}`,
    );
  }
}
