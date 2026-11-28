import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../plugins/${p}`, import.meta.url), "utf8");

test("guide frontmatter + rules fit 300 tokens (chars / 4)", () => {
  const front = read("ready-guide/skills/guide/SKILL.md").match(/^---\n[\s\S]*?\n---\n/)?.[0];
  assert.ok(front, "SKILL.md has frontmatter");
  const tokens = (front.length + read("ready-rules/rules.md").length) / 4;
  assert.ok(tokens <= 300, `${tokens} tokens`);
});

// A store install has no session-start hook, so the guide must carry the same rules.
test("the guide carries every session-start rule", () => {
  const guide = read("ready-guide/skills/guide/SKILL.md");
  for (const line of read("ready-rules/rules.md").split("\n").filter((l) => l.startsWith("- "))) {
    assert.ok(guide.includes(line), line);
  }
});
