import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { whatsNewFiles } from "./upstream.mjs";

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).split("\n").filter(Boolean);

// Tracked changes since the last commit, plus new untracked files.
export const changedFiles = (cwd) => [
  ...git(cwd, "diff", "--name-only", "HEAD"),
  ...git(cwd, "ls-files", "--others", "--exclude-standard"),
];

export const unexpected = (files, allowed = Object.values(whatsNewFiles)) => files.filter((f) => !allowed.includes(f));

// Run after committing the deterministic --apply output: only the WHATS_NEW files may differ from HEAD.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const bad = unexpected(changedFiles(process.cwd()));
  if (bad.length) console.error(`Unexpected changes, aborting:\n${bad.join("\n")}`);
  process.exitCode = bad.length ? 1 : 0;
}
