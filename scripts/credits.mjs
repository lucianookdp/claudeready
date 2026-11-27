import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readMarketplace } from "./lib/marketplace.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));

// File (relative to the repo root) -> language of its table headers.
export const targets = {
  "README.md": "en",
  "README.pt-BR.md": "pt-BR",
  "plugins/claudeready-core/skills/credits/SKILL.md": "en",
};

const headers = {
  en: ["Plugin", "Author", "License", "Link", "Pinned"],
  "pt-BR": ["Plugin", "Autor", "Licença", "Link", "Versão fixada"],
};
const linkLabel = { en: "source", "pt-BR": "fonte" };

const link = ({ source }) => {
  const repo = source.url.replace(/\.git$/, "");
  return `${repo}/tree/${source.sha}${source.path ? "/" + source.path : ""}`;
};

export function creditsTable(marketplace, lang = "en") {
  const rows = marketplace.plugins
    .filter((p) => typeof p.source !== "string")
    .map((p) => `| ${p.name} | ${p.author.name} | ${p.license} | [${linkLabel[lang]}](${link(p)}) | \`${p.source.sha.slice(0, 7)}\` |`);
  const h = headers[lang];
  return [`| ${h.join(" | ")} |`, `|${h.map(() => " --- |").join("")}`, ...rows].join("\n");
}

const blockRe = /(<!-- credits:start -->\n)[\s\S]*?(<!-- credits:end -->)/;
const render = (text, table) => text.replace(blockRe, (_, a, b) => a + table + "\n" + b);

export function checkCredits(marketplace, root = repoRoot) {
  return Object.entries(targets)
    .filter(([f, lang]) => {
      const text = readFileSync(root + "/" + f, "utf8");
      return !blockRe.test(text) || render(text, creditsTable(marketplace, lang)) !== text;
    })
    .map(([f]) => f);
}

export function writeCredits(marketplace, root = repoRoot) {
  for (const [f, lang] of Object.entries(targets)) {
    const path = root + "/" + f;
    const text = readFileSync(path, "utf8");
    if (!blockRe.test(text)) throw new Error(`${f}: credits markers not found`);
    writeFileSync(path, render(text, creditsTable(marketplace, lang)));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const mk = readMarketplace();
  if (process.argv.includes("--check")) {
    const stale = checkCredits(mk);
    if (stale.length) console.error(`Credits out of date: ${stale.join(", ")}. Run: node scripts/credits.mjs`);
    process.exitCode = stale.length ? 1 : 0;
  } else writeCredits(mk);
}
