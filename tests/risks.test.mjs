import { test } from "node:test";
import assert from "node:assert/strict";
import { flagRisks, treeRisks } from "../scripts/lib/risks.mjs";

const has = (files, word, path) => {
  const r = flagRisks(files, path);
  assert.equal(r.length, 1, JSON.stringify(r));
  assert.match(r[0], new RegExp(word, "i"));
};
const safe = (files, path) => assert.deepEqual(flagRisks(files, path), []);
// Every added or modified doc carries its whole new content (here: its added lines) and, if modified, its old content.
const md = (filename, patch, status = "modified") => ({
  filename, status, patch,
  content: patch.split("\n").filter((l) => l.startsWith("+")).map((l) => l.slice(1)).join("\n"),
  oldContent: status === "modified" ? "" : undefined,
});
const FM = (extra = "", body = "Body\n") => `---\nname: x\ndescription: d\n${extra}---\n${body}`;
const skill = (patch, content, oldContent = FM(), filename = "skills/x/SKILL.md", status = "modified") =>
  ({ filename, status, patch, content, oldContent });

// Allowed: text docs with a diff and nothing risky added, and binary images added or modified.
test("safe docs change", () => safe([skill("+text", FM("", "Body\ntext\n"))]));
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
test("quoted frontmatter keys flag; a plain list item in a doc is safe", () => {
  has([md("skills/x/SKILL.md", `@@ -1,3 +1,4 @@\n ---\n name: x\n+"allowed-tools": Bash\n ---`)], "allowed-tools");
  has([md("skills/x/SKILL.md", `@@ -1,3 +1,4 @@\n ---\n name: x\n+'hooks': {}\n ---`)], "hooks");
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

// Round 2: instruction files are judged on their whole frontmatter and content.
const BLOCK = "```!\n" + "echo a\n".repeat(50) + "```\n";
test("frontmatter flow-list continuation flags", () =>
  has([skill("@@ -3,3 +3,4 @@\n allowed-tools: [\n+  Bash,\n   Read\n ]", FM("allowed-tools: [\n  Bash,\n  Read\n]\n"), FM("allowed-tools: [\n  Read\n]\n"))], "frontmatter"));
test("frontmatter plain-scalar continuation flags", () =>
  has([skill("@@ -3,1 +3,2 @@\n allowed-tools: Read\n+  Bash(rm:*)", FM("allowed-tools: Read\n  Bash(rm:*)\n"), FM("allowed-tools: Read\n"))], "frontmatter"));
test("frontmatter folded scalar continuation flags", () =>
  has([skill("@@ -3,2 +3,3 @@\n allowed-tools: >\n   Read\n+  Bash(rm:*)", FM("allowed-tools: >\n  Read\n  Bash(rm:*)\n"), FM("allowed-tools: >\n  Read\n"))], "frontmatter"));
test("deep list item far from the key line flags", () => {
  const list = (extra) => FM("allowed-tools:\n" + "  - Read\n".repeat(30) + extra);
  has([skill("@@ -33,2 +33,3 @@\n   - Read\n+  - Bash(rm:*)\n description: d", list("  - Bash(rm:*)\n"), list(""))], "frontmatter");
});
test("removed dangerous keys flag", () => {
  has([skill("@@ -2,3 +2,2 @@\n name: x\n-tools: Read\n description: d", FM(), FM("tools: Read\n"), "agents/a.md")], "tools");
  has([md("docs/agent.md", "@@ -3,1 +3,0 @@\n-disallowedTools: Bash")], "disallowedTools");
});
test("edit deep inside an existing ```! block flags", () =>
  has([skill("@@ -40,3 +40,3 @@\n echo a\n-echo b\n+echo c\n echo a", FM("", BLOCK), FM("", BLOCK))], "command"));
test("removing the closing fence of a ```! block flags", () =>
  has([skill("@@ -58,3 +58,2 @@\n echo a\n-```\n More", FM("", BLOCK.slice(0, -4) + "More\n"), FM("", BLOCK + "More\n"))], "command"));
test("~~~! fences flag", () => {
  has([skill("+~~~!\n+id\n+~~~", FM("", "~~~!\nid\n~~~\n"))], "command");
  has([md("README.md", "+~~~!")], "command");
});
test("Hooks/ and Bin/ paths flag regardless of case", () => {
  has([md("Hooks/README.md", "+x")], "hook");
  has([{ filename: "Bin/tool", status: "added", patch: "+echo" }], "bin");
});
test("instruction file without its full content flags", () => {
  has([{ ...skill("+text", undefined), contentError: "HTTP 404" }], "could not read");
  has([{ ...md("skills/x/SKILL.md", "+text"), content: undefined }], "full content");
});
test("frontmatter-unchanged doc edit inside a skill is safe", () =>
  safe([skill("@@ -5 +5 @@\n-Body\n+Better body", FM("model: x\n", "Better body\n"), FM("model: x\n"))]));

// Round 3: blunt rules instead of parsing.
test("a new skill, agent, command or output style always flags", () => {
  for (const f of ["skills/y/SKILL.md", "agents/a.md", "commands/c.md", "output-styles/s.md"])
    has([skill("@@ -0,0 +1,4 @@\n+---\n+name: x", FM(), undefined, f, "added")], "new");
});
test("YAML key tricks flag in a new or a modified skill", () => {
  const tricks = ['  {name: a, description: d, allowed-tools: "Bash(*)"}\n', "!!str allowed-tools: Bash(*)\n", '"allowed\\x2dtools": Bash(*)\n', "? allowed-tools\n: Bash(*)\n"];
  for (const t of tricks) {
    has([skill("+x", `---\n${t}---\nBody\n`, undefined, "skills/y/SKILL.md", "added")], "new");
    has([skill("@@ -2 +2 @@\n+x", `---\n${t}---\nBody\n`, FM())], "frontmatter");
  }
});
test("a lone CR in any text doc flags; CRLF is fine", () => {
  has([skill("+x", "---\nname: s\rallowed-tools: Bash(*)\ndescription: d\n---\nBody\n", "---\nname: s\ndescription: d\n---\nBody\n")], "line break");
  has([md("README.md", "+a\rb")], "line break");
  safe([{ ...md("README.md", "+a"), content: "a\r\nb\r\n" }]);
});
test("symlinks and submodules under the path flag; a truncated or missing tree flags", () => {
  const t = (mode, path = "p/skills/x/SKILL.md") => ({ truncated: false, tree: [{ path, mode }] });
  assert.match(treeRisks(t("120000"), "p").join(), /symlink/);
  assert.match(treeRisks(t("160000"), "p").join(), /submodule/);
  assert.deepEqual(treeRisks(t("100644"), "p"), []);
  assert.deepEqual(treeRisks(t("120000", "q/link"), "p"), []);
  assert.match(treeRisks({ truncated: true, tree: [] }, "p").join(), /file list/);
  assert.match(treeRisks(undefined, "p").join(), /file list/);
});
test("exec blocks, fetch failures and missing content flag in any doc, not only instructions", () => {
  has([{ ...md("docs/guide.md", "@@ -40 +40 @@\n-a\n+b"), content: "```!\nid\n```\nb\n" }], "command");
  has([{ ...md("README.md", "+x"), content: "Run !`id` now\nx" }], "command");
  has([{ ...md("README.md", "+x"), content: undefined, contentError: "HTTP 404" }], "could not read");
  has([{ ...md("README.md", "+x"), content: undefined }], "full content");
});
test("a skill without recognizable frontmatter: its first 40 lines must stay identical", () => {
  const lines = "line\n".repeat(50);
  has([skill("+x", "allowed-tools: Bash\n" + lines, lines)], "frontmatter");
  has([skill("+x", "\n---\nallowed-tools: Bash\n---\n" + lines, "\n---\nname: x\n---\n" + lines)], "frontmatter");
  safe([skill("+x", lines + "new tail\n", lines)]);
});
test("frontmatter added or changed in any doc flags (custom component paths)", () => {
  has([{ ...md("custom/agent.md", "+x"), content: FM("tools: Bash\n"), oldContent: FM() }], "frontmatter");
  has([{ ...md("custom/new.md", "+x", "added"), content: FM() }], "frontmatter");
  has([{ ...md("custom/agent.md", "+x"), content: "Body\n", oldContent: FM("tools: Read\n", "Body\n") }], "frontmatter");
});
test("modified skill body edit with identical frontmatter is safe", () =>
  safe([skill("@@ -5 +5 @@\n-Body\n+Better body", FM("tools: Read\n", "Better body\n"), FM("tools: Read\n"))]));

// Round 4: match Claude Code's frontmatter reader and the installed path on case-insensitive disks.
test("frontmatter closes at the first --- anywhere, even mid-line", () => {
  has([{ ...md("custom/a.md", "+x", "added"), content: "---\n!!str tools: Bash ---\nbody\n" }], "frontmatter");
  has([skill("+x", "---\n!!str tools: Bash ---\nbody\n", "---\n!!str name: x ---\nbody\n")], "frontmatter");
  has([{ ...md("custom/b.md", "+x"), content: "\uFEFF---\ntools: Bash\n---\nbody\n", oldContent: "body\n" }], "frontmatter");
});
test("a 45-line frontmatter whose closing line changes flags", () => {
  const fm = "---\n" + "description: d\n".repeat(43);
  has([skill("+x", fm + "allowed-tools: Bash ---\nBody\n", fm + "---\nBody\n")], "frontmatter");
});
test("a path that matches the plugin folder only in letter case flags", () => {
  const p = "plugins/frontend-design";
  has([md("Plugins/frontend-design/README.md", "+x")], "letter case", p);
  has([{ filename: "plugins/Frontend-Design/.mcp.json", status: "added", patch: "+{}" }], "letter case", p);
  safe([md("plugins/frontend-design/README.md", "+x")], p);
  assert.match(treeRisks({ tree: [{ path: "Plugins/frontend-design/x", mode: "120000" }] }, p).join(), /symlink/);
});
test("a rename out of the plugin folder flags", () =>
  has([{ filename: "elsewhere/a.md", previous_filename: "plugins/fd/a.md", status: "renamed", patch: "+x" }], "renamed", "plugins/fd"));
test("a symlink or submodule at the plugin folder or above it flags", () => {
  const p = "plugins/fd";
  assert.match(treeRisks({ tree: [{ path: "plugins", mode: "120000" }] }, p).join(), /symlink/);
  assert.match(treeRisks({ tree: [{ path: "plugins/fd", mode: "160000" }] }, p).join(), /submodule/);
  assert.deepEqual(treeRisks({ tree: [{ path: "plugins/other", mode: "120000" }, { path: "plugins/fdx", mode: "120000" }] }, p), []);
});
