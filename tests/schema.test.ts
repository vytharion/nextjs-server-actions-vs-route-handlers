import { describe, expect, test } from "bun:test";
import { ContactInputSchema, formDataToObject } from "../src/schema/contact";

describe("ContactInputSchema", () => {
  test("accepts a well-formed payload", () => {
    const parsed = ContactInputSchema.parse({
      name: "Ada Lovelace",
      email: "ada@example.com",
      message: "Please review the analytical engine sketch attached.",
    });
    expect(parsed.name).toBe("Ada Lovelace");
  });

  test("rejects short messages with a field-scoped error", () => {
    const result = ContactInputSchema.safeParse({
      name: "Ada",
      email: "ada@example.com",
      message: "too short",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["message"]);
    }
  });

  test("coerces FormData to a plain object", () => {
    const fd = new FormData();
    fd.set("name", "Ada");
    fd.set("email", "ada@example.com");
    fd.set("message", "hello from the form-encoded submit path");
    const obj = formDataToObject(fd);
    expect(obj).toEqual({
      name: "Ada",
      email: "ada@example.com",
      message: "hello from the form-encoded submit path",
    });
  });
});
