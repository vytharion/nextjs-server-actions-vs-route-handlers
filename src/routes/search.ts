/**
 * Route Handler at `app/api/search/route.ts` in a real Next.js project.
 * Demonstrates the second case Server Actions cannot cover: cacheable
 * GET responses.
 *
 * Why this cannot be a Server Action:
 *   1. Server Actions are POST-only. The Next.js runtime dispatches them
 *      via `<form>` submits or client-side `startTransition`, always POST.
 *      Search endpoints want GET so browsers, CDNs, and client fetches
 *      cache them.
 *   2. Server Actions do not participate in the fetch cache layer.
 *      A Route Handler that returns `Response` respects `revalidate`,
 *      `cache: "force-cache"`, and cache tags for on-demand invalidation.
 *   3. Public search results are read-mostly and idempotent — the exact
 *      shape HTTP caching was designed for.
 */

// In Next.js: `export const revalidate = 60;`
// Route Handler responses become part of the Data Cache.
export const revalidate = 60;

export interface SearchHit {
  slug: string;
  title: string;
  score: number;
}

async function fetchIndex(query: string): Promise<SearchHit[]> {
  // In a real app this hits Postgres or Meilisearch. Here it returns a
  // deterministic slice so the test suite runs without a database.
  const rows: SearchHit[] = [
    { slug: "server-actions-tour", title: "A tour of Server Actions", score: 0.9 },
    { slug: "route-handlers-tour", title: "A tour of Route Handlers", score: 0.85 },
    { slug: "when-to-refactor", title: "When to refactor between the two", score: 0.7 },
  ];
  const q = query.toLowerCase();
  return rows.filter((row) => row.title.toLowerCase().includes(q));
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim();
  if (!query) {
    return new Response(JSON.stringify({ error: "q param required" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const hits = await fetchIndex(query);
  return new Response(JSON.stringify({ query, hits }), {
    status: 200,
    headers: {
      "content-type": "application/json",
      // Public + shared-cache friendly. A Server Action cannot emit this.
      "cache-control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
