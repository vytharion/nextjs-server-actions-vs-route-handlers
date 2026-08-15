import { describe, expect, test } from "bun:test";
import { GET } from "../src/routes/search";

describe("GET /api/search", () => {
  test("400s when q is missing", async () => {
    const request = new Request("https://example.com/api/search");
    const response = await GET(request);
    expect(response.status).toBe(400);
  });

  test("returns cache-friendly headers on hit", async () => {
    const request = new Request("https://example.com/api/search?q=Route");
    const response = await GET(request);
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("s-maxage=60");
    const body = (await response.json()) as { query: string; hits: unknown[] };
    expect(body.query).toBe("Route");
    expect(body.hits.length).toBeGreaterThan(0);
  });
});
