import { getMapPoints } from "@/lib/queries";

export const runtime = "nodejs";
// Built once a week per server. The background on every page reads this, so it
// must never turn into a database query per visitor.
export const revalidate = 604800;

/**
 * Where the directory's firms are, rounded and de-duplicated: the "lights" on
 * the Australia background. [lng, lat, weight] with weight = firms at that spot.
 */
export async function GET() {
  let pts: [number, number][] = [];
  try {
    pts = await getMapPoints();
  } catch {
    /* an empty map is fine; the page must still load */
  }
  const cells = new Map<string, number>();
  for (const [lng, lat] of pts) {
    const k = `${(Math.round(lng * 20) / 20).toFixed(2)},${(Math.round(lat * 20) / 20).toFixed(2)}`;
    cells.set(k, (cells.get(k) ?? 0) + 1);
  }
  const out = [...cells.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 1800)
    .map(([k, n]) => { const [x, y] = k.split(",").map(Number); return [x, y, Math.min(9, n)]; });
  return Response.json(out, {
    headers: { "cache-control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000" },
  });
}
