// Regenerates every favicon / app icon / share image from lib/brand-mark.ts.
// Usage: npm run icons   (Node 22.18+ runs the .ts import directly)
import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { BRAND_COLORS as C, BRAND_MARK_PATHS as P, BRAND_MARK_VIEWBOX } from "../lib/brand-mark.ts";

const [vx, vy, vw, vh] = BRAND_MARK_VIEWBOX.split(" ").map(Number);

const mark = (stem, nib) => `
  <path fill="${stem}" d="${P.leftStem}"/>
  <path fill="${C.amber}" d="${P.rightStem}"/>
  <path fill="${nib}" fill-rule="evenodd" d="${P.nib}"/>
  <path fill="${C.orange}" d="${P.swoosh}"/>`;

/** Places the mark in a box of `width`, centred on (cx, cy). */
const placed = (cx, cy, width, stem, nib) => {
  const s = width / vw;
  return `<g transform="translate(${cx - width / 2 - vx * s} ${cy - (vh * s) / 2 - vy * s}) scale(${s})">${mark(stem, nib)}</g>`;
};

const tile = ({ radius, scale }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#14305C"/><stop offset=".6" stop-color="${C.navy}"/></linearGradient></defs>
  <rect width="512" height="512" rx="${radius}" fill="url(#g)"/>
  ${placed(256, 262, 512 * scale, C.white, C.amber)}
</svg>`;

const rounded = tile({ radius: 116, scale: 0.72 });
const square = tile({ radius: 0, scale: 0.66 }); // iOS rounds it itself
const maskable = tile({ radius: 0, scale: 0.54 }); // stays inside Android's safe zone
const tiny = tile({ radius: 96, scale: 0.86 }); // bigger mark so 16px stays legible

const png = (svg, size) => sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png().toBuffer();

/** ICO container holding PNG images. */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    head[at] = size;
    head[at + 1] = size;
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.data)]);
}

const share = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#14305C"/><stop offset=".65" stop-color="${C.navy}"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <path d="M0 520C300 640 800 640 1200 470V630H0Z" fill="${C.orange}"/>
  <path d="M0 560C300 660 800 660 1200 520V630H0Z" fill="#071225"/>
  ${placed(265, 275, 330, C.white, C.amber)}
  <g font-family="Segoe UI, Helvetica, Arial, sans-serif" fill="#fff">
    <text x="490" y="255" font-size="86" font-weight="700">Lawyer Diary</text>
    <text x="494" y="318" font-size="34" fill="#C9D5E8">Cases, hearings and PKR billing</text>
    <text x="494" y="364" font-size="34" fill="#C9D5E8">for advocates in Pakistan</text>
  </g>
</svg>`;

const root = new URL("../", import.meta.url);
const write = (path, data) => writeFileSync(new URL(path, root), data);

write("app/icon.svg", rounded);
write("public/logo.svg", rounded);
write(
  "public/logo-mark.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BRAND_MARK_VIEWBOX}">${mark(C.navy, C.navy)}</svg>`,
);
write("app/apple-icon.png", await png(square, 180));
write("public/icons/icon-192.png", await png(rounded, 192));
write("public/icons/icon-512.png", await png(rounded, 512));
write("public/icons/maskable-512.png", await png(maskable, 512));
write("public/favicon-16x16.png", await png(tiny, 16));
write("public/favicon-32x32.png", await png(tiny, 32));
write(
  "app/favicon.ico",
  ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(tiny, size) })))),
);
write("public/og-image.png", await sharp(Buffer.from(share)).png({ palette: true }).toBuffer());
console.log("Icons written.");
