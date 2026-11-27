import { filesInPath } from "./marketplace.mjs";

const SCRIPT = /\.(js|mjs|cjs|ts|sh|ps1|cmd|bat|py)$/i;
const NETWORK = /fetch\(|curl |wget |child_process|spawn\(|exec\(/;
const URL_RE = /https?:\/\//;
const DOC = /\.(md|txt|svg|png|jpg|gif)$/i;
const base = (f) => f.split("/").pop();
const INSTRUCTION = (n) => base(n) === "SKILL.md" || /(^|\/)(skills|agents|commands)\//.test(n);

// Returns reasons an upstream change must not be auto-applied; [] = safe.
export function flagRisks(files, path) {
  const reasons = [];
  for (const f of filesInPath(files, path)) {
    const n = f.filename;
    if (/(^|\/)hooks\//.test(n) || /hooks\.json$/.test(n)) reasons.push(`hook file ${f.status}: ${n}`);
    if (SCRIPT.test(n)) reasons.push(`script file ${f.status}: ${n}`);
    if (base(n) === ".mcp.json") reasons.push(`MCP config ${f.status}: ${n}`);
    if (/^LICENSE/i.test(base(n))) reasons.push(`license ${f.status}: ${n}`);
    const added = (f.patch ?? "").split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++"));
    if (added.some((l) => NETWORK.test(l) || (URL_RE.test(l) && (!DOC.test(n) || INSTRUCTION(n))))) reasons.push(`network or process call added in ${n}`);
    if (/(plugin|marketplace)\.json$/.test(n) && added.some((l) => l.includes("permissions")))
      reasons.push(`permissions changed in manifest ${n}`);
  }
  return reasons;
}
