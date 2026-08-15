import { verifyHmacSha256 } from "../../lib/hmac";

/**
 * Route Handler at `app/api/webhooks/stripe/route.ts` in a real Next.js
 * project. This file exports the POST handler in isolation so tests
 * exercise it without a running Next.js server.
 *
 * Why this MUST be a Route Handler and not a Server Action:
 *   1. Signature verification requires the RAW request body byte-exact.
 *      Server Actions parse FormData before you see it — no raw access.
 *   2. External services POST here; there is no `<form>` on your site.
 *      Server Actions bake in CSRF assumptions that would reject a
 *      Stripe / GitHub / Shopify webhook every time.
 *   3. Webhook senders expect a specific URL path. Server Actions do not
 *      expose a stable public URL.
 */
export async function POST(request: Request): Promise<Response> {
  const signature = request.headers.get("x-webhook-signature");
  if (!signature) {
    return new Response(JSON.stringify({ error: "missing signature" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return new Response(JSON.stringify({ error: "server misconfigured" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }

  // Read raw body BEFORE parsing JSON — signature is over the raw bytes.
  const rawBody = await request.text();
  if (!verifyHmacSha256(rawBody, signature, secret)) {
    return new Response(JSON.stringify({ error: "invalid signature" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }

  const event = JSON.parse(rawBody) as { type?: string; id?: string };
  return new Response(JSON.stringify({ received: true, type: event.type ?? null }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}
