import { copyFileSync } from "node:fs";
for (const f of ["leaflet.js", "leaflet.css", "../LICENSE"])
  copyFileSync(
    "node_modules/leaflet/dist/" + f,
    "public/" + (f.startsWith(".") ? "leaflet-LICENSE.txt" : f),
  );
import { readFileSync, writeFileSync } from "node:fs";
const icons =
  "wheat layers files waves route tree-pine flame land-plot square-dashed scan plus minus arrow-up-right chevron-right x arrow-left download info map search leaf navigation map-pin list-filter crosshair chevron-down".split(
    " ",
  );
let sprite = icons
  .map(
    (n) =>
      '<symbol id="' +
      n +
      '" viewBox="0 0 24 24">' +
      readFileSync("node_modules/lucide-static/icons/" + n + ".svg", "utf8")
        .split(/<svg[^>]*>/)[1]
        .split("</svg>")[0] +
      "</symbol>",
  )
  .join("");
writeFileSync(
  "public/icons.svg",
  '<svg xmlns="http://www.w3.org/2000/svg">' + sprite + "</svg>",
);
copyFileSync("node_modules/lucide-static/LICENSE", "public/icons-LICENSE.txt");
