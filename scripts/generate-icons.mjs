// Genera los iconos PNG/ICO de la app a partir de los SVG en public/icons.
// Uso: npm run icons
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const icon = await readFile("public/icons/icon.svg");
const maskable = await readFile("public/icons/maskable.svg");

const png = (svg, size) => sharp(svg, { density: 384 }).resize(size, size).png().toBuffer();

await writeFile("public/icons/icon-192.png", await png(icon, 192));
await writeFile("public/icons/icon-512.png", await png(icon, 512));
await writeFile("public/icons/maskable-512.png", await png(maskable, 512));
await writeFile("src/app/apple-icon.png", await png(maskable, 180));
await writeFile("src/app/icon.svg", icon);

// favicon.ico con imágenes PNG embebidas (16, 32 y 48 px)
const tamanos = [16, 32, 48];
const imagenes = await Promise.all(tamanos.map((s) => png(icon, s)));
const cabecera = Buffer.alloc(6);
cabecera.writeUInt16LE(0, 0);
cabecera.writeUInt16LE(1, 2);
cabecera.writeUInt16LE(tamanos.length, 4);
let offset = 6 + 16 * tamanos.length;
const entradas = tamanos.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0);
  e.writeUInt8(s, 1);
  e.writeUInt8(0, 2);
  e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(imagenes[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += imagenes[i].length;
  return e;
});
await writeFile("src/app/favicon.ico", Buffer.concat([cabecera, ...entradas, ...imagenes]));

console.log("Iconos generados ✔");
