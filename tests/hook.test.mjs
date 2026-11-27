import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../plugins/claudeready-core/", import.meta.url));

function run() {
  const dir = mkdtempSync(join(tmpdir(), "cr-hook-"));
  const r = spawnSync("bash", [join(root, "hooks", "session-start.sh")], {
    env: { ...process.env, CLAUDE_CONFIG_DIR: dir, CLAUDE_PLUGIN_ROOT: root },
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}

test("prints exactly the rules, never first-run text", () => {
  const out = run();
  assert.equal(out, readFileSync(join(root, "rules.md"), "utf8"));
  assert.ok(!out.includes("FIRST RUN"));
});
test("hook is wired for startup, clear and compact", () => {
  const h = JSON.parse(readFileSync(join(root, "hooks", "hooks.json"), "utf8")).hooks.SessionStart[0];
  assert.equal(h.matcher, "startup|clear|compact");
  assert.equal(h.hooks[0].command, 'bash "${CLAUDE_PLUGIN_ROOT}/hooks/session-start.sh"');
});
