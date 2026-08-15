"use server";

import { ContactInputSchema, formDataToObject } from "../schema/contact";

/**
 * Server Action state shape consumed by React's `useActionState` hook on
 * the client. Typing the return means the form component can pattern-match
 * on `state.ok` vs `state.fieldErrors` without stringly-typed checks.
 */
export interface ContactState {
  ok: boolean;
  fieldErrors?: Record<string, string>;
  submittedAt?: string;
}

/**
 * Server Action at `app/contact/actions.ts` in a real Next.js project.
 * Binds to `<form action={submitContact}>` — the SAME code path runs
 * whether the browser has JS enabled or not (progressive enhancement).
 *
 * Why this is a Server Action and not a Route Handler:
 *   1. The trigger is a `<form>` submit — Server Actions bind directly
 *      to the form element with zero client wiring.
 *   2. Next.js injects CSRF protection automatically for Server Actions.
 *      A Route Handler would need same-site cookie checks and an origin
 *      allow-list you maintain by hand.
 *   3. Progressive enhancement — if JS fails to load, the form still
 *      POSTs the FormData to the same handler. A `fetch('/api/contact')`
 *      client would just fail silently.
 *   4. Type safety — the return type flows to the client via
 *      `useActionState<ContactState>` so components consume typed state
 *      instead of `JSON.parse(await response.text())`.
 */
export async function submitContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const parsed = ContactInputSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString() ?? "form";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, fieldErrors };
  }

  // In a real app: await db.contacts.insert(parsed.data);
  // The test suite exercises this function directly, so no DB mock is
  // needed here.
  return { ok: true, submittedAt: new Date().toISOString() };
}
