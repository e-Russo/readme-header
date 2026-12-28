import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULTS, escapeXml, parseParams, renderHeader } from "../src/svg.ts";

const render = (query: string, year = 2026) => renderHeader(parseParams(new URLSearchParams(query)), year);

test("escapes markup in every user field", () => {
  const svg = render("title=<script>|x&left=\"><img onerror=1>&tag=a'b&footer_right=</svg>");
  assert.ok(!svg.includes("<script>"));
  assert.ok(!svg.includes("<img"));
  assert.ok(!svg.includes("</svg>\n</svg>"));
  assert.ok(svg.includes("&lt;script&gt;"));
  assert.equal(escapeXml(`&<>"'`), "&amp;&lt;&gt;&quot;&apos;");
});

test("replaces {year} with the given year", () => {
  assert.ok(render("right={year}", 2031).includes(">2031<"));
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

test("toggles turn off grid, animation and trailing dot", () => {
  assert.ok(!render("grid=0").includes("<circle"));
  assert.ok(!render("animate=false").includes("<animate"));
  assert.ok(!render("dot=off").includes("<tspan"));
});

test("strips control characters", () => {
  assert.ok(!render("left=a%00b%1Fc").includes("\u0000"));
});
