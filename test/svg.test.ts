import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULTS, escapeXml, glyphs, parseParams, renderHeader } from "../src/svg.ts";

const NOW = new Date(Date.UTC(2026, 2, 7));
const render = (query: string, now = NOW) => renderHeader(parseParams(new URLSearchParams(query)), now);

test("escapes markup in every user field", () => {
  const svg = render("title=<script>|x&left=\"><img onerror=1>&tag=a'b&footer_right=</svg>");
  assert.ok(!svg.includes("<script>"));
  assert.ok(!svg.includes("<img"));
  assert.ok(!svg.includes("</svg>\n</svg>"));
  assert.ok(svg.includes("&lt;script&gt;"));
  assert.equal(escapeXml(`&<>"'`), "&amp;&lt;&gt;&quot;&apos;");
});

test("replaces date tokens with zero-padded UTC values", () => {
  assert.ok(render("right={day}.{month}.{year}").includes(">07.03.2026<"));
  assert.ok(render("right={year}", new Date(Date.UTC(2031, 11, 31))).includes(">2031<"));
});

test("accepts only whitelisted fonts", () => {
  assert.equal(parseParams(new URLSearchParams("font=inter")).font, "inter");
  assert.equal(parseParams(new URLSearchParams("font=Comic%20Sans")).font, DEFAULTS.font);
  assert.ok(render("font=space-grotesk").includes("'Space Grotesk'"));
});

test("mono switches only the labels to the monospace font", () => {
  const svg = render("mono=1&font=inter");
  assert.ok(svg.includes("'JetBrains Mono'"));
  assert.ok(svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 0 1248 380" width="1248" height="380" font-family="'Inter'`));
  assert.ok(!render("").includes("JetBrains"));
});

test("embeds font faces only when given", () => {
  const options = parseParams(new URLSearchParams(""));
  assert.ok(!renderHeader(options, NOW).includes("<defs>"));
  assert.ok(renderHeader(options, NOW, "@font-face{}").includes("<defs><style>@font-face{}</style></defs>"));
});

test("glyphs lists the exact characters to subset", () => {
  const g = glyphs(parseParams(new URLSearchParams("title=Ab|C&left={year}&center=&right=&tag=&footer_left=&footer_right=")), NOW);
  assert.equal(g.title, "AbC.");
  assert.equal(g.labels, "2026");
});

test("caps title lines, line length and grid columns", () => {
  const svg = render("title=a|b|c|d&cols=999");
  assert.equal((svg.match(/<text x="6"/g) ?? []).length, 3);
  assert.ok(!render(`title=${"x".repeat(40)}`).includes("x".repeat(17)));
  assert.equal(parseParams(new URLSearchParams("cols=999")).cols, 24);
  assert.equal(parseParams(new URLSearchParams("cols=-3")).cols, 4);
  assert.equal(parseParams(new URLSearchParams("cols=abc")).cols, DEFAULTS.cols);
});

test("height grows with the number of title lines", () => {
  const height = (q: string) => Number(render(q).match(/height="(\d+)"/)![1]);
  assert.equal(height("title=a|b"), 380);
  assert.equal(height("title=a|b|c") - height("title=a|b"), 120);
});

test("rows default to the title height and can grow the header", () => {
  const count = (q: string) => (render(q).match(/<circle/g) ?? []).length;
  const height = (q: string) => Number(render(q).match(/height="(\d+)"/)![1]);
  assert.equal(count("cols=10"), 60);
  assert.equal(count("cols=10&rows=3"), 30);
  assert.equal(count("cols=10&rows=99"), 120);
  assert.equal(count("cols=10&rows=0"), 10);
  assert.equal(height("rows=6"), 380);
  assert.equal(height("rows=12&tag="), 380 + 6 * 30 - 30);
  assert.ok(height("rows=12") > height("rows=12&tag="));
  assert.equal(height("rows=12&grid=0"), 380);
});

test("toggles turn off grid, animation and trailing dot", () => {
  assert.ok(!render("grid=0").includes("<circle"));
  assert.ok(!render("animate=false").includes("<animate"));
  assert.ok(!render("dot=off").includes("<tspan"));
});

test("strips control characters", () => {
  assert.ok(!render("left=a%00b%1Fc").includes("\u0000"));
});

test("404 page renders both themed headers and a way back", async () => {
  const { notFound } = await import("../src/notfound.ts");
  const html = notFound(NOW);
  assert.equal((html.match(/<svg /g) ?? []).length, 2);
  assert.ok(html.includes(">404<"));
  assert.ok(html.includes('href="/"'));
});

test("labels are capped at 96 characters", () => {
  const svg = render(`footer_right=${"y".repeat(120)}`);
  assert.ok(svg.includes("y".repeat(96)));
  assert.ok(!svg.includes("y".repeat(97)));
});
