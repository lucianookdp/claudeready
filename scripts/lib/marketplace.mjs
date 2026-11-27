import { readFileSync } from "node:fs";

const file = new URL("../../.claude-plugin/marketplace.json", import.meta.url);

export const readMarketplace = (f = file) => JSON.parse(readFileSync(f, "utf8"));

// An upstream entry has an object source; ours is a "./" string path.
export const upstreamEntries = () =>
  readMarketplace().plugins.filter((p) => typeof p.source !== "string");

// Pure: returns a copy with the named plugin's pinned sha replaced.
export const bumpEntry = (marketplace, name, sha) => {
  const copy = structuredClone(marketplace);
  const entry = copy.plugins.find((p) => p.name === name);
  if (!entry) throw new Error(`no plugin named ${name}`);
  entry.source.sha = sha;
  return copy;
};

// Files inside `path` (a repo subfolder); no path means the whole repo.
export const filesInPath = (files, path) =>
  path ? files.filter((f) => f.filename.startsWith(path.replace(/\/?$/, "/"))) : files;
