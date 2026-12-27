import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";

const res = "android/app/src/main/res";
const fox = readFileSync("public/fox.svg", "utf8")
  .replace(/^.*?<rect[^>]+\/>/s, "").replace("</svg>", "");

function render(path, size, scale = 1, background = '<rect width="100" height="100" fill="#ffedc5"/>') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
    ${background}<g transform="translate(50 50) scale(${scale}) translate(-50 -47)">${fox}</g></svg>`;
  writeFileSync(path, new Resvg(svg).render().asPng());
}

render("public/apple-touch-icon.png", 180);
for (const size of [192, 512]) render(`public/icon-${size}.png`, size);
for (const [density, factor] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  const prefix = `${res}/mipmap-${density}/ic_launcher`;
  render(prefix + ".png", 48 * factor, 0.8);
  render(prefix + "_round.png", 48 * factor, 0.8, '<circle cx="50" cy="50" r="50" fill="#ffedc5"/>');
  render(prefix + "_foreground.png", 108 * factor, 0.54, "");
}
for (const dir of readdirSync(res)) {
  if (dir === "drawable" || /^drawable-(land|port)-/.test(dir))
    render(`${res}/${dir}/splash.png`, 512, 0.32);
}
