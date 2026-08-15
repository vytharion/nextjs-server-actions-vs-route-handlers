import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * verifyHmacSha256 checks a hex-encoded HMAC-SHA256 signature against the
 * raw request body. Constant-time compare via timingSafeEqual defends
 * against remote timing oracles.
 *
 * Signing secret is read from process.env at call time — NEVER inline the
 * secret here. Callers pass the raw body (string) exactly as received;
 * any JSON reparse before verification will fail the signature check.
 */
export function verifyHmacSha256(
  rawBody: string,
  signatureHex: string,
  secret: string,
): boolean {
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  let received: Buffer;
  try {
    received = Buffer.from(signatureHex, "hex");
  } catch {
    return false;
  }
  if (received.length !== expected.length) return false;
  return timingSafeEqual(expected, received);
}
