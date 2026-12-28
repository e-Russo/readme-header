// Builds @font-face rules with the font files inlined as base64, subset to the exact characters drawn.
// Google Fonts' `text=` parameter returns a few-KB subset; results go in the Workers cache for a day.
// Any failure (timeout, network, parse) yields no rule, and the SVG falls back to the system font stack.

import { FONTS, LABEL_WEIGHT, MONO_FONT, TITLE_WEIGHT, glyphs, type HeaderOptions } from "./svg.ts";

const CACHE_SECONDS = 86400;
// Google serves woff2 only to user agents it recognises as modern browsers.
const BROWSER_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";

function toBase64(bytes: ArrayBuffer): string {
  const view = new Uint8Array(bytes);
  let binary = "";
  for (let i = 0; i < view.length; i += 0x8000) binary += String.fromCharCode(...view.subarray(i, i + 0x8000));
  return btoa(binary);
}

async function fontFace(family: string, weight: number, text: string): Promise<string> {
  const unique = [...new Set(text)].sort().join("");
  if (!unique) return "";
  const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(unique)}`;
  const cacheKey = new Request(`https://font-cache.internal/${encodeURIComponent(cssUrl)}`);
  const cache = (caches as unknown as { default: Cache }).default;

  const hit = await cache.match(cacheKey);
  if (hit) return hit.text();

  try {
    const css = await fetch(cssUrl, { headers: { "User-Agent": BROWSER_UA }, signal: AbortSignal.timeout(3000) });
    if (!css.ok) return "";
    const src = (await css.text()).match(/src:\s*url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/)?.[1];
    if (!src) return "";
    const file = await fetch(src, { signal: AbortSignal.timeout(3000) });
    if (!file.ok) return "";
    const rule = `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;src:url(data:font/woff2;base64,${toBase64(await file.arrayBuffer())}) format('woff2');}`;
    await cache.put(cacheKey, new Response(rule, { headers: { "Cache-Control": `public, max-age=${CACHE_SECONDS}` } }));
    return rule;
  } catch {
    return "";
  }
}

export async function fontFaces(options: HeaderOptions, now: Date): Promise<string> {
  const { title, labels } = glyphs(options, now);
  const font = FONTS[options.font];
  const jobs: Promise<string>[] = [];

  if (font.google) {
    jobs.push(fontFace(font.google, TITLE_WEIGHT, title));
    if (!options.mono) jobs.push(fontFace(font.google, LABEL_WEIGHT, labels));
  }
  if (options.mono) jobs.push(fontFace(MONO_FONT.google, LABEL_WEIGHT, labels));

  return (await Promise.all(jobs)).join("");
}
