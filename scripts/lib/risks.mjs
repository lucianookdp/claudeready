import { filesInPath } from "./marketplace.mjs";

const TEXT = /\.(md|txt)$/i;
const IMAGE = /\.(png|jpe?g|gif|svg|webp)$/i;
const CONFIG = /\.(json|ya?ml|toml)$/i;
const NETWORK = /fetch\(|\bcurl\b|\bwget\b|child_process|spawn\(|exec\(/;
const URL_RE = /https?:\/\//;
const FRONTMATTER = /^\s*["']?(hooks|allowed-tools|mcpServers|model|tools|disallowedTools|permissionMode)["']?\s*:/;
const NESTED = /^(\s*-(\s|$)|\s+["']?[\w-]+["']?\s*:)/; // a YAML list item or an indented key
// A hunk that may sit in frontmatter: it starts at line 1, or shows a --- line or a dangerous key.
const nearFrontmatter = (h) => /^@@ -\d+(,\d+)? \+1[ ,]/.test(h[0]) || h.some((l) => /^.---\s*$/.test(l) || FRONTMATTER.test(l.slice(1)));
const hunks = (patch) => patch.split(/\n(?=@@ )/).map((h) => h.split("\n"));
// Claude Code runs !`cmd` inline and ```! fenced blocks; ~~~! is caught too.
const EXEC = ["```!", "~~~!", "!`"];
const base = (f) => f.split("/").pop();
const INSTRUCTION = (n) => /^skill\.md$/i.test(base(n)) || /(^|\/)(skills|agents|commands|output-styles)\//i.test(n);

// Instruction docs are also judged on their whole content; upstream.mjs fetches it (new at the target sha, old at the pin).
export const needsContent = (f) => INSTRUCTION(f.filename) && TEXT.test(f.filename) && ["added", "modified"].includes(f.status);

// Frontmatter lines from the first --- up to the first exact --- line (or the end), a superset of what any parser reads.
function frontmatter(text) {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim() !== "");
  if (lines[start]?.trim() !== "---") return null;
  const end = lines.findIndex((l, i) => i > start && l === "---");
  return lines.slice(start + 1, end < 0 ? undefined : end);
}
const onlyNameAndDescription = (fm) => fm.every((l) => !l.trim() || /^(name|description)\s*:/.test(l) || /^\s+\S/.test(l));

function wholeFile(f) {
  const n = f.filename;
  if (f.contentError) return `could not read the full content of ${n}: ${f.contentError}`;
  if (typeof f.content !== "string" || (f.status === "modified" && typeof f.oldContent !== "string"))
    return `no full content to check for instruction file ${n}`;
  const fm = frontmatter(f.content);
  const changed = f.status === "added" ? fm && !onlyNameAndDescription(fm) : JSON.stringify(fm) !== JSON.stringify(frontmatter(f.oldContent));
  if (changed) return `changes the frontmatter (settings block) of ${n}`;
  if (EXEC.some((e) => f.content.includes(e))) return `contains a shell command (!\`...\`, \`\`\`! or ~~~!) in ${n}`;
  return null;
}

// Allowlist: the one reason a changed file is not safe, or null. Only text docs and images can auto-apply.
function reason(f) {
  const n = f.filename;
  const s = f.status;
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
  // Removing a key matters too: an agent that loses tools: inherits every tool.
  const key = [...added, ...removed].map((l) => l.match(FRONTMATTER)?.[1]).find(Boolean);
  if (key) return `adds or removes "${key}" setting in ${n}`;
  if (!INSTRUCTION(n) && /\.md$/i.test(n) && hunks(f.patch).some((h) => nearFrontmatter(h) && h.some((l) => l.startsWith("+") && NESTED.test(l.slice(1)))))
    return `adds a frontmatter list item or nested setting in ${n}`;
  // A context line counts: an edit inside an existing ```! block runs too.
  if (lines.some((l) => /^[+ ]/.test(l) && (l.includes("```!") || l.includes("~~~!")))) return `changes a shell command block (\`\`\`! or ~~~!) in ${n}`;
  if (added.some((l) => l.includes("!`"))) return `adds a shell command line (!\`...\`) in ${n}`;
  if (INSTRUCTION(n) && added.some((l) => URL_RE.test(l))) return `adds a link to instructions in ${n}`;
  return needsContent(f) ? wholeFile(f) : null;
}

// Returns reasons an upstream change must not be auto-applied; [] = safe.
export const flagRisks = (files, path) => filesInPath(files, path).map(reason).filter(Boolean);
