// Playground page: a form that rebuilds the header URL live and outputs the README snippet.
// The inline script runs under a per-request CSP nonce; it only reads form values and sets img src/text.

import { DEFAULTS, FONTS, escapeXml } from "./svg.ts";

const FIELDS: { key: string; label: string; value: string }[] = [
  { key: "title", label: "Title (lines separated by |)", value: DEFAULTS.title.join("|") },
  { key: "left", label: "Top left", value: DEFAULTS.left },
  { key: "center", label: "Top center", value: DEFAULTS.center },
  { key: "right", label: "Top right", value: DEFAULTS.right },
  { key: "tag", label: "Tag under the grid", value: DEFAULTS.tag },
  { key: "footer_left", label: "Footer left", value: DEFAULTS.footerLeft },
  { key: "footer_right", label: "Footer right", value: DEFAULTS.footerRight },
];

const TOGGLES = [
  { key: "grid", label: "Dot grid" },
  { key: "animate", label: "Animation" },
  { key: "dot", label: "Trailing dot" },
];

const LEGEND: [string, string][] = [
  ["{year}", "current year in YYYY"],
  ["{month}", "current month in MM"],
  ["{day}", "current day in DD"],
  ["|", "new line (title only)"],
];

export function playground(origin: string, nonce: string, year: number): string {
  const inputs = FIELDS.map(
    (f) => `<label><span>${escapeXml(f.label)}</span><input name="${f.key}" value="${escapeXml(f.value)}" autocomplete="off"></label>`,
  ).join("");
  const toggles = TOGGLES.map((t) => `<label class="toggle"><input type="checkbox" name="${t.key}" checked><span>${t.label}</span></label>`).join("");
  const fonts = Object.entries(FONTS)
    .map(([key, f]) => `<option value="${key}"${key === DEFAULTS.font ? " selected" : ""}>${f.label}</option>`)
    .join("");
  const stepper = (name: string, label: string, min: number, max: number, value: number) =>
    `<label><span>${label}</span><div class="stepper"><button type="button" class="step" data-for="${name}" data-step="-1" aria-label="Decrease ${name}">−</button><input type="number" name="${name}" min="${min}" max="${max}" value="${value}" inputmode="numeric"><button type="button" class="step" data-for="${name}" data-step="1" aria-label="Increase ${name}">+</button></div></label>`;
  const steppers = stepper("cols", "Grid columns (4–24)", 4, 24, DEFAULTS.cols) + stepper("rows", "Grid rows (1–12)", 1, 12, 6);
  const legend = LEGEND.map(([token, meaning]) => `<dt>${escapeXml(token)}</dt><dd>${meaning}</dd>`).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>readme-header</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  :root { color-scheme: light dark; --fg: #111; --muted: #6e7781; --line: #d0d7de; --bg: #fff; }
  @media (prefers-color-scheme: dark) { :root { --fg: #e6edf3; --muted: #8b949e; --line: #30363d; --bg: #0d1117; } }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 48px 32px 96px; background: var(--bg); color: var(--fg); font: 15px/1.5 "Helvetica Neue", Helvetica, Arial, sans-serif; }
  main { max-width: 1100px; margin: 0 auto; }
  header { display: flex; justify-content: space-between; font-size: 12px; letter-spacing: .12em; color: var(--muted); border-bottom: 1px solid var(--line); padding-bottom: 14px; }
  h1 { font-weight: 300; font-size: clamp(48px, 9vw, 112px); letter-spacing: -.04em; line-height: .95; margin: 48px 0 56px; }
  h2 { font-size: 12px; font-weight: 400; letter-spacing: .12em; color: var(--muted); margin: 56px 0 16px; }
  form { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 20px 28px; }
  label span { display: block; font-size: 12px; color: var(--muted); margin-bottom: 6px; }
  input:not([type]) { width: 100%; padding: 8px 0; border: 0; border-bottom: 1px solid var(--line); background: transparent; color: var(--fg); font: inherit; outline: none; }
  input:not([type]):focus { border-bottom-color: var(--fg); }
  select { width: 100%; padding: 8px 0; border: 0; border-bottom: 1px solid var(--line); background: transparent; color: var(--fg); font: inherit; outline: none; border-radius: 0; }
  .legend { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; margin: 28px 0 0; font-size: 12px; color: var(--muted); }
  .legend dt { font-family: ui-monospace, Menlo, monospace; color: var(--fg); }
  .legend dd { margin: 0; }
  footer a { color: inherit; }
  .stepper { display: flex; align-items: center; border-bottom: 1px solid var(--line); }
  .stepper input { flex: 1; min-width: 0; padding: 8px 0; border: 0; background: transparent; color: var(--fg); font: inherit; text-align: center; outline: none; -moz-appearance: textfield; }
  .stepper input::-webkit-outer-spin-button, .stepper input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  .stepper:focus-within { border-bottom-color: var(--fg); }
  button.step { margin: 0; padding: 4px 12px; border: 0; background: transparent; color: var(--fg); font-size: 18px; line-height: 1; letter-spacing: 0; }
  button.step:hover:not(:disabled) { color: var(--muted); }
  button.step:disabled { opacity: .25; cursor: default; }
  .toggles { display: flex; gap: 24px; grid-column: 1 / -1; }
  .toggle { display: flex; gap: 8px; align-items: center; }
  .toggle span { margin: 0; font-size: 13px; color: var(--fg); }
  .preview { border: 1px solid var(--line); padding: 24px; margin-bottom: 16px; }
  .preview.dark { background: #0d1117; } .preview.light { background: #ffffff; }
  .preview img { width: 100%; display: block; }
  pre { margin: 0; padding: 20px; border: 1px solid var(--line); overflow-x: auto; font: 13px/1.6 ui-monospace, Menlo, monospace; white-space: pre; }
  button { margin-top: 12px; padding: 10px 18px; border: 1px solid var(--fg); background: var(--fg); color: var(--bg); font: inherit; font-size: 13px; letter-spacing: .08em; cursor: pointer; }
  footer { margin-top: 72px; padding-top: 14px; border-top: 1px solid var(--line); font-size: 12px; letter-spacing: .12em; color: var(--muted); }
</style>
</head>
<body>
<main>
  <header><span>README-HEADER</span><span>SVG GENERATOR</span><span>(01) EDIT (02) PREVIEW (03) COPY</span></header>
  <h1>Minimal headers<br>for your README.</h1>

  <h2>(01) — EDIT</h2>
  <form id="f">${inputs}<label><span>Font</span><select name="font">${fonts}</select></label>${steppers}<div class="toggles">${toggles}<label class="toggle"><input type="checkbox" name="mono"><span>Monospace labels</span></label></div></form>
  <dl class="legend">${legend}</dl>

  <h2>(02) — PREVIEW</h2>
  <div class="preview dark"><img id="dark" alt="Dark preview"></div>
  <div class="preview light"><img id="light" alt="Light preview"></div>

  <h2>(03) — COPY</h2>
  <pre id="code"></pre>
  <button id="copy" type="button">COPY MARKDOWN</button>

  <footer>© ${year} Arsenic Acid · MIT License · <a href="https://github.com/e-Russo/readme-header">Source on GitHub</a></footer>
</main>
<script nonce="${nonce}">
  const origin = ${JSON.stringify(origin)};
  const form = document.getElementById("f");
  const defaults = ${JSON.stringify({ ...Object.fromEntries(FIELDS.map((f) => [f.key, f.value])), cols: String(DEFAULTS.cols) })};
  const rows = form.elements.rows;
  let rowsTouched = false;
  // Mirrors svg.ts: default rows fill the space beside the title (2, 6 or 10 for 1–3 lines).
  function fitRows() {
    const lines = Math.min(3, form.elements.title.value.split("|").filter((l) => l.trim()).length) || 2;
    return Math.max(2, Math.floor((190 + (lines - 1) * 120 - 160) / 30) + 1);
  }
  function clamp(el) {
    const min = Number(el.min), max = Number(el.max), n = Number.parseInt(el.value, 10);
    el.value = String(Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : el.defaultValue);
  }
  function syncRows() {
    if (!rowsTouched) rows.value = String(fitRows());
  }
  function syncButtons() {
    for (const b of form.querySelectorAll("button.step")) {
      const el = form.elements[b.dataset.for];
      b.disabled = b.dataset.step === "1" ? Number(el.value) >= Number(el.max) : Number(el.value) <= Number(el.min);
    }
  }
  function url(theme) {
    const p = new URLSearchParams();
    for (const el of form.elements) {
      if (!el.name) continue;
      if (el.type === "checkbox") {
        if (el.name === "mono") { if (el.checked) p.set("mono", "1"); }
        else if (!el.checked) p.set(el.name, "0");
      }
      else if (el.type === "number") {
        if (el.name === "rows") { if (rowsTouched && el.value !== String(fitRows())) p.set("rows", el.value); }
        else if (el.value !== defaults[el.name]) p.set(el.name, el.value);
      }
      else if (el.tagName === "SELECT") { if (el.value !== ${JSON.stringify(DEFAULTS.font)}) p.set(el.name, el.value); }
      else if (el.value !== defaults[el.name] || el.name === "title") p.set(el.name, el.value);
    }
    if (theme === "light") p.set("theme", "light");
    return origin + "/header.svg?" + p.toString();
  }
  function update() {
    syncRows();
    syncButtons();
    document.getElementById("dark").src = url("dark");
    document.getElementById("light").src = url("light");
    const alt = (form.elements.title.value || "Header").split("|").join(" ").replace(/"/g, "");
    document.getElementById("code").textContent =
      ["dark", "light"].map((t) => {
        const src = url(t) + "#gh-" + t + "-mode-only";
        return '<a href="' + src + '"><img alt="' + alt + '" src="' + src + '" width="100%"></a>';
      }).join("\\n");
  }
  let timer;
  form.addEventListener("change", (e) => { if (e.target.type === "number") { if (e.target === rows) rowsTouched = true; clamp(e.target); } update(); });
  for (const b of form.querySelectorAll("button.step")) {
    b.addEventListener("click", () => {
      const el = form.elements[b.dataset.for];
      el.value = String(Number(el.value) + Number(b.dataset.step));
      if (el === rows) rowsTouched = true;
      clamp(el);
      update();
    });
  }
  form.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(update, 250); });
  document.getElementById("copy").addEventListener("click", async (e) => {
    await navigator.clipboard.writeText(document.getElementById("code").textContent);
    e.target.textContent = "COPIED"; setTimeout(() => (e.target.textContent = "COPY MARKDOWN"), 1500);
  });
  update();
</script>
</body>
</html>
`;
}
