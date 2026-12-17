import assert from "node:assert/strict";
import test from "node:test";
import robots from "./robots";

test("proposal pages stay blocked without prefix-matching real /p pages", () => {
  const rules = robots().rules;
  const rule = Array.isArray(rules) ? rules[0] : rules;
  const disallow = rule?.disallow;
  assert.ok(Array.isArray(disallow));
  assert.ok(disallow.includes("/p$"));
  assert.ok(disallow.includes("/p/"));
  assert.equal(disallow.includes("/p"), false);
});
