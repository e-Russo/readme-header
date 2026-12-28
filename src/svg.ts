// Renders the header SVG from query parameters.
// Every user value is length-capped and XML-escaped before it reaches the markup. Date tokens
// ({year}, {month}, {day}, UTC) are replaced at render time so headers never go stale.
// Fonts arrive as ready-made @font-face rules (see fonts.ts): SVGs shown as images can't load external files.

export type Theme = "dark" | "light";

export const FONTS = {
  helvetica: { label: "Helvetica", family: "Helvetica Neue", google: null },
  inter: { label: "Inter", family: "Inter", google: "Inter" },
  geist: { label: "Geist", family: "Geist", google: "Geist" },
  manrope: { label: "Manrope", family: "Manrope", google: "Manrope" },
  "dm-sans": { label: "DM Sans", family: "DM Sans", google: "DM Sans" },
  "space-grotesk": { label: "Space Grotesk", family: "Space Grotesk", google: "Space Grotesk" },
  "ibm-plex-sans": { label: "IBM Plex Sans", family: "IBM Plex Sans", google: "IBM Plex Sans" },
} as const;

export type FontKey = keyof typeof FONTS;

export const MONO_FONT = { family: "JetBrains Mono", google: "JetBrains Mono" } as const;
export const TITLE_WEIGHT = 300;
export const LABEL_WEIGHT = 400;

const FALLBACK = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const MONO_FALLBACK = "ui-monospace, Menlo, monospace";

export interface HeaderOptions {
  title: string[];
  left: string;
  center: string;
  right: string;
  tag: string;
  footerLeft: string;
  footerRight: string;
  theme: Theme;
  font: FontKey;
  mono: boolean;
  cols: number;
  rows: number | null;
  grid: boolean;
  animate: boolean;
  dot: boolean;
}

const THEMES: Record<Theme, { fg: string; muted: string; line: string }> = {
  dark: { fg: "#e6edf3", muted: "#8b949e", line: "#30363d" },
  light: { fg: "#111111", muted: "#6e7781", line: "#d0d7de" },
};

const MAX_TITLE_LINES = 3;
const MAX_TITLE_CHARS = 16;
const MAX_LABEL_CHARS = 96;
const MIN_COLS = 4;
const MAX_COLS = 24;
const MIN_ROWS = 1;
const MAX_ROWS = 12;

export const DEFAULTS: HeaderOptions = {
  title: ["Readme", "Header"],
  left: "YOUR NAME",
  center: "DEVELOPER",
  right: "{year}",
  tag: "Many dots it seems.",
  footerLeft: "TYPESCRIPT / REACT / NODE",
  footerRight: "(01) ABOUT   (02) STACK   (03) WORK",
  theme: "dark",
  font: "helvetica",
  mono: false,
  cols: 19,
  rows: null,
  grid: true,
  animate: true,
  dot: true,
};

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
}

export function applyTokens(value: string, now: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return value
    .replaceAll("{year}", String(now.getUTCFullYear()))
    .replaceAll("{month}", pad(now.getUTCMonth() + 1))
    .replaceAll("{day}", pad(now.getUTCDate()));
}

function plain(value: string, max: number, now: Date): string {
  const text = applyTokens(value.replace(/[\u0000-\u001f\u007f]/g, ""), now).trim();
  return [...text].slice(0, max).join("");
}

function flag(value: string | null, fallback: boolean): boolean {
  if (value === null) return fallback;
  return !["0", "false", "no", "off"].includes(value.toLowerCase());
}

export function parseParams(params: URLSearchParams): HeaderOptions {
  const get = (key: string, fallback: string) => params.get(key) ?? fallback;
  const title = get("title", DEFAULTS.title.join("|"))
    .split("|")
    .filter((line) => line.trim() !== "")
    .slice(0, MAX_TITLE_LINES);
  const cols = Number.parseInt(get("cols", String(DEFAULTS.cols)), 10);
  const rows = Number.parseInt(params.get("rows") ?? "", 10);
  const font = params.get("font") ?? DEFAULTS.font;

  return {
    title: title.length > 0 ? title : DEFAULTS.title,
    left: get("left", DEFAULTS.left),
    center: get("center", DEFAULTS.center),
    right: get("right", DEFAULTS.right),
    tag: get("tag", DEFAULTS.tag),
    footerLeft: get("footer_left", DEFAULTS.footerLeft),
    footerRight: get("footer_right", DEFAULTS.footerRight),
    theme: params.get("theme") === "light" ? "light" : "dark",
    font: font in FONTS ? (font as FontKey) : DEFAULTS.font,
    mono: flag(params.get("mono"), DEFAULTS.mono),
    cols: Number.isFinite(cols) ? Math.min(MAX_COLS, Math.max(MIN_COLS, cols)) : DEFAULTS.cols,
    rows: Number.isFinite(rows) ? Math.min(MAX_ROWS, Math.max(MIN_ROWS, rows)) : DEFAULTS.rows,
    grid: flag(params.get("grid"), DEFAULTS.grid),
    animate: flag(params.get("animate"), DEFAULTS.animate),
    dot: flag(params.get("dot"), DEFAULTS.dot),
  };
}

// The final, unescaped text each font has to draw: used to subset the embedded fonts.
export function glyphs(options: HeaderOptions, now: Date): { title: string; labels: string } {
  const label = (v: string) => plain(v, MAX_LABEL_CHARS, now);
  const title = options.title.map((v) => plain(v, MAX_TITLE_CHARS, now)).join("") + (options.dot ? "." : "");
  const labels = [options.left, options.center, options.right, options.tag, options.footerLeft, options.footerRight].map(label).join("");
  return { title, labels };
}

export function renderHeader(options: HeaderOptions, now = new Date(), fontFaces = ""): string {
  const { fg, muted, line } = THEMES[options.theme];
  const label = (value: string) => escapeXml(plain(value, MAX_LABEL_CHARS, now));
  const lines = options.title.map((value) => escapeXml(plain(value, MAX_TITLE_CHARS, now)));

  const titleFont = `'${FONTS[options.font].family}', ${FALLBACK}`;
  const labelFont = options.mono ? `'${MONO_FONT.family}', ${MONO_FALLBACK}` : titleFont;
  const labelSpacing = options.mono ? "0.5" : "1.5";

  const firstBaseline = 190;
  const lineHeight = 120;
  const lastBaseline = firstBaseline + (lines.length - 1) * lineHeight;
  // By default the grid fills the space beside the title; more rows make the header taller,
  // pushing the tag and footer below the grid.
  const fit = Math.max(2, Math.floor((lastBaseline - 40 - 120) / 30) + 1);
  const rows = options.grid ? (options.rows ?? fit) : 0;
  const gridBottom = 120 + (rows - 1) * 30;
  const tagY = Math.max(lastBaseline, gridBottom + 40);
  const contentBottom = Math.max(lastBaseline, options.tag ? tagY : gridBottom + 10);
  const footerRule = contentBottom + 34;
  const footerText = footerRule + 28;
  const height = footerText + 8;

  const title = lines
    .map((text, i) => {
      const end = options.dot && i === lines.length - 1 ? `<tspan fill="${muted}">.</tspan>` : "";
      return `<text x="6" y="${firstBaseline + i * lineHeight}">${text}${end}</text>`;
    })
    .join("");

  let grid = "";
  if (options.grid) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < options.cols; c++) {
        const x = 1200 - (options.cols - 1 - c) * 30;
        const y = 120 + r * 30;
        const anim = options.animate
          ? `<animate attributeName="opacity" values="0.12;1;0.12" dur="3.6s" begin="${((c + r) * 0.12).toFixed(2)}s" repeatCount="indefinite"/>`
          : "";
        grid += `<circle cx="${x}" cy="${y}" r="2" fill="${fg}" opacity="0.15">${anim}</circle>`;
      }
    }
  }

  const tag = options.tag
    ? `<text x="1200" y="${tagY}" font-size="15" letter-spacing="1" text-anchor="end" fill="${muted}" font-family="${labelFont}">${label(options.tag)}</text>`
    : "";
  const defs = fontFaces ? `<defs><style>${fontFaces}</style></defs>` : "";
  const labelGroup = `font-size="13" letter-spacing="${labelSpacing}" fill="${muted}" font-family="${labelFont}" font-weight="${LABEL_WEIGHT}" xml:space="preserve" style="white-space:pre"`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 0 1248 ${height}" width="1248" height="${height}" font-family="${titleFont}">
  ${defs}
  <g ${labelGroup}>
    <text x="0" y="28">${label(options.left)}</text>
    <text x="600" y="28" text-anchor="middle">${label(options.center)}</text>
    <text x="1200" y="28" text-anchor="end">${label(options.right)}</text>
  </g>
  <line x1="0" y1="48" x2="1200" y2="48" stroke="${line}" stroke-width="1"/>
  <g fill="${fg}" font-size="124" font-weight="${TITLE_WEIGHT}" letter-spacing="-5">${title}</g>
  ${grid}
  ${tag}
  <line x1="0" y1="${footerRule}" x2="1200" y2="${footerRule}" stroke="${line}" stroke-width="1"/>
  <g ${labelGroup}>
    <text x="0" y="${footerText}">${label(options.footerLeft)}</text>
    <text x="1200" y="${footerText}" text-anchor="end">${label(options.footerRight)}</text>
  </g>
</svg>
`;
}
