import sharp from "sharp";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

const SRC_DIR = "public/images/finale";
const OUT_DIR = "public/images/finale/baked";
const PAD = 0.25; // 25% transparent margin on each side -> 1.5x total dimensions

async function padImage(buf) {
  const meta = await sharp(buf).metadata();
  const w = meta.width;
  const h = meta.height;
  const px = Math.round(w * PAD);
  const py = Math.round(h * PAD);
  const padded = await sharp(buf)
    .ensureAlpha()
    .extend({
      top: py,
      bottom: py,
      left: px,
      right: px,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .toBuffer();
  return { padded, w: w + px * 2, h: h + py * 2, origW: w };
}

async function makeShadow(padded, w, h, { r, g, b, alpha, sigma, offsetY }) {
  const alphaBuf = await sharp(padded).extractChannel("alpha").toBuffer();
  // Create solid color + extracted alpha
  const colored = await sharp({
    create: { width: w, height: h, channels: 3, background: { r, g, b } },
  })
    .joinChannel(alphaBuf)
    .png()
    .toBuffer();

  const blurred = await sharp(colored)
    .blur(sigma)
    .ensureAlpha()
    .toBuffer();

  // Scale alpha channel by desired shadow opacity
  const { data, info } = await sharp(blurred).raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) {
    data[i] = Math.round(data[i] * alpha);
  }
  const shadowBuf = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();

  // Shift shadow down by offsetY (clamp inside padded canvas)
  return { input: shadowBuf, top: Math.round(offsetY), left: 0 };
}

async function bake(name, depth) {
  const isPouch = name.startsWith("pouch-");
  const raw = await readFile(path.join(SRC_DIR, `${name}.webp`));
  const { padded, w, h, origW } = await padImage(raw);

  let out;
  if (depth === "far") {
    const scale = origW / 70;
    out = await sharp(padded)
      .blur(Math.max(0.3, 1.8 * scale * 0.55))
      .modulate({ brightness: 0.88 })
      .webp({ quality: 82, alphaQuality: 95 })
      .toBuffer();
  } else if (depth === "mid") {
    const refSize = isPouch ? 138 : 126;
    const scale = origW / refSize;
    const shadows = isPouch
      ? [
          await makeShadow(padded, w, h, {
            r: 40, g: 2, b: 2, alpha: 0.6,
            sigma: 14 * scale, offsetY: 16 * scale,
          }),
          await makeShadow(padded, w, h, {
            r: 40, g: 2, b: 2, alpha: 0.35,
            sigma: 5 * scale, offsetY: 4 * scale,
          }),
        ]
      : [
          await makeShadow(padded, w, h, {
            r: 50, g: 4, b: 4, alpha: 0.45,
            sigma: 10 * scale, offsetY: 12 * scale,
          }),
        ];

    out = await sharp({
      create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([...shadows, { input: padded, top: 0, left: 0 }])
      .webp({ quality: 82, alphaQuality: 95 })
      .toBuffer();
  } else {
    // near
    const refSize = isPouch ? 172 : 190;
    const scale = origW / refSize;
    const blurredFg = await sharp(padded).blur(Math.max(0.3, 2.2 * scale * 0.6)).toBuffer();
    const shadow = await makeShadow(blurredFg, w, h, {
      r: 50, g: 4, b: 4, alpha: 0.6,
      sigma: 15 * scale, offsetY: 20 * scale,
    });
    out = await sharp({
      create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([shadow, { input: blurredFg, top: 0, left: 0 }])
      .webp({ quality: 82, alphaQuality: 95 })
      .toBuffer();
  }

  const outPath = path.join(OUT_DIR, `${depth}-${name}.webp`);
  await writeFile(outPath, out);
  console.log(`baked ${outPath} (${(out.length / 1024).toFixed(1)} KB)`);
}

await mkdir(OUT_DIR, { recursive: true });

const jobs = [
  ["disc-masala", "far"],
  ["disc-methi", "far"],
  ["disc-jeera", "far"],
  ["disc-plain", "far"],
  ["disc-lasun", "far"],
  ["pouch-masala", "far"],
  ["pouch-plain", "far"],
  ["pouch-masala", "mid"],
  ["pouch-methi", "mid"],
  ["pouch-plain", "mid"],
  ["pouch-jeera", "mid"],
  ["pouch-lasun", "mid"],
  ["disc-masala", "mid"],
  ["disc-methi", "mid"],
  ["disc-plain", "mid"],
  ["disc-jeera", "mid"],
  ["disc-lasun", "mid"],
  ["disc-jeera", "near"],
  ["pouch-methi", "near"],
  ["disc-masala", "near"],
  ["pouch-lasun", "near"],
];

for (const [name, depth] of jobs) {
  await bake(name, depth);
}

