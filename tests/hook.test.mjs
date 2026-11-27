import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../plugins/claudeready/", import.meta.url));
const MARKER = "CLAUDEREADY FIRST RUN";

// profile: undefined = no file, otherwise the file's content
function run(profile) {
  const dir = mkdtempSync(join(tmpdir(), "cr-hook-"));
  if (profile !== undefined) {
    mkdirSync(join(dir, "claudeready"));
    writeFileSync(join(dir, "claudeready", "profile"), profile);
  }
  const r = spawnSync("bash", [join(root, "hooks", "session-start.sh")], {
    env: { ...process.env, CLAUDE_CONFIG_DIR: dir, CLAUDE_PLUGIN_ROOT: root },
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}

test("prints rules always", () => {
  for (const p of [undefined, "dev"]) assert.match(run(p), /ClaudeReady rules/);
});
test("first run when profile missing", () => assert.ok(run(undefined).includes(MARKER)));
test("first run when profile empty", () => assert.ok(run("").includes(MARKER)));
test('first run when profile is "banana"', () => assert.ok(run("banana\n").includes(MARKER)));
test('no first run when profile is "light"', () => assert.ok(!run("light\n").includes(MARKER)));
test("no first run when profile has Windows line ending", () => assert.ok(!run("light\r\n").includes(MARKER)));
test("hook is wired for startup, clear and compact", () => {
  const h = JSON.parse(readFileSync(join(root, "hooks", "hooks.json"), "utf8")).hooks.SessionStart[0];
  assert.equal(h.matcher, "startup|clear|compact");
  assert.equal(h.hooks[0].command, 'bash "${CLAUDE_PLUGIN_ROOT}/hooks/session-start.sh"');
});
