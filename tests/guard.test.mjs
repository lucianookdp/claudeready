import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { main } from "../scripts/upstream.mjs";
import { writeCredits, targets } from "../scripts/credits.mjs";
import { changedFiles, unexpected } from "../scripts/guard-changes.mjs";

const repo = fileURLToPath(new URL("..", import.meta.url));
const WN = "plugins/claudeready-core/WHATS_NEW.md";
const files = [".claude-plugin/marketplace.json", WN, "plugins/claudeready-core/WHATS_NEW.pt-BR.md", ...Object.keys(targets)];
const git = (cwd, ...a) => execFileSync("git", a, { cwd, encoding: "utf8" });

// The workflow in miniature: --apply on a temp copy, commit that output, then only WHATS_NEW may change.
test("safe bump: apply output is committed first, then the guard allows only WHATS_NEW edits", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "cr-guard-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const f of files) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    copyFileSync(join(repo, f), join(root, f));
  }
  git(root, "init", "-q");
  git(root, "config", "core.autocrlf", "false");
  git(root, "config", "user.name", "t");
  git(root, "config", "user.email", "t@t");
  git(root, "add", "-A");
  git(root, "commit", "-qm", "base");

  const sha = "d".repeat(40);
  const run = (o, r) =>
    r === "superpowers"
      ? { head: sha, commits: [{ sha, commit: { message: "Clarify `brainstorming`" } }], files: [{ filename: "skills/a/SKILL.md", status: "modified", patch: "+text" }] }
      : { commits: [], files: [] };
  const io = { out: () => {}, write: writeFileSync, append: appendFileSync, credits: writeCredits };
  assert.equal(await main(["--apply"], run, io, root, { content: () => "text\n", tree: () => ({ tree: [] }) }), 0);

  const raw = changedFiles(root).sort();
  assert.deepEqual(raw, [...files].sort(), "apply rewrites pins, credits and WHATS_NEW");
  assert.ok(unexpected(raw).length > 0, "so the raw apply output cannot pass the WHATS_NEW-only guard");

  git(root, "commit", "-qam", "bump");
  assert.deepEqual(unexpected(changedFiles(root)), []);

  appendFileSync(join(root, WN), "- superpowers: polished\n"); // the polish step
  assert.deepEqual(unexpected(changedFiles(root)), []);

  appendFileSync(join(root, ".claude-plugin/marketplace.json"), " "); // a steered polish step
  writeFileSync(join(root, "evil.sh"), "x");
  assert.deepEqual(unexpected(changedFiles(root)).sort(), [".claude-plugin/marketplace.json", "evil.sh"]);
});
