import crypto from "node:crypto";

const KEY_LENGTH = 64;

/**
 * Hash a 4-digit parent exit PIN using scrypt with a random 16-byte salt.
 * Stored format: `<saltHex>:<hashHex>` (never stores plaintext PINs).
 */
export function hashParentPin(pin: string): string {
  if (!/^\d{4}$/.test(pin)) {
    throw new Error("Parent PIN must be exactly 4 digits.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(pin, salt, KEY_LENGTH).toString("hex");
  return `${salt}:${derived}`;
}

/**
 * Constant-time verification of a 4-digit PIN attempt against a stored `<salt>:<hash>` value.
 */
export function verifyParentPin(pinAttempt: string, storedHash: string): boolean {
  if (!/^\d{4}$/.test(pinAttempt)) return false;
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;

  const expected = Buffer.from(hashHex, "hex");
  const derived = crypto.scryptSync(pinAttempt, salt, KEY_LENGTH);
  if (expected.length !== derived.length) return false;
  return crypto.timingSafeEqual(expected, derived);
}
