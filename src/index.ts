// Worker entry: `/` serves the playground, `/header.svg` the generated header; everything else is 404.

import { FAVICON } from "./favicon.ts";
import { notFound } from "./notfound.ts";
import { playground } from "./page.ts";
import { fontFaces } from "./fonts.ts";
import { parseParams, renderHeader } from "./svg.ts";

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD", ...SECURITY_HEADERS } });
    }

    if (url.pathname === "/header.svg") {
      const options = parseParams(url.searchParams);
      const now = new Date();
      return new Response(renderHeader(options, now, await fontFaces(options, now)), {
        headers: {
          ...SECURITY_HEADERS,
          "Content-Type": "image/svg+xml; charset=utf-8",
          // GitHub's image proxy caches aggressively; one hour keeps edits visible and date tokens fresh.
          "Cache-Control": "public, max-age=3600, s-maxage=3600",
          "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; font-src data:",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    if (url.pathname === "/favicon.svg" || url.pathname === "/favicon.ico") {
      return new Response(FAVICON, { headers: { ...SECURITY_HEADERS, "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=604800" } });
    }

    if (url.pathname === "/") {
      const nonce = crypto.randomUUID().replaceAll("-", "");
      return new Response(playground(url.origin, nonce, new Date().getUTCFullYear()), {
        headers: {
          ...SECURITY_HEADERS,
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=300",
          "Content-Security-Policy": `default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
          "X-Frame-Options": "DENY",
        },
      });
    }

    return new Response(notFound(), {
      status: 404,
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        "X-Frame-Options": "DENY",
      },
    });
  },
};
