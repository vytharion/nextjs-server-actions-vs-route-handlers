import { describe, expect, test } from "bun:test";
import { createHmac } from "node:crypto";
import { verifyHmacSha256 } from "../src/lib/hmac";
import { POST } from "../src/routes/webhooks/stripe";

const SECRET = "test-secret-do-not-use-in-production";

function sign(body: string): string {
  return createHmac("sha256", SECRET).update(body).digest("hex");
}

describe("verifyHmacSha256", () => {
  test("accepts a matching signature", () => {
    const body = '{"type":"payment_intent.succeeded"}';
    expect(verifyHmacSha256(body, sign(body), SECRET)).toBe(true);
  });

  test("rejects a tampered body", () => {
    const body = '{"type":"payment_intent.succeeded"}';
    const sig = sign(body);
    const tampered = '{"type":"payment_intent.refunded"}';
    expect(verifyHmacSha256(tampered, sig, SECRET)).toBe(false);
  });
});

describe("POST /api/webhooks/stripe", () => {
  test("401s when signature is invalid", async () => {
    process.env.STRIPE_WEBHOOK_SECRET = SECRET;
    const body = '{"type":"payment_intent.succeeded"}';
    const request = new Request("https://example.com/api/webhooks/stripe", {
      method: "POST",
      headers: { "x-webhook-signature": "deadbeef" },
      body,
    });
    const response = await POST(request);
    expect(response.status).toBe(401);
  });

  test("200s when signature matches raw body byte-exact", async () => {
    process.env.STRIPE_WEBHOOK_SECRET = SECRET;
    const body = '{"type":"invoice.paid","id":"evt_123"}';
    const request = new Request("https://example.com/api/webhooks/stripe", {
      method: "POST",
      headers: { "x-webhook-signature": sign(body) },
      body,
    });
    const response = await POST(request);
    expect(response.status).toBe(200);
    const json = (await response.json()) as { received: boolean; type: string };
    expect(json.received).toBe(true);
    expect(json.type).toBe("invoice.paid");
  });
});
