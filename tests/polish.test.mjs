import { test } from "node:test";
import assert from "node:assert/strict";
import { replaceTail } from "../scripts/polish-whats-new.mjs";

const text = "# What's new\n\n- ponytail: Old note\n- ponytail: Fix x\n- humanizer: Add y\n";
const old = ["ponytail: Fix x", "humanizer: Add y"];

test("replaces only the appended lines, keeping each plugin name", () => {
  assert.equal(
    replaceTail(text, old, ["Fixes a small bug.", "Adds a new pattern."]),
    "# What's new\n\n- ponytail: Old note\n- ponytail: Fixes a small bug.\n- humanizer: Adds a new pattern.\n",
  );
});

test("model output is sanitized like upstream text", () => {
  assert.match(replaceTail(text, old, ["Run `rm` <now>", "ok"]), /- ponytail: Run rm now\n/);
});

test("a wrong line count or a changed tail leaves the file as it was", () => {
  assert.equal(replaceTail(text, old, ["only one"]), text);
  assert.equal(replaceTail(text, ["ponytail: other"], ["x"]), text);
  assert.equal(replaceTail(text, old, ["", "ok"]), text);
});
