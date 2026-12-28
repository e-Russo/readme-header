<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./examples/default-dark.svg">
  <img alt="readme-header" src="./examples/default-light.svg" width="100%">
</picture>

<br>
<br>

### (01) — WHAT

Minimal, typographic SVG headers for GitHub profile READMEs.<br>
Large title, small labels, a quietly animated dot grid. Light and dark themes, no tracking.

Build yours in the playground: **https://header.emanuele.app**

<br>

### (02) — USE

Paste this in your README and change the parameters:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://header.emanuele.app/header.svg?title=Your|Name&left=YOUR%20NAME&center=DEVELOPER">
  <img alt="Your Name" src="https://header.emanuele.app/header.svg?title=Your|Name&left=YOUR%20NAME&center=DEVELOPER&theme=light" width="100%">
</picture>
```

GitHub picks the right image for the visitor's theme.

<br>

### (03) — PARAMETERS

| Parameter | Default | Notes |
|---|---|---|
| `title` | `Readme\|Header` | Up to 3 lines, separated by `\|`. 16 characters per line |
| `left` · `center` · `right` | `YOUR NAME` · `DEVELOPER` · `{year}` | Top labels |
| `tag` | — | Small text under the grid |
| `footer_left` · `footer_right` | stack · section index | Bottom labels |
| `theme` | `dark` | `dark` or `light` |
| `cols` | `19` | Dot grid columns, 4–24 |
| `grid` · `animate` · `dot` | on | Set to `0` to turn off |

`{year}` in any label becomes the current year, so the header never goes stale.

<br>

### (04) — EXAMPLES

<img alt="Three lines" src="./examples/three-lines-dark.svg" width="100%">

<br>

<img alt="No grid, light" src="./examples/no-grid-light.svg" width="100%">

<br>

### (05) — SELF-HOST

Runs on Cloudflare Workers.

```sh
npm install
npm run dev       # local playground on http://localhost:8787
npm test
npm run deploy    # set your own domain in wrangler.jsonc first
```

<br>

---

<sub>© 2026 Arsenic Acid</sub>
