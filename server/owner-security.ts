import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const PREFIX = "scrypt-v1";

export function hashOwnerPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${PREFIX}$${salt}$${derivedKey}`;
}

export function verifyOwnerPassword(password: string, storedHash: string | null | undefined) {
  if (!storedHash) return false;
  const [prefix, salt, expectedHex] = storedHash.split("$");
  if (prefix !== PREFIX || !salt || !expectedHex) return false;
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
