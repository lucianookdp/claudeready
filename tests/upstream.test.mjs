import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkAll, applyUpdates, main } from "../scripts/upstream.mjs";
import { readMarketplace } from "../scripts/lib/marketplace.mjs";

const fixture = JSON.parse(readFileSync(new URL("./fixtures/compare-frontend-design.json", import.meta.url), "utf8"));
const mk = readMarketplace();
const quiet = { out: () => {}, write: () => {} };

test("no files under path -> no update", async () => {
  const run = () => ({ commits: fixture.commits, files: [fixture.files[1]] });
  const lines = await checkAll(mk, run);
  const fd = lines.find((l) => l.name === "frontend-design");
  assert.equal(fd.to, undefined);
  assert.deepEqual(fd.commits, []);
});

test("update under path reports newest sha, risks and subjects", async () => {
  const run = (o, r, sha, path) =>
    path === "plugins/frontend-design"
      ? { ...fixture, pathCommits: [fixture.commits[0].sha] }
      : { commits: [], files: [] };
  const fd = (await checkAll(mk, run)).find((l) => l.name === "frontend-design");
  assert.equal(fd.to, fixture.commits[1].sha);
  assert.deepEqual(fd.commits, ["Fix typo in frontend-design skill"]); // out-of-path commit excluded
  assert.deepEqual(fd.risks, []);
});

test("one failure does not stop the rest; exit code 1", async () => {
  const run = (o, r) => {
    if (r === "humanizer") throw new Error("404");
    return { commits: [], files: [] };
  };
  const lines = await checkAll(mk, run);
  assert.equal(lines.length, 5);
  assert.match(lines.find((l) => l.name === "humanizer").error, /404/);
  assert.equal(lines.filter((l) => l.error).length, 1);
  assert.equal(await main(["--dry-run"], run, quiet), 1);
});

test("truncated compare is an error, not a wrong bump", async () => {
  const run = () => ({ commits: fixture.commits, total_commits: 300, files: fixture.files });
  const fd = (await checkAll(mk, run)).find((l) => l.name === "frontend-design");
  assert.match(fd.error, /truncated/);
  assert.equal(fd.to, undefined);
});

test("apply skips risky", () => {
  const sha = (c) => c.repeat(40);
  const lines = [
    { name: "superpowers", from: "x", to: sha("a"), risks: [], commits: ["c"] },
    { name: "ponytail", from: "x", to: sha("b"), risks: ["hook"], commits: ["c"] },
  ];
  const out = applyUpdates(mk, lines);
  const pin = (m, n) => m.plugins.find((p) => p.name === n).source.sha;
  assert.equal(pin(out, "superpowers"), sha("a"));
  assert.equal(pin(out, "ponytail"), pin(mk, "ponytail"));
});

test("a compare listing 300 or more files is an error (GitHub caps the list)", async () => {
  const files = Array.from({ length: 300 }, (_, i) => ({ filename: `plugins/frontend-design/f${i}.md`, status: "modified", patch: "+x" }));
  const run = () => ({ commits: fixture.commits, files });
  const fd = (await checkAll(mk, run)).find((l) => l.name === "frontend-design");
  assert.match(fd.error, /compare files truncated/);
  assert.equal(fd.to, undefined);
});

test("a force-pushed upstream (diverged or behind) is an error", async () => {
  for (const status of ["diverged", "behind"]) {
    const run = () => ({ status, commits: fixture.commits, files: fixture.files });
    const fd = (await checkAll(mk, run)).find((l) => l.name === "frontend-design");
    assert.match(fd.error, new RegExp(status), status);
    assert.equal(fd.to, undefined, status);
  }
});
