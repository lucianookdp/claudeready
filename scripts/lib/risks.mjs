import { filesInPath } from "./marketplace.mjs";

const TEXT = /\.(md|txt)$/i;
const IMAGE = /\.(png|jpe?g|gif|svg|webp)$/i;
const CONFIG = /\.(json|ya?ml|toml)$/i;
const NETWORK = /fetch\(|curl |wget |child_process|spawn\(|exec\(/;
const URL_RE = /https?:\/\//;
const FRONTMATTER = /^\s*(hooks|allowed-tools|mcpServers|model)\s*:/;
const base = (f) => f.split("/").pop();
const INSTRUCTION = (n) => base(n) === "SKILL.md" || /(^|\/)(skills|agents|commands)\//.test(n);

// Allowlist: the one reason a changed file is not safe, or null. Only text docs and images can auto-apply.
function reason(f) {
  const n = f.filename;
  const s = f.status;
  const added = (f.patch ?? "").split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1));
  if (/^(LICENSE|COPYING|NOTICE)/i.test(base(n))) return `license ${s}: ${n}`;
  if (/(^|\/)hooks\//.test(n)) return `hook file ${s}: ${n}`;
  if (/(^|\/)bin\//.test(n)) return `executable in bin/ ${s}: ${n}`;
  if (added.some((l) => NETWORK.test(l))) return `network or process call added in ${n}`;
  if (IMAGE.test(n)) return ["added", "modified"].includes(s) && !f.patch ? null : `image ${s} with a text diff or unusual change: ${n}`;
  if (base(n) === ".mcp.json") return `MCP server config ${s}: ${n}`;
  if (base(n) === ".lsp.json") return `LSP server config ${s}: ${n}`;
  if (CONFIG.test(n)) return `manifest or config ${s} (can add hooks, MCP servers or permissions): ${n}`;
  if (!TEXT.test(n)) return `not a doc file (script or unknown type) ${s}: ${n}`;
  if (!f.patch) return `no diff available for ${n} (${s})`;
  const key = added.map((l) => l.match(FRONTMATTER)?.[1]).find(Boolean);
  if (key) return `adds "${key}" setting in ${n}`;
  if (added.some((l) => l.includes("!`"))) return `adds a shell command line (!\`...\`) in ${n}`;
  if (INSTRUCTION(n) && added.some((l) => URL_RE.test(l))) return `adds a link to instructions in ${n}`;
  return null;
}

// Returns reasons an upstream change must not be auto-applied; [] = safe.
export const flagRisks = (files, path) => filesInPath(files, path).map(reason).filter(Boolean);
