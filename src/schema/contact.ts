import { z } from "zod";

/**
 * ContactInputSchema is the ONE source of truth for a contact submission.
 * Consumed by both the Server Action (form path) and any Route Handler
 * that accepts JSON. Defining it once keeps validation drift from
 * happening across the two paths.
 */
export const ContactInputSchema = z.object({
  name: z.string().min(1, "name is required").max(120),
  email: z.string().email("email must be valid"),
  message: z.string().min(10, "message must be at least 10 characters").max(2000),
});

export type ContactInput = z.infer<typeof ContactInputSchema>;

/**
 * FormData coercion: FormData values are string | File. Server Actions
 * receive FormData directly from `<form action={...}>`, so we normalise
 * before parsing.
 */
export function formDataToObject(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) {
    out[k] = typeof v === "string" ? v : "";
  }
  return out;
}
