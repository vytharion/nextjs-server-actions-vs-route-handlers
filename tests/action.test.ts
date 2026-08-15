import { describe, expect, test } from "bun:test";
import { submitContact, type ContactState } from "../src/actions/contact";

const emptyPrev: ContactState = { ok: false };

function makeForm(fields: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}

describe("submitContact Server Action", () => {
  test("returns ok=true on valid payload", async () => {
    const state = await submitContact(
      emptyPrev,
      makeForm({
        name: "Ada Lovelace",
        email: "ada@example.com",
        message: "Please review the analytical engine sketch attached.",
      }),
    );
    expect(state.ok).toBe(true);
    expect(state.submittedAt).toBeTruthy();
  });

  test("returns field-scoped errors on invalid payload", async () => {
    const state = await submitContact(
      emptyPrev,
      makeForm({ name: "", email: "not-an-email", message: "hi" }),
    );
    expect(state.ok).toBe(false);
    expect(state.fieldErrors).toBeDefined();
    expect(Object.keys(state.fieldErrors ?? {}).sort()).toEqual([
      "email",
      "message",
      "name",
    ]);
  });
});
