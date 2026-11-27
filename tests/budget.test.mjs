import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../plugins/claudeready-core/${p}`, import.meta.url), "utf8");

test("guide frontmatter + rules fit 300 tokens (chars / 4)", () => {
  const front = read("skills/claudeready/SKILL.md").match(/^---\n[\s\S]*?\n---\n/)?.[0];
  assert.ok(front, "SKILL.md has frontmatter");
  const tokens = (front.length + read("rules.md").length) / 4;
  assert.ok(tokens <= 300, `${tokens} tokens`);
});
