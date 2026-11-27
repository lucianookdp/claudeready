import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readMarketplace, upstreamEntries } from "../scripts/lib/marketplace.mjs";

const OFFICIAL = "https://github.com/anthropics/claude-plugins-official.git";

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

test("marketplace lists our own plugin", () => {
  const m = readMarketplace();
  assert.equal(m.name, "claudeready");
  assert.ok(m.plugins.some((p) => p.name === "claudeready" && p.source === "./plugins/claudeready"));
});

test("plugin depends on exactly the core", () => {
  const plugin = JSON.parse(readFileSync(new URL("../plugins/claudeready/.claude-plugin/plugin.json", import.meta.url), "utf8"));
  assert.deepEqual([...plugin.dependencies].sort(), ["context7", "frontend-design", "humanizer", "ponytail", "superpowers"]);
});
