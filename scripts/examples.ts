// Writes the example SVGs shown in the README, so the repo renders even before the Worker is deployed.

import { writeFileSync } from "node:fs";
import { parseParams, renderHeader } from "../src/svg.ts";

const examples: Record<string, string> = {
  "default-dark": "",
  "default-light": "theme=light",
  "three-lines-dark": "title=Make|Things|Simple&left=STUDIO&center=DESIGN ENGINEER&tag=EST. {year}&cols=14&mono=1",
  "no-grid-light": "title=Hello|World&theme=light&grid=0&left=PORTFOLIO&center=&footer_right=",
};

for (const [name, query] of Object.entries(examples)) {
  writeFileSync(`examples/${name}.svg`, renderHeader(parseParams(new URLSearchParams(query))));
  console.log(`examples/${name}.svg`);
}
