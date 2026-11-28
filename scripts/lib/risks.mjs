import { filesInPath, underPath } from "./marketplace.mjs";

const TEXT = /\.(md|txt)$/i;
const IMAGE = /\.(png|jpe?g|gif|svg|webp)$/i;
const CONFIG = /\.(json|ya?ml|toml)$/i;
const NETWORK = /fetch\(|\bcurl\b|\bwget\b|child_process|spawn\(|exec\(/;
const URL_RE = /https?:\/\//;
const FRONTMATTER = /^\s*["']?(hooks|allowed-tools|mcpServers|model|tools|disallowedTools|permissionMode)["']?\s*:/;
// Claude Code runs !`cmd` inline and ```! fenced blocks; ~~~! is caught too.
const EXEC = ["```!", "~~~!", "!`"];
const base = (f) => f.split("/").pop();
const INSTRUCTION = (n) => /^skill\.md$/i.test(base(n)) || /(^|\/)(skills|agents|commands|output-styles)\//i.test(n);

// Every added or modified doc is also judged on its whole content; upstream.mjs fetches it
// (new at the target sha, old at the pin).
export const needsContent = (f) => TEXT.test(f.filename) && ["added", "modified"].includes(f.status);

// Like Claude Code 2.1.332: one BOM stripped, opens with ---, closes at the first later --- anywhere (even
// mid-line). Raw text through that closer (the whole file if none); null when the text does not open with ---.
function frontmatter(text) {
  const t = text.replace(/^﻿/, "");
  const s = t.trimStart();
  if (!s.startsWith("---")) return null;
  const end = s.indexOf("---", 3);
  return end < 0 ? t : t.slice(0, t.length - s.length + end + 3);
}
const first40 = (text) => text.split("\n").slice(0, 40).join("\n");

// Blunt by design: no YAML parsing, only byte-for-byte comparison.
function frontmatterChanged(f) {
  const old = f.oldContent ?? "";
  const [a, b] = [frontmatter(old), frontmatter(f.content)];
  // Instruction files without recognizable frontmatter on either side: the first 40 lines must match.
  if (INSTRUCTION(f.filename) && (a === null || b === null)) return first40(old) !== first40(f.content);
  return a !== b; // other docs: only when either side has frontmatter (a custom component path may load them)
}

function wholeFile(f) {
  const n = f.filename;
  if (f.contentError) return `could not read the full content of ${n}: ${f.contentError}`;
  if (typeof f.content !== "string" || (f.status === "modified" && typeof f.oldContent !== "string"))
    return `no full content to check for ${n}`;
  if (/\r(?!\n)/.test(f.content)) return `lone CR line break (YAML reads it as a new line) in ${n}`;
  if (frontmatterChanged(f)) return `changes the frontmatter (settings block) of ${n}`;
  if (EXEC.some((e) => f.content.includes(e))) return `contains a shell command (!\`...\`, \`\`\`! or ~~~!) in ${n}`;
  return null;
}

// Allowlist: the one reason a changed file is not safe, or null. Only text docs and images can auto-apply.
function reason(f, path) {
  const n = f.filename;
  const s = f.status;
  // filesInPath ignores case; only an exact match is the folder we reviewed (a rename out of it flags as renamed below).
  if (path && underPath(n, path) && !n.startsWith(path.replace(/\/?$/, "/"))) return `path matches the plugin folder only in letter case: ${n}`;
  const lines = (f.patch ?? "").split("\n");
  // GitHub's patch field has no "+++ b/" header, so every "+" line is an added line.
  const added = lines.filter((l) => l.startsWith("+")).map((l) => l.slice(1));
  const removed = lines.filter((l) => l.startsWith("-")).map((l) => l.slice(1));
  if (/^(LICENSE|COPYING|NOTICE)/i.test(base(n))) return `license ${s}: ${n}`;
  if (/(^|\/)hooks\//i.test(n)) return `hook file ${s}: ${n}`;
  if (/(^|\/)bin\//i.test(n)) return `executable in bin/ ${s}: ${n}`;
  if (added.some((l) => NETWORK.test(l))) return `network or process call added in ${n}`;
  if (IMAGE.test(n)) return ["added", "modified"].includes(s) && !f.patch ? null : `image ${s} with a text diff or unusual change: ${n}`;
  if (base(n) === ".mcp.json") return `MCP server config ${s}: ${n}`;
  if (base(n) === ".lsp.json") return `LSP server config ${s}: ${n}`;
  if (CONFIG.test(n)) return `manifest or config ${s} (can add hooks, MCP servers or permissions): ${n}`;
  if (!TEXT.test(n)) return `not a doc file (script or unknown type) ${s}: ${n}`;
  if (!f.patch) return `no diff available for ${n} (${s})`;
  if (!["added", "modified", "removed"].includes(s)) return `file ${s}, so its old content was not checked: ${n}`;
  if (s === "added" && INSTRUCTION(n)) return `new skill, agent, command or output style, needs human review: ${n}`;
  // Removing a key matters too: an agent that loses tools: inherits every tool.
  const key = [...added, ...removed].map((l) => l.match(FRONTMATTER)?.[1]).find(Boolean);
  if (key) return `adds or removes "${key}" setting in ${n}`;
  // A context line counts: an edit inside an existing ```! block runs too.
  if (lines.some((l) => /^[+ ]/.test(l) && (l.includes("```!") || l.includes("~~~!")))) return `changes a shell command block (\`\`\`! or ~~~!) in ${n}`;
  if (added.some((l) => l.includes("!`"))) return `adds a shell command line (!\`...\`) in ${n}`;
  if (INSTRUCTION(n) && added.some((l) => URL_RE.test(l))) return `adds a link to instructions in ${n}`;
  return needsContent(f) ? wholeFile(f) : null;
}

// Returns reasons an upstream change must not be auto-applied; [] = safe.
export const flagRisks = (files, path) => filesInPath(files, path).map((f) => reason(f, path)).filter(Boolean);

// The full file list at the target sha: a symlink can make a doc path load other content, a submodule hides files.
// Entries inside the plugin folder count, and so do the folder itself and its parents (any letter case).
export function treeRisks(tree, path) {
  if (!tree || tree.truncated || !Array.isArray(tree.tree)) return ["could not read the full file list at the new commit (truncated or failed)"];
  const atOrAbove = (p) => !!path && underPath(path.replace(/\/?$/, "/"), p);
  return tree.tree
    .filter((t) => (!path || underPath(t.path, path) || atOrAbove(t.path)) && (t.mode === "120000" || t.mode === "160000"))
    .map((t) => `${t.mode === "120000" ? "symlink" : "submodule"} in or above the plugin: ${t.path}`);
}
