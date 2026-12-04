import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { revalidateListing } from "@/lib/revalidate-listing";
import { getSession } from "@/lib/auth";
import { isPaid } from "@/lib/types";

export const runtime = "nodejs";

/** Fields a firm may edit on its own listing. Everything else is read-only. */
const EDITABLE = [
  "tagline", "bio", "website", "email", "phone", "logo_url", "photo_url",
  "founded_year", "team_size", "languages", "accreditations", "socials", "video_url",
  // conversion engine
  "headline", "intro", "usps", "free_consult", "free_consult_mins", "fee_approach",
  "fee_note", "response_commitment", "after_hours", "home_visits", "video_consults",
  "abn", "admitted_year", "principal_name", "memberships", "awards", "case_results",
  "faqs", "team", "onboarding_step",
] as const;

const PLAN_AREA_LIMIT: Record<string, number> = {
  verified: 3, featured: 8, dominator: 99, firm: 99,
};

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const listingId = String(body.listing_id ?? "");
  const supabase = db();

  // Ownership is proven by a completed claim on this listing from this address.
  const { data: claim } = await supabase
    .from("claims")
    .select("id")
    .eq("listing_id", listingId)
    .eq("email", session.email)
    .eq("status", "completed")
    .maybeSingle();

  if (!claim) return NextResponse.json({ error: "You don't manage that listing" }, { status: 403 });

  const { data: listing } = await supabase
    .from("lawyers").select("tier,plan_code,status").eq("id", listingId).maybeSingle();
  if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  for (const field of EDITABLE) {
    if (!(field in body)) continue;
    let v = body[field] === "" ? null : body[field];
    // Nothing an owner types may be huge, and links must be ordinary web links.
    if (typeof v === "string") {
      if (v.length > 6000) return NextResponse.json({ error: `That ${field.replace(/_/g, " ")} is too long` }, { status: 400 });
      if (/(_url|^website)$/.test(field)) {
        if (!/^[a-z][a-z0-9+.-]*:/i.test(v) && !v.startsWith("/")) v = `https://${v}`;
        if (!/^(https?:\/\/|\/)[^\s<>"']+$/i.test(v as string)) {
          return NextResponse.json({ error: "Links must start with https://" }, { status: 400 });
        }
      }
    } else if (v !== null && typeof v === "object" && JSON.stringify(v).length > 30000) {
      return NextResponse.json({ error: "That is too much to save in one field" }, { status: 400 });
    }
    patch[field] = v;
  }

  // Practice areas are capped by plan — that cap is a paid feature, so enforce
  // it server-side rather than trusting the form.
  if (Array.isArray(body.practice_areas)) {
    if (!isPaid(listing.tier)) {
      return NextResponse.json({ error: "Upgrade to edit practice areas" }, { status: 403 });
    }
    const limit = PLAN_AREA_LIMIT[listing.plan_code ?? "verified"] ?? 1;
    const areas = (body.practice_areas as string[]).slice(0, limit);
    patch.practice_areas = areas;
  }

  // Owner-controlled visibility. "hidden" takes the page out of search, the
  // sitemap and every suburb page without touching the subscription or the
  // profile. Only moves between live and hidden, never out of "removed".
  if (typeof body.hidden === "boolean" && (listing.status === "live" || listing.status === "hidden")) {
    patch.status = body.hidden ? "hidden" : "live";
  }

  const { error } = await supabase.from("lawyers").update(patch).eq("id", listingId);
  if (error) {
    console.error("listing update failed", error);
    return NextResponse.json({ error: "Could not save" }, { status: 500 });
  }

  // Keep the completeness score honest after every edit.
  await supabase.rpc("recompute_profile_score", { listing: listingId }).then(
    () => undefined,
    () => undefined,
  );

  // Mark onboarding finished once they reach the end of the wizard.
  if (Number(body.onboarding_step) >= 5) {
    await supabase.from("lawyers")
      .update({ onboarding_done_at: new Date().toISOString() })
      .eq("id", listingId);
  }

  await revalidateListing(listingId);
  return NextResponse.json({ ok: true });
}
