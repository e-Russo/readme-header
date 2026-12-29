// 404 page, same chrome as the playground and the other emanuele.app projects.

import { BACK_TO_INDEX, bar, CHROME_CSS, footer, hero } from "./chrome.ts";

export function notFound(now = new Date()): string {
  const year = now.getUTCFullYear();
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>404 · readme-header</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>${CHROME_CSS}</style>
</head>
<body>
<main>
  ${bar("README-HEADER", "NOT FOUND", BACK_TO_INDEX)}
  ${hero("404")}
  <section><h2>THIS PAGE DOES NOT EXIST</h2><a class="back" href="/">← BACK TO THE PLAYGROUND</a></section>
</main>
${footer(year, { label: "SOURCE ON GITHUB", href: "https://github.com/e-Russo/readme-header" })}
</body>
</html>
`;
}
