import { readFileSync } from "node:fs";

const file = new URL("../../.claude-plugin/marketplace.json", import.meta.url);

export const readMarketplace = () => JSON.parse(readFileSync(file, "utf8"));

// An upstream entry has an object source; ours is a "./" string path.
export const upstreamEntries = () =>
  readMarketplace().plugins.filter((p) => typeof p.source !== "string");
