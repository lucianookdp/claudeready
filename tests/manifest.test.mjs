import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { readMarketplace, upstreamEntries } from "../scripts/lib/marketplace.mjs";

const OFFICIAL = "https://github.com/anthropics/claude-plugins-official.git";
const readPlugin = (name) =>
  JSON.parse(readFileSync(new URL(`../plugins/${name}/.claude-plugin/plugin.json`, import.meta.url), "utf8"));

const PACKS = {
  "ready-dev": ["context7", "frontend-design", "humanizer", "ponytail", "ready-guide", "ready-rules", "superpowers"],
  "ready-everyday": ["frontend-design", "humanizer", "ready-guide", "ready-rules", "superpowers"],
  "ready-light": ["context7", "frontend-design", "humanizer", "ready-guide", "ready-rules"],
};

test("every upstream entry is pinned", () => {
  const entries = upstreamEntries();
  assert.equal(entries.length, 5);
  for (const e of entries) assert.match(e.source.sha, /^[0-9a-f]{40}$/, e.name);
});

test("sources match the spec", () => {
  const got = Object.fromEntries(
    upstreamEntries().map(({ name, source }) => [name, source]),
  );
  const strip = ({ sha, ...rest }) => rest;
  assert.deepEqual(Object.keys(got).sort(), [
    "context7", "frontend-design", "humanizer", "ponytail", "superpowers",
  ]);
  assert.deepEqual(strip(got.superpowers), { source: "url", url: "https://github.com/obra/superpowers.git" });
  assert.deepEqual(strip(got.ponytail), { source: "url", url: "https://github.com/DietrichGebert/ponytail.git" });
  assert.deepEqual(strip(got.humanizer), { source: "url", url: "https://github.com/blader/humanizer.git" });
  assert.deepEqual(strip(got.context7), { source: "git-subdir", url: OFFICIAL, path: "external_plugins/context7" });
  assert.deepEqual(strip(got["frontend-design"]), { source: "git-subdir", url: OFFICIAL, path: "plugins/frontend-design" });
});

test("marketplace lists exactly our core, rules and three packs", () => {
  const m = readMarketplace();
  assert.equal(m.name, "claudeready");
  const own = m.plugins.filter((p) => typeof p.source === "string");
  assert.deepEqual(
    own.map((p) => [p.name, p.source]).sort(),
    ["ready-guide", "ready-rules", ...Object.keys(PACKS)].map((n) => [n, `./plugins/${n}`]).sort(),
  );
});

// No version: Claude Code then keys our plugins by commit sha, so every change reaches installed users.
test("our plugins have no version", () => {
  for (const name of ["ready-guide", "ready-rules", ...Object.keys(PACKS)]) assert.equal(readPlugin(name).version, undefined, name);
});

test("core and rules have no dependencies", () => {
  for (const name of ["ready-guide", "ready-rules"]) {
    const p = readPlugin(name);
    assert.equal(p.name, name);
    assert.equal(p.dependencies, undefined, name);
  }
});

// The Claude directory refuses hooks and scripts from non-verified publishers: core stays skills-only.
test("core ships no hooks and no scripts (directory-ready)", () => {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
  const files = walk(fileURLToPath(new URL("../plugins/ready-guide/", import.meta.url))).map((f) => f.replaceAll("\\", "/"));
  assert.deepEqual(files.filter((f) => /\/hooks\/|\.(sh|js|mjs|cjs|py|ps1|cmd)$|\.mcp\.json$/.test(f)), []);
});

test("each pack depends on exactly its profile set", () => {
  for (const [name, deps] of Object.entries(PACKS)) {
    const p = readPlugin(name);
    assert.equal(p.name, name);
    assert.ok(p.description, name);
    assert.deepEqual([...p.dependencies].sort(), deps, name);
  }
});
