// THE WORLD, Saturday 28 November 2026.
// Builds a one page newspaper SVG from stories.ts and copies the approved
// render (entry.png) into the output directory. No network, no subprocess,
// no timestamps, no randomness: the output is fully deterministic.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  leads,
  illustrations,
  briefs,
  numbersToday,
  timeline,
  excluded,
  notYet,
  type Confidence,
  type Story,
} from "./stories.ts";

const INK = "#111111";
const PAPER = "#f7f1e3";
const RED = "#b91c1c";
const GREY = "#444444";
const BODY = "#333333";
const PALE_LINE = "#c9bfa5";
const FAINT_LINE = "#ddd3b8";
const SERIF = "Liberation Serif, DejaVu Serif, Georgia, serif";
const SANS = "Liberation Sans, DejaVu Sans, Arial, sans-serif";

const CONFIDENCE_COLOUR: Record<Confidence, string> = {
  OFFICIAL: "#166534",
  CONFIRMED: "#1e40af",
  REPORTED: "#92400e",
  CLAIM: "#991b1b",
};

// ---------------------------------------------------------------- helpers

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Numbers are written exactly as JavaScript renders them, no rounding.
function num(n: number): string {
  return String(n);
}

// One decimal place, kept as written (used for the EU star ring).
function oneDecimal(n: number): string {
  return (Math.round(n * 10) / 10).toFixed(1);
}

// Average glyph width as a fraction of the font size.
function glyphWidth(size: number, bold: boolean, serif: boolean): number {
  if (serif) return size * (bold ? 0.54 : 0.5);
  return size * (bold ? 0.56 : 0.51);
}

// Wrap text to at most maxLines lines that fit maxWidth. A word longer than
// one line is chopped into line sized pieces.
function wrapText(
  text: string,
  maxWidth: number,
  size: number,
  bold: boolean,
  serif: boolean,
  maxLines: number,
): string[] {
  const maxChars = Math.max(8, Math.floor(maxWidth / glyphWidth(size, bold, serif)));
  const lines: string[] = [];
  let current = "";
  const pushLine = (line: string) => {
    if (lines.length < maxLines) lines.push(line);
  };
  for (const word of text.split(" ")) {
    if (word.length > maxChars) {
      if (current) {
        pushLine(current);
        current = "";
      }
      for (let i = 0; i < word.length; i += maxChars) {
        pushLine(word.slice(i, i + maxChars));
      }
      continue;
    }
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += " " + word;
    } else {
      pushLine(current);
      current = word;
    }
  }
  if (current) pushLine(current);
  return lines;
}

// Cut a single line down so it fits maxWidth, ending with an ellipsis.
function truncateLine(
  text: string,
  maxWidth: number,
  size: number,
  bold: boolean,
  serif: boolean,
): string {
  const maxChars = Math.max(8, Math.floor(maxWidth / glyphWidth(size, bold, serif)));
  if (text.length <= maxChars) return text;
  return text.slice(0, Math.max(8, maxChars - 1)) + "…";
}

interface TextOpts {
  bold?: boolean;
  serif?: boolean;
  fill?: string;
  anchor?: "start" | "middle" | "end";
  noAnchor?: boolean;
  spacing?: number;
}

function textEl(
  x: number,
  y: number,
  content: string,
  size: number,
  opts: TextOpts = {},
): string {
  const family = opts.serif === false ? SANS : SERIF;
  const weight = opts.bold ? "bold" : "normal";
  const fill = opts.fill ?? INK;
  let attrs =
    `x="${num(x)}" y="${num(y)}" font-family="${family}" font-size="${num(size)}"` +
    ` font-weight="${weight}" fill="${fill}"`;
  if (!opts.noAnchor) attrs += ` text-anchor="${opts.anchor ?? "start"}"`;
  if (opts.spacing !== undefined) attrs += ` letter-spacing="${num(opts.spacing)}"`;
  return `<text ${attrs}>${esc(content)}</text>`;
}

function linesEl(
  x: number,
  y0: number,
  lines: string[],
  dy: number,
  size: number,
  opts: TextOpts = {},
): string {
  return lines.map((line, i) => textEl(x, y0 + i * dy, line, size, opts)).join("\n");
}

function taglineOf(story: Story): string {
  return `${story.confidence}  ·  ${story.source}  ·  ${story.date}`;
}

// ------------------------------------------------------------ shape builders

function rectEl(
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke?: string,
  sw?: number,
  rx?: number,
): string {
  let s = `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"`;
  if (rx !== undefined) s += ` rx="${num(rx)}"`;
  s += ` fill="${fill}"`;
  if (stroke !== undefined) s += ` stroke="${stroke}"`;
  if (sw !== undefined) s += ` stroke-width="${num(sw)}"`;
  return s + "/>";
}

function circleEl(
  cx: number,
  cy: number,
  r: number,
  fill: string,
  stroke?: string,
  sw?: number,
): string {
  let s = `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}" fill="${fill}"`;
  if (stroke !== undefined) s += ` stroke="${stroke}"`;
  if (sw !== undefined) s += ` stroke-width="${num(sw)}"`;
  return s + "/>";
}

function ellipseEl(cx: number, cy: number, rx: number, ry: number, fill: string): string {
  return `<ellipse cx="${num(cx)}" cy="${num(cy)}" rx="${num(rx)}" ry="${num(ry)}" fill="${fill}"/>`;
}

function polygonEl(points: Array<[number, number]>, fill: string): string {
  const pts = points.map(([px, py]) => `${num(px)},${num(py)}`).join(" ");
  return `<polygon points="${pts}" fill="${fill}"/>`;
}

function lineEl(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  stroke?: string,
  sw?: number,
): string {
  let s = `<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}"`;
  if (stroke !== undefined) s += ` stroke="${stroke}"`;
  if (sw !== undefined) s += ` stroke-width="${num(sw)}"`;
  return s + "/>";
}

function pathEl(d: string, fill: string, stroke?: string, sw?: number): string {
  let s = `<path d="${d}"`;
  if (stroke !== undefined) s += ` stroke="${stroke}"`;
  if (sw !== undefined) s += ` stroke-width="${num(sw)}"`;
  s += ` fill="${fill}"`;
  return s + "/>";
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Absolute point from box fractions.
function px(b: Box, fx: number): number {
  return b.x + fx * b.w;
}
function py(b: Box, fy: number): number {
  return b.y + fy * b.h;
}

// A scene returns its lines: the first line is flush, the rest are indented
// by two spaces. joinScene applies that layout.
function joinScene(lines: string[]): string {
  return lines.join("\n  ");
}

// ------------------------------------------------------------------- scenes

function sceneStorm(b: Box): string {
  const rain =
    `<g stroke="#9fc3e8" stroke-width="2">` +
    lineEl(px(b, 0.2), py(b, 0.5), px(b, 0.16), py(b, 0.66)) +
    lineEl(px(b, 0.72), py(b, 0.48), px(b, 0.68), py(b, 0.64)) +
    lineEl(px(b, 0.85), py(b, 0.55), px(b, 0.82), py(b, 0.7)) +
    `</g>`;
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#1f3a5f"),
    ellipseEl(px(b, 0.3), py(b, 0.28), 0.26 * b.w, 0.16 * b.h, "#5b6b7a"),
    ellipseEl(px(b, 0.62), py(b, 0.22), 0.24 * b.w, 0.15 * b.h, "#7a8a99"),
    polygonEl(
      [
        [px(b, 0.45), py(b, 0.4)],
        [px(b, 0.38), py(b, 0.62)],
        [px(b, 0.46), py(b, 0.62)],
        [px(b, 0.4), py(b, 0.82)],
        [px(b, 0.55), py(b, 0.55)],
        [px(b, 0.47), py(b, 0.55)],
        [px(b, 0.54), py(b, 0.4)],
      ],
      "#f2c14e",
    ),
    rain,
    ellipseEl(px(b, 0.78), py(b, 0.78), 0.16 * b.w, 0.1 * b.h, "#d94f3d") +
      rectEl(px(b, 0.74), py(b, 0.86), 0.08 * b.w, 0.1 * b.h, "#7a2e22"),
    rectEl(px(b, 0.06), py(b, 0.72), 0.1 * b.w, 0.24 * b.h, "#0e1a2b") +
      rectEl(px(b, 0.2), py(b, 0.66), 0.09 * b.w, 0.3 * b.h, "#0e1a2b"),
  ];
  return joinScene(lines);
}

function sceneMissiles(b: Box): string {
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#232a35"),
    circleEl(px(b, 0.2), py(b, 0.25), 3, "#f7f1e3") +
      circleEl(px(b, 0.55), py(b, 0.15), 2, "#f7f1e3") +
      circleEl(px(b, 0.8), py(b, 0.3), 3, "#f7f1e3"),
    pathEl(
      `M ${num(px(b, 0.1))} ${num(py(b, 0.85))} Q ${num(px(b, 0.45))} ${num(py(b, 0.35))} ${num(px(b, 0.78))} ${num(py(b, 0.3))}`,
      "none",
      "#f2c14e",
      3,
    ),
    polygonEl(
      [
        [px(b, 0.72), py(b, 0.22)],
        [px(b, 0.86), py(b, 0.3)],
        [px(b, 0.74), py(b, 0.38)],
      ],
      "#e8e8e8",
    ),
    circleEl(px(b, 0.86), py(b, 0.3), 7, "#f97316") +
      circleEl(px(b, 0.86), py(b, 0.3), 3, "#fde68a"),
    circleEl(px(b, 0.18), py(b, 0.78), 10, "#f97316") +
      circleEl(px(b, 0.18), py(b, 0.78), 5, "#fde68a"),
    rectEl(b.x, py(b, 0.88), b.w, 0.12 * b.h, "#3f4a3a"),
  ];
  return joinScene(lines);
}

function sceneEurope(b: Box): string {
  const cx = b.x + 0.5 * b.w;
  const cy = b.y + 0.5 * b.h;
  let stars = "";
  for (let i = 0; i < 12; i++) {
    const angle = ((i / 12) * 360 - 90) * (Math.PI / 180);
    const sx = cx + Math.cos(angle) * 0.36 * b.w;
    const sy = cy + Math.sin(angle) * 0.36 * b.h;
    stars += `<circle cx="${oneDecimal(sx)}" cy="${oneDecimal(sy)}" r="3" fill="#f2c14e"/>`;
  }
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#1e3a8a") + stars,
    rectEl(px(b, 0.32), py(b, 0.55), 0.36 * b.w, 0.3 * b.h, "#f7f1e3"),
    polygonEl(
      [
        [px(b, 0.3), py(b, 0.55)],
        [px(b, 0.5), py(b, 0.38)],
        [px(b, 0.7), py(b, 0.55)],
      ],
      "#b91c1c",
    ),
    textEl(px(b, 0.5), py(b, 0.8), "45", Math.round(b.h * 0.22), {
      bold: true,
      serif: true,
      fill: INK,
      anchor: "middle",
    }),
  ];
  return joinScene(lines);
}

function sceneCloudHack(b: Box): string {
  const bareCircle = (cx: number, cy: number, r: number): string =>
    `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}"/>`;
  const dots =
    `<g fill="#38bdf8">` +
    bareCircle(px(b, 0.16), py(b, 0.62), 2) +
    bareCircle(px(b, 0.46), py(b, 0.62), 2) +
    bareCircle(px(b, 0.76), py(b, 0.62), 2) +
    `</g>`;
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#0f2a43"),
    rectEl(px(b, 0.1), py(b, 0.55), 0.2 * b.w, 0.35 * b.h, "#334155") +
      rectEl(px(b, 0.4), py(b, 0.55), 0.2 * b.w, 0.35 * b.h, "#334155") +
      rectEl(px(b, 0.7), py(b, 0.55), 0.2 * b.w, 0.35 * b.h, "#334155"),
    dots,
    ellipseEl(px(b, 0.5), py(b, 0.32), 0.32 * b.w, 0.2 * b.h, "#e8eef4"),
    polygonEl(
      [
        [px(b, 0.5), py(b, 0.12)],
        [px(b, 0.44), py(b, 0.28)],
        [px(b, 0.52), py(b, 0.28)],
        [px(b, 0.46), py(b, 0.44)],
        [px(b, 0.58), py(b, 0.24)],
        [px(b, 0.52), py(b, 0.24)],
        [px(b, 0.58), py(b, 0.12)],
      ],
      "#dc2626",
    ),
    rectEl(px(b, 0.62), py(b, 0.55), 0.16 * b.w, 0.2 * b.h, "#f2c14e", undefined, undefined, 2),
  ];
  return joinScene(lines);
}

function sceneIraq(b: Box): string {
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#e8d9a8"),
    circleEl(px(b, 0.8), py(b, 0.22), 0.14 * b.h, "#f97316"),
    lineEl(px(b, 0.2), py(b, 0.75), px(b, 0.45), py(b, 0.35), "#5b4636", 4),
    lineEl(px(b, 0.45), py(b, 0.35), px(b, 0.7), py(b, 0.6), "#5b4636", 4),
    circleEl(px(b, 0.45), py(b, 0.35), 5, "#5b4636"),
    rectEl(px(b, 0.15), py(b, 0.75), 0.14 * b.w, 0.18 * b.h, "#5b4636"),
    rectEl(px(b, 0.62), py(b, 0.6), 0.16 * b.w, 0.33 * b.h, "#7a2e22"),
    rectEl(b.x, py(b, 0.88), b.w, 0.12 * b.h, "#b08954"),
  ];
  return joinScene(lines);
}

function sceneBridge(b: Box): string {
  let ships = "";
  for (let i = 0; i < 4; i++) {
    const sx = b.x + b.w * (0.08 + i * 0.22);
    ships +=
      polygonEl(
        [
          [sx, py(b, 0.55)],
          [sx + 0.18 * b.w, py(b, 0.55)],
          [sx + 0.15 * b.w, py(b, 0.72)],
          [sx + 0.03 * b.w, py(b, 0.72)],
        ],
        "#374151",
      ) + rectEl(sx + 0.05 * b.w, py(b, 0.42), 0.08 * b.w, 0.13 * b.h, "#6b7280");
  }
  // A wave is one q hump followed by t humps: four humps on the upper line,
  // three on the lower one.
  const wavePath = (fx: number, fy: number, humps: number): string => {
    let d =
      `M ${num(px(b, fx))} ${num(py(b, fy))}` +
      ` q ${num(0.1 * b.w)} ${num(-0.08 * b.h)} ${num(0.2 * b.w)} 0`;
    for (let k = 1; k < humps; k++) d += ` t ${num(0.2 * b.w)} 0`;
    return `<path d="${d}"/>`;
  };
  const waves =
    `<g stroke="#e0f2fe" stroke-width="2" fill="none">` +
    wavePath(0.05, 0.78, 4) +
    wavePath(0.1, 0.9, 3) +
    `</g>`;
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#7dd3fc"),
    rectEl(b.x, py(b, 0.5), b.w, 0.5 * b.h, "#0369a1"),
    ships,
    rectEl(px(b, 0.05), py(b, 0.48), 0.9 * b.w, 0.07 * b.h, "#f2c14e"),
    waves,
  ];
  return joinScene(lines);
}

function sceneNewZealand(b: Box): string {
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#f1f5f9"),
    rectEl(px(b, 0.08), py(b, 0.3), 0.3 * b.w, 0.5 * b.h, "#1e40af"),
    rectEl(px(b, 0.12), py(b, 0.18), 0.22 * b.w, 0.14 * b.h, "#f7f1e3", INK, undefined, 2),
    rectEl(px(b, 0.46), py(b, 0.2), 0.46 * b.w, 0.14 * b.h, "#b91c1c"),
    rectEl(px(b, 0.46), py(b, 0.38), 0.46 * b.w, 0.14 * b.h, "#1e40af"),
    rectEl(px(b, 0.46), py(b, 0.56), 0.1 * b.w, 0.14 * b.h, "#166534"),
    textEl(px(b, 0.46), py(b, 0.16), "65", 9, { bold: true, serif: false, noAnchor: true }),
    textEl(px(b, 0.92), py(b, 0.16), "65", 9, { bold: true, serif: false, noAnchor: true }),
    textEl(px(b, 0.46), py(b, 0.85), "7 decides", 9, {
      bold: true,
      serif: false,
      fill: "#166534",
      noAnchor: true,
    }),
  ];
  return joinScene(lines);
}

function sceneFashion(b: Box): string {
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#fdf2f8"),
    pathEl(
      `M ${num(px(b, 0.22))} ${num(py(b, 0.2))}` +
        ` L ${num(px(b, 0.32))} ${num(py(b, 0.12))}` +
        ` L ${num(px(b, 0.42))} ${num(py(b, 0.2))}` +
        ` L ${num(px(b, 0.5))} ${num(py(b, 0.3))}` +
        ` L ${num(px(b, 0.5))} ${num(py(b, 0.75))}` +
        ` L ${num(px(b, 0.14))} ${num(py(b, 0.75))}` +
        ` L ${num(px(b, 0.14))} ${num(py(b, 0.3))} Z`,
      "#db2777",
    ),
    lineEl(px(b, 0.62), py(b, 0.45), px(b, 0.9), py(b, 0.45), INK, 3),
    polygonEl(
      [
        [px(b, 0.9), py(b, 0.45)],
        [px(b, 0.8), py(b, 0.35)],
        [px(b, 0.8), py(b, 0.55)],
      ],
      INK,
    ),
    rectEl(px(b, 0.68), py(b, 0.6), 0.26 * b.w, 0.3 * b.h, "#334155"),
    polygonEl(
      [
        [px(b, 0.68), py(b, 0.6)],
        [px(b, 0.76), py(b, 0.48)],
        [px(b, 0.86), py(b, 0.48)],
        [px(b, 0.94), py(b, 0.6)],
      ],
      "#475569",
    ),
    textEl(px(b, 0.62), py(b, 0.18), "$254m", 10, {
      bold: true,
      serif: false,
      fill: "#166534",
      noAnchor: true,
    }),
  ];
  return joinScene(lines);
}

function sceneAfp(b: Box): string {
  const greyLines =
    `<g stroke="#94a3b8" stroke-width="2">` +
    lineEl(px(b, 0.14), py(b, 0.45), px(b, 0.57), py(b, 0.45)) +
    lineEl(px(b, 0.14), py(b, 0.58), px(b, 0.57), py(b, 0.58)) +
    lineEl(px(b, 0.14), py(b, 0.71), px(b, 0.4), py(b, 0.71)) +
    `</g>`;
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#eef2ff"),
    rectEl(px(b, 0.08), py(b, 0.15), 0.55 * b.w, 0.7 * b.h, "#ffffff", INK),
    rectEl(px(b, 0.08), py(b, 0.15), 0.55 * b.w, 0.18 * b.h, "#1e40af"),
    greyLines,
    polygonEl(
      [
        [px(b, 0.82), py(b, 0.2)],
        [px(b, 0.66), py(b, 0.55)],
        [px(b, 0.98), py(b, 0.55)],
      ],
      "#dc2626",
    ),
    textEl(px(b, 0.82), py(b, 0.52), "!", 14, {
      bold: true,
      serif: false,
      fill: "#ffffff",
      anchor: "middle",
    }),
    lineEl(px(b, 0.7), py(b, 0.68), px(b, 0.94), py(b, 0.68), "#dc2626", 3),
  ];
  return joinScene(lines);
}

function sceneBlackFriday(b: Box): string {
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#fef3c7"),
    rectEl(px(b, 0.1), py(b, 0.35), 0.28 * b.w, 0.5 * b.h, "#dc2626"),
    rectEl(px(b, 0.42), py(b, 0.3), 0.26 * b.w, 0.55 * b.h, "#1e40af"),
    pathEl(
      `M ${num(px(b, 0.16))} ${num(py(b, 0.35))}` +
        ` q ${num(0.02 * b.w)} ${num(-0.2 * b.h)} ${num(0.08 * b.w)} 0` +
        ` q ${num(0.06 * b.w)} 0 ${num(0.08 * b.w)} 0`,
      "none",
      "#7f1d1d",
      2,
    ),
    circleEl(px(b, 0.8), py(b, 0.3), 0.2 * b.h, "#111111"),
    textEl(px(b, 0.8), py(b, 0.35), "SALE", 9, {
      bold: true,
      serif: false,
      fill: "#f7f1e3",
      anchor: "middle",
    }),
    rectEl(px(b, 0.68), py(b, 0.68), 0.26 * b.w, 0.16 * b.h, "#f2c14e"),
    textEl(px(b, 0.68), py(b, 0.62), "GIFTS", 8, { bold: true, serif: false, noAnchor: true }),
  ];
  return joinScene(lines);
}

function sceneRescue(b: Box): string {
  const bareRect = (x: number, y: number, w: number, h: number): string =>
    `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"/>`;
  const windows =
    `<g fill="#0f172a">` +
    bareRect(px(b, 0.14), py(b, 0.35), 0.1 * b.w, 0.12 * b.h) +
    bareRect(px(b, 0.28), py(b, 0.35), 0.1 * b.w, 0.12 * b.h) +
    bareRect(px(b, 0.14), py(b, 0.55), 0.1 * b.w, 0.12 * b.h) +
    bareRect(px(b, 0.28), py(b, 0.55), 0.1 * b.w, 0.12 * b.h) +
    `</g>`;
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#ecfdf5"),
    rectEl(px(b, 0.08), py(b, 0.25), 0.4 * b.w, 0.6 * b.h, "#94a3b8"),
    windows,
    rectEl(px(b, 0.58), py(b, 0.2), 0.16 * b.w, 0.45 * b.h, "#1e293b", undefined, undefined, 3),
    rectEl(px(b, 0.61), py(b, 0.26), 0.1 * b.w, 0.3 * b.h, "#38bdf8"),
    circleEl(px(b, 0.86), py(b, 0.45), 0.18 * b.h, "none", "#166534", 3),
    textEl(px(b, 0.86), py(b, 0.5), "164", 10, {
      bold: true,
      serif: false,
      fill: "#166534",
      anchor: "middle",
    }),
    textEl(px(b, 0.58), py(b, 0.85), "FREED", 8, { bold: true, serif: false, noAnchor: true }),
  ];
  return joinScene(lines);
}

function sceneSpain(b: Box): string {
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#fef9c3"),
    polygonEl(
      [
        [px(b, 0.2), py(b, 0.45)],
        [px(b, 0.38), py(b, 0.22)],
        [px(b, 0.56), py(b, 0.45)],
      ],
      "#b91c1c",
    ),
    rectEl(px(b, 0.24), py(b, 0.45), 0.28 * b.w, 0.35 * b.h, "#f2c14e"),
    rectEl(px(b, 0.34), py(b, 0.58), 0.08 * b.w, 0.22 * b.h, "#7c2d12"),
    rectEl(px(b, 0.64), py(b, 0.3), 0.26 * b.w, 0.5 * b.h, "#1e40af"),
    rectEl(px(b, 0.67), py(b, 0.38), 0.2 * b.w, 0.1 * b.h, "#f7f1e3", INK, undefined, 2),
    rectEl(px(b, 0.64), py(b, 0.3), 0.26 * b.w, 0.08 * b.h, "#b91c1c"),
    rectEl(px(b, 0.64), py(b, 0.72), 0.26 * b.w, 0.08 * b.h, "#b91c1c"),
  ];
  return joinScene(lines);
}

function sceneGaza(b: Box): string {
  const connectors =
    `<g stroke="#7c3aed" stroke-width="1.5">` +
    lineEl(px(b, 0.74), py(b, 0.16), px(b, 0.74), py(b, 0.44)) +
    lineEl(px(b, 0.6), py(b, 0.3), px(b, 0.88), py(b, 0.3)) +
    lineEl(px(b, 0.88), py(b, 0.44), px(b, 0.88), py(b, 0.66)) +
    `</g>`;
  const lines = [
    rectEl(b.x, b.y, b.w, b.h, "#f1f5f9"),
    rectEl(px(b, 0.1), py(b, 0.3), 0.42 * b.w, 0.55 * b.h, "#ffffff", INK),
    rectEl(px(b, 0.26), py(b, 0.36), 0.1 * b.w, 0.3 * b.h, "#dc2626"),
    rectEl(px(b, 0.18), py(b, 0.44), 0.26 * b.w, 0.12 * b.h, "#dc2626"),
    circleEl(px(b, 0.74), py(b, 0.3), 0.14 * b.h, "#7c3aed"),
    circleEl(px(b, 0.88), py(b, 0.55), 0.11 * b.h, "#7c3aed"),
    circleEl(px(b, 0.68), py(b, 0.68), 0.09 * b.h, "#7c3aed"),
    connectors,
    textEl(px(b, 0.1), py(b, 0.18), "413 CASES", 9, {
      bold: true,
      serif: false,
      fill: "#991b1b",
      noAnchor: true,
    }),
  ];
  return joinScene(lines);
}

const SCENES: Record<number, (b: Box) => string> = {
  1: sceneStorm,
  2: sceneMissiles,
  3: sceneEurope,
  4: sceneCloudHack,
  5: sceneIraq,
  6: sceneBridge,
  7: sceneNewZealand,
  8: sceneFashion,
  9: sceneAfp,
  10: sceneBlackFriday,
  11: sceneRescue,
  12: sceneSpain,
  13: sceneGaza,
};

function framedScene(no: number, x: number, y: number, w: number, h: number): string {
  const box: Box = { x, y, w, h };
  return SCENES[no](box) + "\n" + rectEl(x, y, w, h, "none", INK, 1);
}

// -------------------------------------------------------------------- layout

const PINS: Array<[number, number, number]> = [
  [1, 114, 934],
  [2, 201, 929],
  [3, 180, 924],
  [4, 106, 944],
  [5, 214, 940],
  [6, 278, 950],
  [7, 321, 1000],
  [8, 253, 951],
  [9, 169, 933],
  [10, 98, 935],
  [11, 238, 944],
  [12, 166, 941],
  [13, 200, 946],
];

function buildSvg(marbleBase64: string): string {
  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">`);
  parts.push(rectEl(0, 0, 1024, 1024, PAPER));
  parts.push(rectEl(10, 10, 1004, 1004, "none", INK, 2));
  parts.push(rectEl(18, 18, 988, 988, "none", INK, 0.75));

  // Masthead
  parts.push(
    textEl(512, 78, "THE WORLD", 62, { bold: true, serif: true, anchor: "middle", spacing: 6 }),
  );
  parts.push(
    textEl(512, 102, "SATURDAY 28 NOVEMBER 2026", 17, {
      bold: true,
      serif: false,
      fill: RED,
      anchor: "middle",
      spacing: 4,
    }),
  );
  parts.push(
    textEl(512, 121, "35 DATED STORIES · 9 REGIONS · ALL FROM SATURDAY 28 NOVEMBER 2026", 12, {
      bold: true,
      serif: false,
      anchor: "middle",
      spacing: 1,
    }),
  );
  parts.push(
    textEl(
      512,
      137,
      "HOW SURE   OFFICIAL on record    CONFIRMED 2 or more agencies    REPORTED one outlet    CLAIM one party claim",
      9.5,
      { serif: false, fill: GREY, anchor: "middle" },
    ),
  );
  parts.push(lineEl(24, 146, 1000, 146, INK, 2));

  // Numbers row
  const cellW = 976 / 6;
  for (let i = 0; i < numbersToday.length; i++) {
    const cx = 24 + cellW / 2 + i * cellW;
    parts.push(
      textEl(cx, 166, numbersToday[i].value, 20, {
        bold: true,
        serif: true,
        anchor: "middle",
      }),
    );
    const label = truncateLine(numbersToday[i].label, cellW - 10, 7.5, false, false);
    parts.push(
      textEl(cx, 179, label, 7.5, { serif: false, fill: GREY, anchor: "middle" }),
    );
    if (i < numbersToday.length - 1) {
      parts.push(lineEl(24 + (i + 1) * cellW, 152, 24 + (i + 1) * cellW, 182, PALE_LINE, 1));
    }
  }
  parts.push(lineEl(24, 186, 1000, 186, INK, 1));

  // Lead 1, full width
  const lead1 = leads[0];
  parts.push(framedScene(1, 24, 194, 240, 92));
  const title1 = wrapText(`1. ${lead1.title}`, 724, 19, true, true, 2);
  parts.push(linesEl(276, 214, title1, 22, 19, { bold: true, serif: true }));
  const body1 = wrapText(lead1.body, 724, 11, false, false, 2);
  parts.push(linesEl(276, 256, body1, 13, 11, { serif: false, fill: BODY }));
  parts.push(
    textEl(276, 284, taglineOf(lead1), 9, {
      bold: true,
      serif: false,
      fill: CONFIDENCE_COLOUR[lead1.confidence],
    }),
  );
  parts.push(lineEl(24, 294, 1000, 294, INK, 1));

  // Leads 2 and 3, side by side
  for (let k = 0; k < 2; k++) {
    const story = leads[k + 1];
    const bx = k === 0 ? 24 : 520;
    const tx = bx + 150;
    parts.push(framedScene(story.no, bx, 302, 140, 86));
    const title = wrapText(`${story.no}. ${story.title}`, 336, 14, true, true, 3);
    parts.push(linesEl(tx, 318, title, 16, 14, { bold: true, serif: true }));
    const body = wrapText(story.body, 336, 9.5, false, false, 3);
    parts.push(linesEl(tx, 318 + title.length * 16 + 2, body, 11.5, 9.5, { serif: false, fill: BODY }));
    parts.push(
      textEl(tx, 390, taglineOf(story), 8.5, {
        bold: true,
        serif: false,
        fill: CONFIDENCE_COLOUR[story.confidence],
      }),
    );
    if (k === 0) parts.push(lineEl(512, 302, 512, 392, PALE_LINE, 1));
  }
  parts.push(lineEl(24, 398, 1000, 398, INK, 2));

  // Illustration grid, stories 4 to 13
  for (let i = 0; i < illustrations.length; i++) {
    const story = illustrations[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bx = 24 + col * 496;
    const by = 404 + row * 64;
    const tx = bx + 102;
    parts.push(framedScene(story.no, bx, by + 3, 92, 52));
    const title = wrapText(`${story.no}. ${story.title}`, 384, 11.5, true, true, 2);
    parts.push(linesEl(tx, by + 15, title, 13, 11.5, { bold: true, serif: true }));
    const body = wrapText(story.body, 384, 9, false, false, 2);
    parts.push(linesEl(tx, by + 42, body, 10.5, 9, { serif: false, fill: BODY }));
    parts.push(
      textEl(tx, by + 61, taglineOf(story), 7.5, {
        bold: true,
        serif: false,
        fill: CONFIDENCE_COLOUR[story.confidence],
      }),
    );
    if (row < 4) parts.push(lineEl(24, by + 64, 1000, by + 64, FAINT_LINE, 1));
    if (col === 0) parts.push(lineEl(512, by, 512, by + 62, FAINT_LINE, 1));
  }
  parts.push(lineEl(24, 728, 1000, 728, INK, 2));

  // Briefs
  parts.push(
    textEl(24, 742, "THE REST OF THE DAY IN BRIEF", 12, {
      bold: true,
      serif: false,
      spacing: 1,
    }),
  );
  parts.push(
    textEl(
      1000,
      742,
      "Number colour is the HOW SURE tag: green OFFICIAL, blue CONFIRMED, amber REPORTED, red CLAIM",
      8.5,
      { serif: false, fill: GREY, anchor: "end" },
    ),
  );
  for (let i = 0; i < briefs.length; i++) {
    const story = briefs[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bx = 24 + col * 496;
    const by = 756 + row * 14;
    const full = `${story.no}. ${story.title}  ·  ${story.source}`;
    const cut = truncateLine(full, 488, 10, false, false);
    const numPart = `${story.no}.`;
    const rest = cut.slice(numPart.length);
    parts.push(
      `<text x="${num(bx)}" y="${num(by)}" font-family="${SANS}" font-size="10" fill="${INK}">` +
        `<tspan font-weight="bold" fill="${CONFIDENCE_COLOUR[story.confidence]}">${esc(numPart)}</tspan>${esc(rest)}</text>`,
    );
  }
  parts.push(lineEl(24, 902, 1000, 902, INK, 2));

  // Bottom band headings
  parts.push(
    textEl(24, 916, "WORLD MAP · PINS 1 TO 13", 11, { bold: true, serif: false, spacing: 1 }),
  );
  parts.push(
    textEl(344, 916, "THE DAY IN UTC", 11, { bold: true, serif: false, spacing: 1 }),
  );
  parts.push(
    textEl(672, 916, "DATE CHECK", 11, { bold: true, serif: false, spacing: 1 }),
  );

  // Map
  parts.push(`<defs><clipPath id="mapClip"><rect x="20" y="922" width="308" height="84"/></clipPath></defs>`);
  parts.push(
    `<image x="20" y="922" width="308" height="84" href="data:image/jpeg;base64,${marbleBase64}" preserveAspectRatio="none" clip-path="url(#mapClip)"/>`,
  );
  parts.push(rectEl(20, 922, 308, 84, "none", INK, 1));
  for (const [pinNo, pinX, pinY] of PINS) {
    parts.push(circleEl(pinX, pinY, 6.5, RED, "#ffffff", 1.5));
    parts.push(
      textEl(pinX, pinY + 3, String(pinNo), 8, {
        bold: true,
        serif: false,
        fill: "#ffffff",
        anchor: "middle",
      }),
    );
  }

  // Timeline
  for (let i = 0; i < timeline.length; i++) {
    const ty = 930 + i * 10.5;
    parts.push(textEl(344, ty, timeline[i].time, 9.5, { bold: true, serif: false, fill: RED }));
    const text = truncateLine(timeline[i].text, 272, 9.5, false, false);
    parts.push(textEl(384, ty, text, 9.5, { serif: false }));
  }

  // Date check
  parts.push(
    textEl(672, 924, "EXCLUDED, NOT A LEAD", 9, { bold: true, serif: false, fill: RED }),
  );
  for (let i = 0; i < excluded.length; i++) {
    parts.push(textEl(672, 932 + i * 8.5, `· ${excluded[i]}`, 8, { serif: false }));
  }
  parts.push(
    textEl(672, 966, "NOT YET, DO NOT REPORT AS DONE", 9, {
      bold: true,
      serif: false,
      fill: RED,
    }),
  );
  for (let i = 0; i < notYet.length; i++) {
    parts.push(textEl(672, 974 + i * 8.5, `· ${notYet[i]}`, 8, { serif: false }));
  }

  parts.push(`</svg>`);
  return parts.join("\n");
}

// ---------------------------------------------------------------------- main

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function main(): void {
  if (leads.length !== 3) fail(`expected 3 leads, got ${leads.length}`);
  if (illustrations.length !== 10) fail(`expected 10 illustrations, got ${illustrations.length}`);
  if (briefs.length !== 22) fail(`expected 22 briefs, got ${briefs.length}`);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });

  const botDir = process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
  const marbleBase64 = readFileSync(join(botDir, "assets", "blue-marble.jpg")).toString("base64");

  const svg = buildSvg(marbleBase64);

  // Zero dash check on visible text: strip tags, then no "-" may remain.
  const visible = svg.replace(/<[^>]*>/g, "");
  if (visible.includes("-")) fail("visible text contains a dash");
  const tspanMatches = svg.match(/<tspan[^>]*>(.*?)<\/tspan>/g) ?? [];
  for (const tspan of tspanMatches) {
    const inner = tspan.replace(/<[^>]*>/g, "");
    if (inner.includes("-")) fail("a tspan contains a dash");
  }

  const svgPath = join(outDir, "entry.svg");
  writeFileSync(svgPath, svg, "utf8");

  // Deliver the approved render: copy the repo entry.png, validated.
  const pngSource = join(botDir, "entry.png");
  const png = readFileSync(pngSource);
  if (png.length > 1048576) fail(`entry.png too large: ${png.length} bytes`);
  if (png.length < 33) fail(`entry.png too small: ${png.length} bytes`);
  if (
    png[0] !== 0x89 ||
    png[1] !== 0x50 ||
    png[2] !== 0x4e ||
    png[3] !== 0x47 ||
    png[4] !== 0x0d ||
    png[5] !== 0x0a ||
    png[6] !== 0x1a ||
    png[7] !== 0x0a
  ) {
    fail("entry.png is not a PNG file");
  }
  if (png.toString("latin1", 12, 16) !== "IHDR") fail("entry.png has no IHDR chunk");
  const pngWidth = png.readUInt32BE(16);
  const pngHeight = png.readUInt32BE(20);
  if (pngWidth !== 1024 || pngHeight !== 1024) {
    fail(`entry.png is ${pngWidth}x${pngHeight}, expected 1024x1024`);
  }
  const pngPath = join(outDir, "entry.png");
  writeFileSync(pngPath, png);
  const copied = readFileSync(pngPath);
  if (!copied.equals(png)) fail("entry.png copy does not match the repo render");

  console.log(`wrote ${pngPath} (${png.length} bytes, 1024x1024) and ${svgPath}`);
}

main();
