// 404 page: the header renders itself, dark or light by the visitor's color scheme.

import { DEFAULTS, renderHeader, type HeaderOptions } from "./svg.ts";

export function notFound(now = new Date()): string {
  const base: HeaderOptions = {
    ...DEFAULTS,
    title: ["404"],
    left: "README-HEADER",
    center: "NOT FOUND",
    right: "{year}",
    tag: "Few dots here, it seems.",
    footerLeft: "THIS PAGE DOES NOT EXIST",
    footerRight: "",
    rows: 2,
  };
  const dark = renderHeader({ ...base, theme: "dark" }, now);
  const light = renderHeader({ ...base, theme: "light" }, now);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>404 · readme-header</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  :root { color-scheme: light dark; --fg: #111; --muted: #6e7781; --line: #d0d7de; --bg: #fff; }
  @media (prefers-color-scheme: dark) { :root { --fg: #e6edf3; --muted: #8b949e; --line: #30363d; --bg: #0d1117; } }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: flex; align-items: center; padding: 48px 32px; background: var(--bg); color: var(--fg); font: 15px/1.5 "Helvetica Neue", Helvetica, Arial, sans-serif; }
  main { width: 100%; max-width: 1100px; margin: 0 auto; }
  svg { width: 100%; height: auto; display: block; }
  .dark { display: none; }
  @media (prefers-color-scheme: dark) { .dark { display: block; } .light { display: none; } }
  a { display: inline-block; margin: 40px 0 0 calc(100% * 24 / 1248); font-size: 12px; letter-spacing: .12em; color: var(--muted); text-decoration: none; border-bottom: 1px solid var(--line); padding-bottom: 4px; }
  a:hover { color: var(--fg); border-bottom-color: var(--fg); }
</style>
</head>
<body>
<main>
  <div class="dark">${dark}</div>
  <div class="light">${light}</div>
  <a href="/">← BACK TO THE PLAYGROUND</a>
</main>
</body>
</html>
`;
}
