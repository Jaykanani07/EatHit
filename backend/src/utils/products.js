import { Product } from "../models/Product.js";
import { config } from "../config.js";

/* What the website and the admin panel receive for one product.
   Uploaded images come back as full addresses; the images that ship with the
   website ("/images/...") stay as they are and are served by the frontend. */
export function publicProduct(doc, index) {
  const abs = (p) => (p.startsWith("/uploads/") ? `${config.publicUrl}${p}` : p);
  return {
    id: doc.slug,
    _id: String(doc._id),
    name: doc.name,
    line: doc.line,
    desc: doc.desc,
    color: doc.color,
    notes: doc.notes,
    pair: doc.pair,
    pouch: abs(doc.pouch),
    disc: abs(doc.disc),
    doodle: doc.doodle,
    position: index + 1,
  };
}

export async function listProducts() {
  const docs = await Product.find().sort({ order: 1, createdAt: 1 });
  return docs.map(publicProduct);
}

/* Moves one product to a place in the notebook (1 = first flavour, pages 3-4).
   Everything from that place onwards shifts down one flavour (two pages), and the
   order numbers are rewritten as 0..n-1 so there are never gaps or duplicates. */
export async function placeProduct(productId, position) {
  const others = await Product.find({ _id: { $ne: productId } }).sort({ order: 1, createdAt: 1 }).select("_id");
  const index = Math.min(Math.max(Math.trunc(position) - 1, 0), others.length);
  const ids = others.map((d) => d._id);
  ids.splice(index, 0, productId);
  await Product.bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: i } } } })));
}

/* Closes the gap left after a product is removed. */
export async function compactOrder() {
  const docs = await Product.find().sort({ order: 1, createdAt: 1 }).select("_id");
  if (!docs.length) return;
  await Product.bulkWrite(docs.map((d, i) => ({ updateOne: { filter: { _id: d._id }, update: { $set: { order: i } } } })));
}

export async function uniqueSlug(name) {
  const base =
    String(name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "product";
  let slug = base;
  for (let n = 2; await Product.exists({ slug }); n += 1) slug = `${base}-${n}`;
  return slug;
}
