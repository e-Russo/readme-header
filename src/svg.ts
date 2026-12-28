// Renders the header SVG from query parameters.
// Every user value is length-capped and XML-escaped before it reaches the markup; `{year}` in any
// label becomes the current UTC year, so headers never go stale.

export type Theme = "dark" | "light";

export interface HeaderOptions {
  title: string[];
  left: string;
  center: string;
  right: string;
  tag: string;
  footerLeft: string;
  footerRight: string;
  theme: Theme;
  cols: number;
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
const MAX_LABEL_CHARS = 64;
const MIN_COLS = 4;
const MAX_COLS = 24;

export const DEFAULTS: HeaderOptions = {
  title: ["Readme", "Header"],
  left: "YOUR NAME",
  center: "DEVELOPER",
  right: "{year}",
  tag: "",
  footerLeft: "TYPESCRIPT / REACT / NODE",
  footerRight: "(01) ABOUT   (02) STACK   (03) WORK",
  theme: "dark",
  cols: 19,
  grid: true,
  animate: true,
  dot: true,
};

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
}

function clean(value: string, max: number, year: number): string {
  const text = value.replace(/[\u0000-\u001f\u007f]/g, "").replaceAll("{year}", String(year)).trim();
  return escapeXml([...text].slice(0, max).join(""));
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

  return {
    title: title.length > 0 ? title : DEFAULTS.title,
    left: get("left", DEFAULTS.left),
    center: get("center", DEFAULTS.center),
    right: get("right", DEFAULTS.right),
    tag: get("tag", DEFAULTS.tag),
    footerLeft: get("footer_left", DEFAULTS.footerLeft),
    footerRight: get("footer_right", DEFAULTS.footerRight),
    theme: params.get("theme") === "light" ? "light" : "dark",
    cols: Number.isFinite(cols) ? Math.min(MAX_COLS, Math.max(MIN_COLS, cols)) : DEFAULTS.cols,
    grid: flag(params.get("grid"), DEFAULTS.grid),
    animate: flag(params.get("animate"), DEFAULTS.animate),
    dot: flag(params.get("dot"), DEFAULTS.dot),
  };
}

export function renderHeader(options: HeaderOptions, year = new Date().getUTCFullYear()): string {
  const { fg, muted, line } = THEMES[options.theme];
  const label = (value: string) => clean(value, MAX_LABEL_CHARS, year);
  const lines = options.title.map((value) => clean(value, MAX_TITLE_CHARS, year));

  const firstBaseline = 190;
  const lineHeight = 120;
  const lastBaseline = firstBaseline + (lines.length - 1) * lineHeight;
  const footerRule = lastBaseline + 34;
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
    const rows = Math.max(2, Math.floor((lastBaseline - 40 - 120) / 30) + 1);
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
    ? `<text x="1200" y="${lastBaseline}" font-size="15" letter-spacing="1" text-anchor="end" fill="${muted}">${label(options.tag)}</text>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 0 1248 ${height}" width="1248" height="${height}" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif">
  <g font-size="13" letter-spacing="1.5" fill="${muted}" xml:space="preserve" style="white-space:pre">
    <text x="0" y="28">${label(options.left)}</text>
    <text x="600" y="28" text-anchor="middle">${label(options.center)}</text>
    <text x="1200" y="28" text-anchor="end">${label(options.right)}</text>
  </g>
  <line x1="0" y1="48" x2="1200" y2="48" stroke="${line}" stroke-width="1"/>
  <g fill="${fg}" font-size="124" font-weight="300" letter-spacing="-5">${title}</g>
  ${grid}
  ${tag}
  <line x1="0" y1="${footerRule}" x2="1200" y2="${footerRule}" stroke="${line}" stroke-width="1"/>
  <g font-size="13" letter-spacing="1.5" fill="${muted}" xml:space="preserve" style="white-space:pre">
    <text x="0" y="${footerText}">${label(options.footerLeft)}</text>
    <text x="1200" y="${footerText}" text-anchor="end">${label(options.footerRight)}</text>
  </g>
</svg>
`;
}
