import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readMarketplace, upstreamEntries, bumpEntry, filesInPath } from "./lib/marketplace.mjs";
import { flagRisks } from "./lib/risks.mjs";
import { whatsNewLine } from "./whats-new.mjs";

const marketplaceFile = new URL("../.claude-plugin/marketplace.json", import.meta.url);
const whatsNewFiles = { en: "plugins/claudeready/WHATS_NEW.md", "pt-BR": "plugins/claudeready/WHATS_NEW.pt-BR.md" };

const ghCompare = (owner, repo, sha) =>
  JSON.parse(
    execFileSync("gh", ["api", `repos/${owner}/${repo}/compare/${sha}...HEAD`], {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    }),
  );

// run(owner, repo, sha, path) -> compare payload; injectable for tests.
// shortcut: compare API caps files at 300 and commits at 250, upgrade if an upstream outgrows that between runs.
export async function checkAll(marketplace, run) {
  const lines = [];
  for (const e of marketplace.plugins.filter((p) => typeof p.source !== "string")) {
    const { url, sha, path } = e.source;
    const line = { name: e.name, from: sha, risks: [], commits: [] };
    try {
      const [, owner, repo] = url.match(/github\.com\/([^/]+)\/(.+?)(?:\.git)?$/);
      const cmp = await run(owner, repo, sha, path);
      if (filesInPath(cmp.files ?? [], path).length) {
        line.to = cmp.commits.at(-1).sha;
        line.risks = flagRisks(cmp.files, path);
        line.commits = cmp.commits.map((c) => c.commit.message.split("\n")[0]);
      }
    } catch (err) {
      line.error = String(err.message ?? err);
    }
    lines.push(line);
  }
  return lines;
}

export const applyUpdates = (marketplace, lines) =>
  lines.filter((l) => l.to && !l.risks.length && !l.error).reduce((m, l) => bumpEntry(m, l.name, l.to), marketplace);

export async function main(args, run = ghCompare, io = { out: (s) => console.log(s), write: writeFileSync }) {
  const marketplace = readMarketplace();
  const lines = await checkAll(marketplace, run);
  lines.forEach((l) => io.out(JSON.stringify(l)));
  if (args.includes("--apply") && !args.includes("--dry-run")) {
    const safe = lines.filter((l) => l.to && !l.risks.length && !l.error);
    if (safe.length) {
      io.write(marketplaceFile, JSON.stringify(applyUpdates(marketplace, lines), null, 2) + "\n");
      for (const [lang, file] of Object.entries(whatsNewFiles)) {
        const path = new URL(`../${file}`, import.meta.url);
        if (!existsSync(path)) writeFileSync(path, "");
        appendFileSync(path, safe.map((l) => `- ${whatsNewLine(l.name, l.commits, lang)}\n`).join(""));
      }
    }
  }
  return lines.some((l) => l.error) ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = await main(process.argv.slice(2));
