import { filesInPath } from "./marketplace.mjs";

const SCRIPT = /\.(js|mjs|cjs|ts|sh|ps1|cmd|bat|py)$/i;
const NETWORK = /https?:\/\/|fetch\(|curl |wget |child_process|spawn\(|exec\(/;
const base = (f) => f.split("/").pop();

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
    if (added.some((l) => NETWORK.test(l))) reasons.push(`network or process call added in ${n}`);
    if (/(plugin|marketplace)\.json$/.test(n) && added.some((l) => l.includes("permissions")))
      reasons.push(`permissions changed in manifest ${n}`);
  }
  return reasons;
}
