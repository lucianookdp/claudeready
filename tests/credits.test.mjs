import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { creditsTable, writeCredits, checkCredits, targets } from "../scripts/credits.mjs";
import { readMarketplace, bumpEntry } from "../scripts/lib/marketplace.mjs";
import { main } from "../scripts/upstream.mjs";

const mk = readMarketplace();
const block = "<!-- credits:start -->\nold\n<!-- credits:end -->\n";

const tempRoot = () => {
  const root = mkdtempSync(join(tmpdir(), "credits-"));
  for (const t of Object.keys(targets)) {
    mkdirSync(join(root, t, ".."), { recursive: true });
    writeFileSync(join(root, t), `# x\n${block}tail\n`);
  }
  return root;
};

test("one row per upstream entry, none for our own plugin", () => {
  const rows = creditsTable(mk).split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| Plugin") && !l.startsWith("| ---"));
  assert.equal(rows.length, 5);
  assert.ok(!rows.some((r) => r.includes("| claudeready ")));
});

test("context7 row: Apache-2.0, subdir link at the pinned sha, short sha", () => {
  const e = mk.plugins.find((p) => p.name === "context7");
  const row = creditsTable(mk).split("\n").find((l) => l.includes("context7"));
  assert.match(row, /Apache-2\.0/);
  assert.match(row, /claude-plugins-official\/tree\/[0-9a-f]{40}\/external_plugins\/context7/);
  assert.ok(row.includes("`" + e.source.sha.slice(0, 7) + "`"));
});

test("whole-repo entries link to the pinned commit too", () => {
  const e = mk.plugins.find((p) => p.name === "superpowers");
  const row = creditsTable(mk).split("\n").find((l) => l.includes("superpowers"));
  assert.ok(row.includes(`(https://github.com/obra/superpowers/tree/${e.source.sha})`), row);
});

test("the link label follows the language", () => {
  assert.match(creditsTable(mk, "en"), /\[source\]\(/);
  assert.match(creditsTable(mk, "pt-BR"), /\[fonte\]\(/);
  assert.doesNotMatch(creditsTable(mk, "pt-BR"), /\[source\]/);
});

test("--check: fails after a sha change, passes after regenerating", () => {
  const root = tempRoot();
  assert.equal(checkCredits(mk, root).length, 3); // placeholder text is stale
  writeCredits(mk, root);
  assert.deepEqual(checkCredits(mk, root), []);
  const bumped = bumpEntry(mk, "humanizer", "b".repeat(40));
  assert.equal(checkCredits(bumped, root).length, 3);
  writeCredits(bumped, root);
  assert.deepEqual(checkCredits(bumped, root), []);
  assert.match(readFileSync(join(root, "README.md"), "utf8"), /`bbbbbbb`/);
});

test("the real repo files are up to date", () => {
  assert.deepEqual(checkCredits(mk), []);
});

test("upstream --apply regenerates credits from the bumped marketplace", async () => {
  const sha = "c".repeat(40);
  const run = (o, r) => (r === "superpowers" ? { head: sha, commits: [{ sha, commit: { message: "x" } }], files: [{ filename: "skills/a.md", status: "modified", patch: "+x" }] } : { commits: [], files: [] });
  let regenerated;
  const io = { out: () => {}, write: () => {}, append: () => {}, credits: (m) => (regenerated = m) };
  assert.equal(await main(["--apply"], run, io, undefined, { content: () => "x\n", tree: () => ({ tree: [] }) }), 0);
  assert.equal(regenerated.plugins.find((p) => p.name === "superpowers").source.sha, sha);
});
