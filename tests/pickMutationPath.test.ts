import { describe, expect, test } from "bun:test";
import {
  pickMutationPath,
  type MutationConstraints,
} from "../src/lib/pickMutationPath";

function make(overrides: Partial<MutationConstraints>): MutationConstraints {
  return {
    verb: "POST",
    isForm: false,
    needsPublicUrl: false,
    needsRawBody: false,
    isCacheable: false,
    needsProgressiveEnhancement: false,
    ...overrides,
  };
}

describe("pickMutationPath", () => {
  test("GET always routes to Route Handler", () => {
    const r = pickMutationPath(make({ verb: "GET", isCacheable: true }));
    expect(r.path).toBe("route_handler");
    expect(r.reason).toContain("POST-only");
  });

  test("webhook with raw body signature check → Route Handler", () => {
    const r = pickMutationPath(
      make({ verb: "POST", needsPublicUrl: true, needsRawBody: true }),
    );
    expect(r.path).toBe("route_handler");
    expect(r.reason).toContain("raw-byte");
  });

  test("contact form with no-JS fallback → Server Action", () => {
    const r = pickMutationPath(
      make({ isForm: true, needsProgressiveEnhancement: true }),
    );
    expect(r.path).toBe("server_action");
    expect(r.reason).toContain("progressive");
  });

  test("cacheable POST is a smell — still routes to Route Handler", () => {
    const r = pickMutationPath(make({ isCacheable: true }));
    expect(r.path).toBe("route_handler");
  });

  test("REFACTOR TRIGGER: form endpoint that starts wanting a public URL", () => {
    // A contact form (Server Action) grows a mobile app that needs to
    // POST to it too. Once needsPublicUrl flips true, the pick changes.
    const before = pickMutationPath(
      make({ isForm: true, needsProgressiveEnhancement: true }),
    );
    const after = pickMutationPath(
      make({
        isForm: true,
        needsProgressiveEnhancement: true,
        needsPublicUrl: true,
      }),
    );
    expect(before.path).toBe("server_action");
    expect(after.path).toBe("route_handler");
  });
});
