/**
 * Constraints a mutation endpoint may face. Fill this out for the
 * endpoint you are about to build, then run pickMutationPath.
 * Every field is required — the point is to force the decision.
 */
export interface MutationConstraints {
  /** HTTP verb the caller uses. */
  verb: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** True if the trigger is a `<form>` submit inside your Next.js app. */
  isForm: boolean;
  /** True if the endpoint must be reachable at a stable public URL path. */
  needsPublicUrl: boolean;
  /** True if the handler needs the raw request body byte-exact
   *  (webhook signatures, PGP-signed payloads, etc.). */
  needsRawBody: boolean;
  /** True if the response should be cacheable by CDNs or the browser. */
  isCacheable: boolean;
  /** True if the form must still work when JavaScript fails to load. */
  needsProgressiveEnhancement: boolean;
}

export type MutationPath = "server_action" | "route_handler" | "either";

export interface PickResult {
  path: MutationPath;
  reason: string;
}

/**
 * pickMutationPath encodes the decision rules discussed in the article
 * as executable code. Drop it into your codebase and call it from a
 * pre-commit script or a design-review checklist to catch mismatched
 * picks BEFORE they ship.
 *
 * Order matters: the first rule that fires wins. Rules are ordered from
 * most-decisive (verb + raw body) to least-decisive (defaults).
 */
export function pickMutationPath(c: MutationConstraints): PickResult {
  if (c.verb === "GET") {
    return {
      path: "route_handler",
      reason: "GET is not available to Server Actions; they are POST-only.",
    };
  }
  if (c.needsRawBody) {
    return {
      path: "route_handler",
      reason:
        "Server Actions parse the request body before you see it; raw-byte access requires a Route Handler.",
    };
  }
  if (c.needsPublicUrl) {
    return {
      path: "route_handler",
      reason:
        "External callers need a stable URL path. Server Actions do not expose one, even when the same shape works for a form submit today.",
    };
  }
  if (c.isCacheable) {
    return {
      path: "route_handler",
      reason:
        "Server Actions bypass the fetch cache layer; cacheable responses belong in Route Handlers.",
    };
  }
  if (c.isForm && c.needsProgressiveEnhancement) {
    return {
      path: "server_action",
      reason:
        "Form submits with progressive enhancement (no-JS fallback) are exactly the workload Server Actions were designed for.",
    };
  }
  if (c.isForm) {
    return {
      path: "server_action",
      reason:
        "Form submits get built-in CSRF protection + typed return via useActionState.",
    };
  }
  return {
    path: "either",
    reason:
      "No constraint decides the pick. Default to Server Actions when the client is your own Next.js UI; Route Handler when a third party will call you.",
  };
}
