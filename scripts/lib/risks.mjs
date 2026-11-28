import { filesInPath } from "./marketplace.mjs";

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

// Raw text from the opening --- line through the first later line that is --- after trimming; null if none.
function frontmatter(text) {
  const lines = text.split("\n");
  if (lines[0].trim() !== "---") return null;
  const end = lines.findIndex((l, i) => i > 0 && l.trim() === "---");
  return end < 0 ? null : lines.slice(0, end + 1).join("\n");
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
export const flagRisks = (files, path) => filesInPath(files, path).map(reason).filter(Boolean);

// The full file list at the target sha: a symlink can make a doc path load other content, a submodule hides files.
export function treeRisks(tree, path) {
  if (!tree || tree.truncated || !Array.isArray(tree.tree)) return ["could not read the full file list at the new commit (truncated or failed)"];
  return filesInPath(tree.tree.map((t) => ({ filename: t.path, mode: t.mode })), path)
    .filter((t) => t.mode === "120000" || t.mode === "160000")
    .map((t) => `${t.mode === "120000" ? "symlink" : "submodule"} in the plugin: ${t.filename}`);
}
