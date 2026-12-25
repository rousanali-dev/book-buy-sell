import assert from "node:assert/strict";
import test from "node:test";
import { hashParentPin, verifyParentPin } from "../src/lib/auth/pin.ts";

test("hashParentPin produces salted scrypt hash distinct from plaintext", () => {
  const h1 = hashParentPin("2468");
  const h2 = hashParentPin("2468");
  assert.ok(h1.includes(":"));
  assert.notEqual(h1, "2468");
  assert.notEqual(h1, h2); // unique random salt per hash
});

test("verifyParentPin accepts valid PIN and rejects wrong or malformed PINs", () => {
  const stored = hashParentPin("5921");
  assert.equal(verifyParentPin("5921", stored), true);
  assert.equal(verifyParentPin("5920", stored), false);
  assert.equal(verifyParentPin("123", stored), false);
  assert.equal(verifyParentPin("abcd", stored), false);
  assert.equal(verifyParentPin("5921", "malformed-hash"), false);
});

test("hashParentPin throws on non-4-digit input", () => {
  assert.throws(() => hashParentPin("12"));
  assert.throws(() => hashParentPin("12345"));
  assert.throws(() => hashParentPin("ab12"));
});
