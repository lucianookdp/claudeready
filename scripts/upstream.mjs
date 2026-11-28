import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { writeCredits } from "./credits.mjs";
import { fileURLToPath } from "node:url";
import { readMarketplace, bumpEntry, filesInPath } from "./lib/marketplace.mjs";
import { flagRisks, needsContent } from "./lib/risks.mjs";
import { whatsNewLine } from "./whats-new.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
export const whatsNewFiles = { en: "plugins/claudeready-core/WHATS_NEW.md", "pt-BR": "plugins/claudeready-core/WHATS_NEW.pt-BR.md" };

const gh = (endpoint) =>
  JSON.parse(execFileSync("gh", ["api", endpoint], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }));

function ghCompare(owner, repo, sha, path) {
  const cmp = gh(`repos/${owner}/${repo}/compare/${sha}...HEAD?per_page=250`);
  // Commits touching the path, newest first, so subjects exclude other plugins' commits.
  if (path && cmp.commits.length)
    cmp.pathCommits = gh(`repos/${owner}/${repo}/commits?sha=${cmp.commits.at(-1).sha}&path=${path}&per_page=100`).map((c) => c.sha);
  return cmp;
}

// One file's raw text at an exact commit.
const ghContent = (owner, repo, path, ref) =>
  execFileSync("gh", ["api", "-H", "Accept: application/vnd.github.raw", `repos/${owner}/${repo}/contents/${path.split("/").map(encodeURIComponent).join("/")}?ref=${ref}`], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

// run(owner, repo, sha, path) -> compare payload; content(owner, repo, path, ref) -> file text; both injectable for tests.
// A fake run without a content fake never reaches the network: its instruction files just come out risky.
// Compare returns at most 250 commits per page; a longer gap is reported as an error rather than guessed.
export async function checkAll(marketplace, run, content = run === ghCompare ? ghContent : undefined) {
  const lines = [];
  for (const e of marketplace.plugins.filter((p) => typeof p.source !== "string")) {
    const { url, sha, path } = e.source;
    const line = { name: e.name, from: sha, risks: [], commits: [] };
    try {
      const [, owner, repo] = url.match(/github\.com\/([^/]+)\/(.+?)(?:\.git)?$/);
      const cmp = await run(owner, repo, sha, path);
      if (cmp.status === "diverged" || cmp.status === "behind")
        throw new Error(`upstream history rewritten (compare status ${cmp.status}): pinned commit is not an ancestor of HEAD`);
      if (cmp.total_commits > cmp.commits.length)
        throw new Error(`compare truncated: ${cmp.commits.length} of ${cmp.total_commits} commits`);
      // GitHub lists at most 300 changed files; a risk check on a partial list would be a guess.
      if ((cmp.files?.length ?? 0) >= 300) throw new Error("compare files truncated");
      if (filesInPath(cmp.files ?? [], path).length) {
        line.to = cmp.commits.at(-1).sha;
        for (const f of filesInPath(cmp.files, path).filter(needsContent)) {
          try {
            if (!content) throw new Error("no content fetcher");
            f.content = await content(owner, repo, f.filename, line.to);
            if (f.status === "modified") f.oldContent = await content(owner, repo, f.filename, sha);
          } catch (err) {
            f.contentError = String(err.message ?? err).split("\n")[0];
          }
        }
        line.risks = flagRisks(cmp.files, path);
        const mine = path ? cmp.commits.filter((c) => (cmp.pathCommits ?? []).includes(c.sha)) : cmp.commits;
        line.commits = mine.map((c) => c.commit.message.split("\n")[0]);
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

// root: the repo to read and write (a temp copy in tests).
export async function main(args, run = ghCompare, io = { out: (s) => console.log(s), write: writeFileSync, append: appendFileSync, credits: writeCredits }, root = repoRoot, content) {
  const marketplaceFile = join(root, ".claude-plugin/marketplace.json");
  const marketplace = readMarketplace(marketplaceFile);
  const lines = await checkAll(marketplace, run, content);
  lines.forEach((l) => io.out(JSON.stringify(l)));
  if (args.includes("--apply") && !args.includes("--dry-run")) {
    const safe = lines.filter((l) => l.to && !l.risks.length && !l.error);
    if (safe.length) {
      const updated = applyUpdates(marketplace, lines);
      io.write(marketplaceFile, JSON.stringify(updated, null, 2) + "\n");
      io.credits(updated, root);
      for (const [lang, file] of Object.entries(whatsNewFiles)) {
        const path = join(root, file);
        if (!existsSync(path)) io.write(path, "");
        io.append(path, safe.map((l) => `- ${whatsNewLine(l.name, l.commits, lang)}\n`).join(""));
      }
    }
  }
  return lines.some((l) => l.error) ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = await main(process.argv.slice(2));
