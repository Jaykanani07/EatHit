/* npm run seed-products
   Loads the five flavours the website already shows into the database, so the
   notebook looks the same as before. It does nothing if products already exist. */
import mongoose from "mongoose";
import { requireConfig } from "../config.js";
import { connectDb } from "../db.js";
import { Product } from "../models/Product.js";

const DEFAULTS = [
  {
    slug: "masala", name: "Masala", line: "the spicy one",
    desc: "Big spice, bigger crunch. Red chilli and warm spices roasted right into the dough.",
    color: "#C33130", notes: ["Red chilli", "Cumin", "Whole wheat"], pair: "Masala chai",
    pouch: "/images/products/masala-pouch.webp", disc: "/images/products/masala-khakhra.webp", doodle: "chilli",
  },
  {
    slug: "methi", name: "Methi", line: "the herby one",
    desc: "Earthy and full of fenugreek leaves. The one everyone reaches for first.",
    color: "#2F7A32", notes: ["Fenugreek leaves", "Rock salt", "Whole wheat"], pair: "Morning tea",
    pouch: "/images/products/methi-pouch.webp", disc: "/images/products/methi-khakhra.webp", doodle: "leaf",
  },
  {
    slug: "jeera", name: "Jeera", line: "the toasty one",
    desc: "A little cumin, a lot of character. Warm, nutty and easy on the stomach.",
    color: "#A55D06", notes: ["Roasted cumin", "Black pepper", "Whole wheat"], pair: "Evening chai",
    pouch: "/images/products/jeera-pouch.webp", disc: "/images/products/jeera-khakhra.webp", doodle: "seed",
  },
  {
    slug: "lasan", name: "Lasan", line: "the garlicky one",
    desc: "A bold roasted garlic hit in every bite. Made for people who like it loud.",
    color: "#B5400F", notes: ["Roasted garlic", "Chilli", "Whole wheat"], pair: "Friends over",
    pouch: "/images/products/lasun-pouch.webp", disc: "/images/products/lasan-khakhra.webp", doodle: "garlic",
  },
  {
    slug: "plain", name: "Plain", line: "the classic one",
    desc: "Pure, simple and timeless. Great on its own, better with pickle or butter.",
    color: "#8C5A1E", notes: ["Whole wheat", "Rock salt", "Nothing else"], pair: "Pickle",
    pouch: "/images/products/plain-pouch.webp", disc: "/images/products/plain-khakhra.webp", doodle: "wheat",
  },
];

try {
  requireConfig("mongoUri");
  await connectDb();
  if (await Product.countDocuments()) {
    console.log("Products already exist in the database. Nothing was added.");
  } else {
    await Product.insertMany(DEFAULTS.map((p, order) => ({ ...p, order })));
    console.log(`Added ${DEFAULTS.length} products to the database.`);
  }
} catch (err) {
  console.error(`\n${err.message}\n`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
