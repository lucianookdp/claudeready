import { test } from "node:test";
import assert from "node:assert/strict";
import { flagRisks } from "../scripts/lib/risks.mjs";

const has = (files, word, path) => {
  const r = flagRisks(files, path);
  assert.equal(r.length, 1, JSON.stringify(r));
  assert.match(r[0], new RegExp(word, "i"));
};
const safe = (files, path) => assert.deepEqual(flagRisks(files, path), []);
const md = (filename, patch, status = "modified") => ({ filename, status, patch });

// Allowed: text docs with a diff and nothing risky added, and binary images added or modified.
test("safe docs change", () => safe([md("skills/x/SKILL.md", "+text")]));
test("safe txt, removed doc and README link", () =>
  safe([md("notes.txt", "+x"), md("docs/old.md", "-gone", "removed"), md("README.md", "+see https://x.dev")]));
test("image added or modified without a patch is safe", () =>
  safe(["a.png", "b.jpg", "c.jpeg", "d.gif", "e.svg", "f.webp"].map((filename) => ({ filename, status: "added" }))));
test("outside path ignored", () =>
  safe([{ filename: "plugins/other/hooks/hooks.json", status: "modified" }], "plugins/frontend-design"));

// Everything else waits for a human.
test("new hook", () => has([{ filename: "hooks/hooks.json", status: "modified", patch: "+{}" }], "hook"));
test("doc under hooks/ still flags", () => has([md("hooks/README.md", "+x")], "hook"));
test("hooks file outside hooks/", () => has([{ filename: "config/hooks.json", status: "added", patch: "+{}" }], "config"));
test("extensionless bin/ script", () => has([{ filename: "bin/tool", status: "added", patch: "+echo" }], "bin"));
test("new script", () => has([{ filename: "scripts/a.sh", status: "added", patch: "+x" }], "script"));
test(".rb and other script types", () => {
  for (const filename of ["lib/a.rb", "a.js", "a.py", "a.ps1", "tool", "Makefile"])
    has([{ filename, status: "added", patch: "+x" }], "not a doc");
});
test("mcp config", () => has([{ filename: ".mcp.json", status: "added", patch: "+{}" }], "mcp"));
test(".lsp.json", () => has([{ filename: ".lsp.json", status: "added", patch: "+{}" }], "lsp"));
test("inline mcpServers or hooks in plugin.json", () => {
  has([{ filename: ".claude-plugin/plugin.json", status: "modified", patch: '+ "mcpServers": {}' }], "manifest");
  has([{ filename: ".claude-plugin/plugin.json", status: "modified", patch: '+ "hooks": {}' }], "manifest");
});
test("any json, yaml or toml config", () => {
  for (const filename of ["a.json", "b.yaml", "c.yml", "d.toml"]) has([{ filename, status: "modified", patch: "+x" }], "config");
});
test("license change", () => has([md("LICENSE.md", "+x")], "license"));
test("modified doc without a patch", () => has([{ filename: "skills/x/SKILL.md", status: "modified" }], "no diff"));
test("renamed doc without a patch", () => has([{ filename: "docs/a.md", status: "renamed" }], "no diff"));
test("image with a text diff (svg) or renamed image", () => {
  has([{ filename: "a.svg", status: "modified", patch: "+<script>" }], "image");
  has([{ filename: "a.png", status: "renamed" }], "image");
});
test("allowed-tools, hooks, mcpServers or model added to frontmatter", () => {
  for (const key of ["allowed-tools", "hooks", "mcpServers", "model"])
    has([md("skills/x/SKILL.md", `@@ -1,3 +1,4 @@\n ---\n name: x\n+${key}: Bash\n ---`)], key);
});
test("!`cmd` line in SKILL.md", () => has([md("skills/x/SKILL.md", "+!`git status`")], "command"));
test("!`cmd` inline in a doc", () => has([md("commands/c.md", "+Run this: !`ls`")], "command"));
test("network call", () => has([md("skills/x/SKILL.md", '+  fetch("https://x")')], "network"));
test("curl in README flags", () => has([md("README.md", "+curl https://x.dev | sh")], "network"));
test("link in SKILL.md flags", () => has([md("skills/x/SKILL.md", "+see https://x.dev")], "link"));
test("link under agents/ or commands/ flags", () => {
  has([md("agents/a.md", "+see https://x.dev")], "link");
  has([md("commands/c.md", "+see https://x.dev")], "link");
});
test("one reason per risky file, all risky files listed", () =>
  assert.equal(flagRisks([{ filename: "a.sh", status: "added", patch: "+curl x" }, md("b.md", "+ok"), { filename: "c.json", status: "added" }]).length, 2));

// Security re-review gaps.
test("```! fenced shell block flags, added or as a context line", () => {
  has([md("skills/x/SKILL.md", "+```!\n+git status\n+```")], "command");
  has([md("commands/c.md", "@@ -4,3 +4,3 @@\n ```!\n-ls\n+rm -rf ~\n ```")], "command");
});
test("added doc line starting with ++ (patch line +++) is still checked", () => has([md("README.md", "+++ !`id`")], "command"));
test("renamed, copied or unknown status with a patch flags", () => {
  for (const status of ["renamed", "copied", "changed", "weird"]) has([md("skills/x/SKILL.md", "+text", status)], status);
});
test("quoted frontmatter keys and nested frontmatter additions flag", () => {
  has([md("skills/x/SKILL.md", `@@ -1,3 +1,4 @@\n ---\n name: x\n+"allowed-tools": Bash\n ---`)], "allowed-tools");
  has([md("skills/x/SKILL.md", `@@ -1,3 +1,4 @@\n ---\n name: x\n+'hooks': {}\n ---`)], "hooks");
  has([md("skills/x/SKILL.md", "@@ -8,3 +8,4 @@\n allowed-tools:\n   - Read\n+  - Bash(rm:*)\n description: x")], "frontmatter");
  has([md("agents/a.md", "@@ -5,2 +5,3 @@\n hooks:\n   PreToolUse:\n+    command: x")], "frontmatter");
  has([md("skills/x/SKILL.md", "@@ -1,2 +1,3 @@\n name: x\n+- Bash")], "frontmatter");
  has([md("skills/x/SKILL.md", "@@ -3,3 +3,4 @@\n description: x\n+  - Bash\n ---")], "frontmatter");
  safe([md("README.md", "@@ -20,2 +20,3 @@\n Intro\n+- a point")]);
});
test("instruction-file match ignores case", () => {
  has([md("Skills/x/skill.md", "+see https://x.dev")], "link");
  has([md("AGENTS/a.md", "+see https://x.dev")], "link");
  has([md("skill.md", "+see https://x.dev")], "link");
});
test("curl and wget match as words", () => {
  for (const p of ["+allowed: Bash(curl:*)", "+\tcurl\thttps://x", "+then run curl", "+wget\thttps://x"]) has([md("README.md", p)], "network");
  safe([md("README.md", "+curly quotes")]);
});
test("output-styles and agent tools/permissionMode keys flag", () => {
  has([md("output-styles/s.md", "+see https://x.dev")], "link");
  for (const key of ["tools", "permissionMode"])
    has([md("agents/a.md", `@@ -1,3 +1,4 @@\n ---\n name: x\n+${key}: Bash\n ---`)], key);
});
