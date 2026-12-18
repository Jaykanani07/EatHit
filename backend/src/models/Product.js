import mongoose from "mongoose";

export const DOODLES = ["chilli", "leaf", "seed", "garlic", "wheat"];

/* One product = one flavour in the products notebook (two notebook pages).
   `order` is its place in the notebook: 0 is the first flavour (pages 3-4), 1 the
   second (pages 5-6) and so on. It is always kept as 0..n-1 with no gaps. */
const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 40 },
    line: { type: String, required: true, trim: true, maxlength: 60 },
    desc: { type: String, required: true, trim: true, maxlength: 300 },
    color: { type: String, required: true, match: /^#[0-9a-fA-F]{6}$/ },
    notes: { type: [{ type: String, trim: true, maxlength: 40 }], default: [] },
    pair: { type: String, required: true, trim: true, maxlength: 40 },
    pouch: { type: String, required: true },
    disc: { type: String, required: true },
    doodle: { type: String, enum: DOODLES, required: true },
    order: { type: Number, required: true, index: true },
  },
  { timestamps: true },
);

export const Product = mongoose.model("Product", productSchema);
