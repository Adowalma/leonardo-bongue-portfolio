/* Gera versões WebP (640 px e até 1600 px) de todas as fotografias em assets/images
   e o ficheiro js/image-data.js com as dimensões (evita saltos de layout).

   Uso:  npm install   &&   npm run images
   Corre de novo sempre que acrescentares ou trocares fotografias. */

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const root = path.join(__dirname, "..");
const imagesDir = path.join(root, "assets", "images");
const sizes = {};

async function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (/\.jpe?g$/i.test(entry.name)) await convert(full);
  }
}

async function convert(file) {
  const base = file.replace(/\.jpe?g$/i, "");
  const key = path.relative(imagesDir, base).split(path.sep).join("/");
  const meta = await sharp(file).metadata();
  const width = Math.min(meta.width, 1600);
  const height = Math.round((meta.height * width) / meta.width);
  sizes[key] = [width, height];

  await sharp(file).resize({ width, withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toFile(`${base}.webp`);
  if (meta.width > 640) {
    await sharp(file).resize({ width: 640 }).webp({ quality: 74, effort: 5 }).toFile(`${base}-640.webp`);
  }
}

walk(imagesDir).then(() => {
  const sorted = Object.fromEntries(Object.entries(sizes).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(
    path.join(root, "js", "image-data.js"),
    `/* Gerado por scripts/optimize-images.js — não editar à mão. */\nwindow.IMAGE_SIZES = ${JSON.stringify(sorted)};\n`,
  );
  console.log(`${Object.keys(sizes).length} imagens processadas.`);
});
