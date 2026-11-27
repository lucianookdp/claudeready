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
