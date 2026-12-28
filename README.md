<a href="https://header.emanuele.app/header.svg#gh-dark-mode-only"><img alt="readme-header" src="https://header.emanuele.app/header.svg#gh-dark-mode-only" width="100%"></a>
<a href="https://header.emanuele.app/header.svg?theme=light#gh-light-mode-only"><img alt="readme-header" src="https://header.emanuele.app/header.svg?theme=light#gh-light-mode-only" width="100%"></a>

<br>
<br>

### (01) — WHAT

Minimal, typographic SVG headers for GitHub profile READMEs.<br>
Large title, small labels, a quietly animated dot grid. Light and dark themes, no tracking.

Build yours in the playground: **https://header.emanuele.app**

<a href="https://header.emanuele.app"><img alt="Playground demo" src="./assets/demo.gif" width="100%"></a>

<br>

### (02) — USE

Paste this in your README and change the parameters:

```html
<a href="https://header.emanuele.app/header.svg?title=Your|Name&left=YOUR%20NAME&center=DEVELOPER#gh-dark-mode-only"><img alt="Your Name" src="https://header.emanuele.app/header.svg?title=Your|Name&left=YOUR%20NAME&center=DEVELOPER#gh-dark-mode-only" width="100%"></a>
<a href="https://header.emanuele.app/header.svg?title=Your|Name&left=YOUR%20NAME&center=DEVELOPER&theme=light#gh-light-mode-only"><img alt="Your Name" src="https://header.emanuele.app/header.svg?title=Your|Name&left=YOUR%20NAME&center=DEVELOPER&theme=light#gh-light-mode-only" width="100%"></a>
```

GitHub shows the image that matches the visitor's GitHub theme. The `#gh-…-mode-only` endings do the switching: GitHub hides images by the link they sit in, so keep both the link and the ending. A `<picture>` with `prefers-color-scheme` follows the operating system instead, and shows the wrong header when the two differ.

<br>

### (03) — PARAMETERS

| Parameter | Default | Notes |
|---|---|---|
| `title` | `Readme\|Header` | Up to 3 lines, separated by `\|`. 16 characters per line |
| `left` · `center` · `right` | `YOUR NAME` · `DEVELOPER` · `{year}` | Top labels |
| `tag` | `Many dots it seems.` | Small text under the grid; empty to hide |
| `footer_left` · `footer_right` | stack · section index | Bottom labels |
| `theme` | `dark` | `dark` or `light` |
| `font` | `helvetica` | `helvetica`, `inter`, `geist`, `manrope`, `dm-sans`, `space-grotesk`, `ibm-plex-sans` |
| `mono` | off | Set to `1` for monospace labels (JetBrains Mono) |
| `cols` | `19` | Dot grid columns, 4–24 |
| `rows` | auto | Dot grid rows, 1–12. Auto fills the space beside the title (2, 6 or 10 rows for 1–3 lines); more rows make the header taller |
| `grid` · `animate` · `dot` | on | Set to `0` to turn off |

Tokens, usable in any field:

| Token | Becomes |
|---|---|
| `{year}` | current year in `YYYY` |
| `{month}` | current month in `MM` |
| `{day}` | current day in `DD` |
| `\|` | new line (title only) |

Dates are UTC and refresh within an hour. Fonts other than Helvetica are embedded in the SVG, subset to the characters you use.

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
