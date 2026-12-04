import { permanentRedirect } from "next/navigation";
import { db } from "@/lib/supabase";

/**
 * The old site had one page per suburb at /location/<suburb>/ with no state in
 * the address. Suburb slugs now carry the state (leichhardt-nsw), so look the
 * name up and send the visitor to the suburb with the most firms.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const clean = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
  let to = "/practice-areas";
  if (clean) {
    const { data } = await db()
      .from("suburbs")
      .select("slug, listing_count")
      .like("slug", `${clean}-%`)
      .order("listing_count", { ascending: false })
      .limit(5);
    const hit = (data ?? []).find((s) => /^[a-z]{2,3}$/.test(s.slug.slice(clean.length + 1)));
    if (hit) to = `/lawyers/${hit.slug}`;
  }
  permanentRedirect(to);
}
