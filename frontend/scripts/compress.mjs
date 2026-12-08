import sharp from "sharp";
import { readdir, readFile, writeFile } from "fs/promises";

for (const dir of ["public/images/products", "public/images/story-plates"]) {
  for (const f of await readdir(dir)) {
    if (!f.endsWith(".webp")) continue;
    const path = `${dir}/${f}`;
    const before = await readFile(path);
    const out = await sharp(before).webp({ quality: 85, alphaQuality: 100 }).toBuffer();
    await writeFile(path, out);
    console.log(`${path}: ${(before.length / 1024).toFixed(0)} KB -> ${(out.length / 1024).toFixed(0)} KB`);
  }
}

