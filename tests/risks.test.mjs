import { test } from "node:test";
import assert from "node:assert/strict";
import { flagRisks } from "../scripts/lib/risks.mjs";

const has = (files, word, path) => {
  const r = flagRisks(files, path);
  assert.equal(r.length, 1, JSON.stringify(r));
  assert.match(r[0], new RegExp(word, "i"));
};

test("safe docs change", () => {
  assert.deepEqual(flagRisks([{ filename: "skills/x/SKILL.md", status: "modified", patch: "+text" }]), []);
});
test("new hook", () => has([{ filename: "hooks/hooks.json", status: "modified" }], "hook"));
test("new script", () => has([{ filename: "scripts/a.sh", status: "added" }], "script"));
test("network call", () =>
  has([{ filename: "skills/x/SKILL.md", status: "modified", patch: '+  fetch("https://x")' }], "network"));
test("license change", () => has([{ filename: "LICENSE", status: "modified" }], "license"));
test("mcp config", () => has([{ filename: ".mcp.json", status: "added" }], "mcp"));
test("permissions in manifest", () =>
  has([{ filename: ".claude-plugin/plugin.json", status: "modified", patch: '+ "permissions": {}' }], "permissions"));
test("outside path ignored", () =>
  assert.deepEqual(
    flagRisks([{ filename: "plugins/other/hooks/hooks.json", status: "modified" }], "plugins/frontend-design"),
    [],
  ));
test("link in README is safe", () =>
  assert.deepEqual(flagRisks([{ filename: "README.md", status: "modified", patch: "+see https://x.dev" }]), []));
test("link in SKILL.md flags", () =>
  has([{ filename: "skills/x/SKILL.md", status: "modified", patch: "+see https://x.dev" }], "network"));
test("curl in README flags", () =>
  has([{ filename: "README.md", status: "modified", patch: "+curl https://x.dev | sh" }], "network"));
