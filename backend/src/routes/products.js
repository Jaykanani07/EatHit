import { Router } from "express";
import { Product, DOODLES } from "../models/Product.js";
import { requireAdmin } from "../middleware/auth.js";
import { productImages, removeUploadedFile } from "../middleware/upload.js";
import { compactOrder, listProducts, placeProduct, publicProduct, uniqueSlug } from "../utils/products.js";

/* Public: the products shown in the /products notebook, in notebook order. */
export const publicRouter = Router();

publicRouter.get("/", async (_req, res, next) => {
  try {
    res.json({ products: await listProducts() });
  } catch (err) {
    next(err);
  }
});

/* Admin only: add, change, move and remove notebook products. */
export const adminRouter = Router();
adminRouter.use(requireAdmin);

adminRouter.get("/stats", async (_req, res, next) => {
  try {
    const products = await listProducts();
    const latest = await Product.findOne().sort({ updatedAt: -1 }).select("name updatedAt");
    res.json({
      productCount: products.length,
      notebookPages: products.length * 2 + 4,
      lastChange: latest ? { name: latest.name, at: latest.updatedAt } : null,
      products,
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.get("/products", async (_req, res, next) => {
  try {
    res.json({ products: await listProducts() });
  } catch (err) {
    next(err);
  }
});

class InputError extends Error {}

/* Reads and checks the text fields sent from the admin form. */
function readFields(body) {
  const text = (key, max) => {
    const v = String(body[key] ?? "").trim();
    if (!v) throw new InputError(`"${key}" is required.`);
    if (v.length > max) throw new InputError(`"${key}" must be at most ${max} characters.`);
    return v;
  };

  let notes = body.notes;
  if (typeof notes === "string") {
    try {
      notes = JSON.parse(notes);
    } catch {
      notes = [notes];
    }
  }
  if (!Array.isArray(notes)) notes = [];
  notes = notes.map((n) => String(n).trim()).filter(Boolean);
  if (notes.length < 1 || notes.length > 6) throw new InputError("Add between 1 and 6 ingredient pills.");
  if (notes.some((n) => n.length > 40)) throw new InputError("Each ingredient pill must be at most 40 characters.");

  const color = text("color", 7);
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) throw new InputError("Pick a valid page colour.");

  const doodle = text("doodle", 10);
  if (!DOODLES.includes(doodle)) throw new InputError("Pick one of the doodles.");

  return {
    name: text("name", 40),
    line: text("line", 60),
    desc: text("desc", 300),
    pair: text("pair", 40),
    color,
    doodle,
    notes,
  };
}

const position = (body) => {
  const n = Number(body.position);
  return Number.isFinite(n) && n >= 1 ? Math.trunc(n) : null;
};

/* On a failed request, throw away any image the upload step already saved. */
const discardUploads = (files) =>
  Object.values(files || {}).flat().forEach((f) => removeUploadedFile(`/uploads/${f.filename}`));

adminRouter.post("/products", productImages, async (req, res, next) => {
  try {
    const fields = readFields(req.body);
    const pouch = req.files?.pouch?.[0];
    const disc = req.files?.disc?.[0];
    if (!pouch || !disc) throw new InputError("Upload both the pack image and the khakhra image.");

    const count = await Product.countDocuments();
    const product = await Product.create({
      ...fields,
      slug: await uniqueSlug(fields.name),
      pouch: `/uploads/${pouch.filename}`,
      disc: `/uploads/${disc.filename}`,
      order: count,
    });
    await placeProduct(product._id, position(req.body) ?? count + 1);

    res.status(201).json({ products: await listProducts() });
  } catch (err) {
    discardUploads(req.files);
    next(err);
  }
});

adminRouter.put("/products/:id", productImages, async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) throw Object.assign(new InputError("That product no longer exists."), { status: 404 });

    const fields = readFields(req.body);
    const oldPaths = [];
    Object.assign(product, fields);
    for (const key of ["pouch", "disc"]) {
      const file = req.files?.[key]?.[0];
      if (file) {
        oldPaths.push(product[key]);
        product[key] = `/uploads/${file.filename}`;
      }
    }
    await product.save();
    oldPaths.forEach(removeUploadedFile);

    const to = position(req.body);
    if (to) await placeProduct(product._id, to);

    res.json({ products: await listProducts() });
  } catch (err) {
    discardUploads(req.files);
    next(err);
  }
});

/* Removing a product only takes its two pages out of the notebook. Later flavours move up. */
adminRouter.delete("/products/:id", async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw Object.assign(new InputError("That product no longer exists."), { status: 404 });
    removeUploadedFile(product.pouch);
    removeUploadedFile(product.disc);
    await compactOrder();
    res.json({ products: await listProducts() });
  } catch (err) {
    next(err);
  }
});

export { InputError, publicProduct };
