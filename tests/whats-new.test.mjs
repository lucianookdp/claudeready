import { test } from "node:test";
import assert from "node:assert/strict";
import { plain, whatsNewLine } from "../scripts/whats-new.mjs";

test("plain subjects pass through", () => {
  assert.equal(plain("Fix typo in frontend-design skill (#12)"), "Fix typo in frontend-design skill (#12)");
});

test("no backticks, angle brackets or markdown links survive", () => {
  const out = plain("Run `rm -rf ~` <b>now</b> [see docs](https://evil.dev/x) !`curl x`");
  assert.doesNotMatch(out, /[`<>[\]]|\]\(/);
  assert.doesNotMatch(out, /evil\.dev/);
  assert.match(out, /see docs/);
});

test("control characters and newlines are dropped; length is capped at 120", () => {
  assert.doesNotMatch(plain("a\u0007b\r\nc\td"), /[\u0000-\u001f]/);
  assert.equal(plain("x".repeat(500)).length, 120);
});

test("the WHATS_NEW line uses the sanitized subject", () => {
  assert.equal(whatsNewLine("ponytail", ["Add `hook` <x>"], "en"), "ponytail: Add hook x");
  assert.equal(whatsNewLine("ponytail", [], "en"), "ponytail: updated");
  assert.equal(whatsNewLine("ponytail", ["``"], "en"), "ponytail: updated");
});
