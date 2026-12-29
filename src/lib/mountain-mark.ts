// The Mountain logo mark, traced from the app icon on a 512×512 grid. One source
// for both the flat SVG (nav, footer, CTA) and the extruded 3D mark in the hero.
type Point = readonly [x: number, y: number];

export const markOutline: readonly Point[] = [
  [147.5, 69], [228, 255], [256, 225], [284, 255], [364.5, 69], [445, 254],
  [472, 225], [501, 440], [448, 293], [427, 317], [364.5, 181], [301, 317],
  [281, 293], [256, 348], [231, 293], [211, 317], [147.5, 181], [85, 317],
  [64, 293], [11, 440], [40, 225], [67, 254],
];

/** The snow on each summit. Cut out of the outline, then filled separately. */
export const markCaps: readonly (readonly Point[])[] = [
  [[147.5, 103], [175, 167], [147.5, 139], [120, 167]],
  [[364.5, 103], [392, 167], [364.5, 139], [337, 167]],
];

const toPath = (points: readonly Point[]) => `M${points.map((p) => p.join(" ")).join("L")}Z`;

export const markPath = [markOutline, ...markCaps].map(toPath).join("");
export const markViewBox = "0 60 512 390";
