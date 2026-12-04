import { jsonLd } from "@/lib/jsonld";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import {
  getListing, getListingReviews, getNearbyListings, getPracticeAreas, getRatingBreakdown, getTeam, getListingById,
} from "@/lib/queries";
import { isPaid } from "@/lib/types";
import PageHeader from "@/components/PageHeader";
import ListingCard from "@/components/ListingCard";
import TierBadge from "@/components/TierBadge";
import { db } from "@/lib/supabase";
import TestListingBanner from "@/components/TestListingBanner";
import { isTestListing } from "@/lib/test-listing";
import EnquiryPanel from "@/components/EnquiryPanel";
import ClaimBanner from "@/components/ClaimBanner";
import ConversionProfile from "@/components/ConversionProfile";
import TrackView, { TrackedLink, TrackedPhone } from "@/components/Track";
import { RatingSummary, ReviewForm, ReviewList, Stars } from "@/components/Reviews";
import { SITE, STATES } from "@/lib/site";
import { initials, telHref } from "@/lib/format";

// 7 days: listing data changes rarely, and a 24 h window meant every crawler pass over the
// long tail (5,900 firm pages + practice x suburb) became a daily full re-render from Supabase.
// That is what blew the free-tier egress quota in Oct 2026.
export const revalidate = 604800;

/**
 * Empty on purpose. Without generateStaticParams Next renders a dynamic route
 * fresh on every request and ignores `revalidate` — which is how ~6,000 firm
 * pages and every practice x place page hit the database on each crawl and ran
 * the Supabase egress allowance out. Returning [] builds nothing up front but
 * lets each page be cached the first time it is asked for.
 */
export async function generateStaticParams() {
  return [];
}


export async function generateMetadata({
  params,
}: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const l = await getListing(slug);
  if (!l) return {};
  const where = [l.suburb, l.state].filter(Boolean).join(", ");
  const headline = (l as unknown as { headline?: string | null }).headline;
  const title = `${l.full_name} — ${where || "Australia"}`;
  return {
    title,
    description:
      headline?.slice(0, 155) ??
      (l as unknown as { intro?: string | null }).intro?.slice(0, 155) ??
      l.bio?.slice(0, 155) ??
      `${l.full_name} is a law practice listed in ${where || "Australia"} on the Aussie Lawyer Directory. See contact details and practice areas.`,
    alternates: { canonical: `/firm/${l.slug}` },
    robots: l.status !== "live" ? { index: false, follow: false } : undefined,
    openGraph: { title, url: `/firm/${l.slug}`, type: "profile" },
  };
}

export default async function FirmPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getListing(slug);
  if (!listing || listing.status !== "live") {
    // A merged duplicate sends its old address to the record that was kept.
    const { data: moved } = await db().from("redirects")
      .select("to_path").eq("from_path", `/firm/${slug}`).maybeSingle();
    if (moved?.to_path) permanentRedirect(moved.to_path);
    notFound();
  }

  const [nearby, allAreas, reviews, breakdown, team, parentFirm] = await Promise.all([
    getNearbyListings(listing, 4),
    getPracticeAreas(),
    getListingReviews(listing.id),
    getRatingBreakdown(listing.id),
    listing.parent_listing_id ? Promise.resolve([]) : getTeam(listing.id),
    listing.parent_listing_id ? getListingById(listing.parent_listing_id) : Promise.resolve(null),
  ]);

  const paid = isPaid(listing.tier);
  const testListing = isTestListing(listing);
  const areaMap = new Map(allAreas.map((a) => [a.slug, a]));
  const areas = (listing.practice_areas ?? []).map((s) => areaMap.get(s)).filter(Boolean);
  const stateSlug = STATES.find((s) => s.code === listing.state)?.slug;
  const where = [listing.suburb, listing.state].filter(Boolean).join(", ");

  return (
    <div className={testListing ? "test-glow" : undefined}>
      <TrackView listingId={listing.id} source="firm-profile" />
      {testListing && <TestListingBanner />}
      <PageHeader
        crumbs={[
          { href: "/", label: "Home" },
          ...(stateSlug ? [{ href: `/lawyers/${stateSlug}`, label: listing.state! }] : []),
          ...(listing.suburb && listing.state
            ? [{
                href: `/lawyers/${listing.suburb.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${listing.state.toLowerCase()}`,
                label: listing.suburb,
              }]
            : []),
          { label: listing.full_name },
        ]}
        title={listing.full_name}
        intro={paid ? listing.tagline : null}
        meta={
          <div className="flex flex-wrap items-center gap-3">
            <TierBadge tier={listing.tier} claimed={listing.is_claimed} />
            {parentFirm && parentFirm.status === "live" && (
              <span className="text-[13px] text-paper-400">
                {listing.role_title ? `${listing.role_title} at ` : "Lawyer at "}
                <Link href={`/firm/${parentFirm.slug}`} className="text-brand-400 hover:text-brand-200">{parentFirm.full_name}</Link>
              </span>
            )}
            {listing.review_count > 0 && (
              <span className="inline-flex items-center gap-2 text-[13px] text-paper-400">
                <Stars value={listing.review_avg} />
                <span className="tabular">{listing.review_avg.toFixed(1)}</span>
                <span className="text-paper-600">({listing.review_count})</span>
              </span>
            )}
            {where && <span className="text-[13px] text-paper-400">{where}</span>}
            {listing.phone && (
              <TrackedPhone
                listingId={listing.id}
                phone={listing.phone}
                href={telHref(listing.phone)!}
                className="text-[13px] text-brand-400 hover:text-brand-200 tabular"
              />
            )}
          </div>
        }
      />

      <div className="mx-auto max-w-[1240px] px-5 pb-10">
        {/* Searchers first: what this page is, and how to check a lawyer. The
            pitch to the firm comes after the contact details, not before them. */}
        {!listing.is_claimed && (
          <div className="surface rounded-[var(--radius-card)] px-5 py-4 text-[13px] leading-relaxed text-paper-400">
            This listing hasn&apos;t been claimed by the firm. Details come from public sources and may
            be out of date. Before you engage any lawyer, check their current practising certificate
            with your state or territory legal regulator.{" "}
            <Link href="/contact" className="text-brand-400 hover:text-brand-200">Report an error</Link>
            {" · "}
            <Link href="/remove-my-listing" className="text-brand-400 hover:text-brand-200">Remove this listing</Link>
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-[1fr_340px] lg:items-start mt-8">
          <div className="space-y-8">
            {paid && <ConversionProfile listing={listing} />}

            {/* ------------------------------------------------------ about */}
            <section className="surface rounded-[var(--radius-card)] p-6">
              <div className="flex items-start gap-4">
                <div className="shrink-0 size-14 rounded-xl grid place-items-center text-[18px] font-semibold
                                bg-brand-500/12 text-brand-200 border border-brand-500/25">
                  {initials(listing.full_name)}
                </div>
                <div className="min-w-0">
                  <h2 className="text-[16px] font-medium">About {listing.full_name}</h2>
                  {paid && listing.bio ? (
                    <p className="text-[14px] leading-relaxed text-paper-300 mt-3 whitespace-pre-line">
                      {listing.bio}
                    </p>
                  ) : (
                    <p className="text-[13.5px] leading-relaxed text-paper-500 mt-3">
                      This profile hasn&apos;t been completed by the firm. We hold their name,
                      location and phone number from public records — everything else is
                      waiting on them.
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* --------------------------------------------------- practice */}
            <section>
              <p className="eyebrow mb-3">Practice areas</p>
              <div className="flex flex-wrap gap-2">
                {areas.map((a) => (
                  <Link
                    key={a!.slug}
                    href={`/${a!.slug}`}
                    className="text-[13px] px-3.5 py-2 rounded-full edge text-paper-300
                               hover:text-paper-100 hover:border-brand-500/50 transition-colors"
                  >
                    {a!.name}
                  </Link>
                ))}
              </div>
              {!paid && (
                <p className="text-[12px] text-paper-600 mt-3">
                  Free listings show one category. Verified firms list three, Featured firms eight.
                </p>
              )}
            </section>

            {/* ---------------------------------------------------- details */}
            <section>
              <p className="eyebrow mb-3">Contact &amp; location</p>
              <dl className="surface rounded-[var(--radius-card)] divide-y divide-white/[0.06]">
                <Row label="Address" value={listing.full_address || listing.address || where || "—"} />
                <Row
                  label="Phone"
                  value={
                    listing.phone ? (
                      <TrackedPhone
                        listingId={listing.id}
                        phone={listing.phone}
                        href={telHref(listing.phone)!}
                        className="text-brand-400 hover:text-brand-200 tabular"
                      />
                    ) : "—"
                  }
                />
                <Row
                  label="Website"
                  value={
                    paid && listing.website ? (
                      <TrackedLink
                        listingId={listing.id}
                        href={listing.website}
                        className="text-brand-400 hover:text-brand-200 break-all"
                      >
                        {listing.website}
                      </TrackedLink>
                    ) : (
                      <Locked slug={listing.slug} />
                    )
                  }
                />
                <Row
                  label="Email"
                  value={paid ? (listing.email ? listing.email : <span className="text-paper-600">Use the enquiry form</span>) : <Locked slug={listing.slug} />}
                />
                <Row
                  label="Opening hours"
                  value={paid ? "By appointment — see firm's website" : <Locked slug={listing.slug} />}
                />
                {listing.lat && listing.lng && (
                  <Row
                    label="Map"
                    value={
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${listing.lat},${listing.lng}`}
                        target="_blank" rel="noopener noreferrer"
                        className="text-brand-400 hover:text-brand-200"
                      >
                        Open in Google Maps ↗
                      </a>
                    }
                  />
                )}
              </dl>
            </section>

            {team.length > 0 && (
              <section id="team" className="scroll-mt-24">
                <p className="eyebrow mb-3">Our lawyers</p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {team.map((m) => (
                    <Link key={m.id} href={`/firm/${m.slug}`}
                      className="surface lift rounded-[var(--radius-card)] p-4 flex items-center gap-3.5">
                      {m.photo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.photo_url} alt="" className="size-12 rounded-full object-cover shrink-0" loading="lazy" />
                      ) : (
                        <span className="size-12 rounded-full bg-brand-500/15 text-brand-200 grid place-items-center text-[15px] shrink-0">
                          {m.full_name.slice(0, 1)}
                        </span>
                      )}
                      <span>
                        <span className="block text-[14px] text-paper-100">{m.full_name}</span>
                        <span className="block text-[12.5px] text-paper-500">{m.role_title ?? "Lawyer"}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section id="reviews" className="scroll-mt-24">
              <p className="eyebrow mb-3">Reviews</p>
              <RatingSummary
                avg={listing.review_avg}
                count={listing.review_count}
                breakdown={breakdown}
              />
              <ReviewList reviews={reviews} />
              <ReviewForm listingId={listing.id} firmName={listing.full_name} />
              <p className="text-[11.5px] leading-relaxed text-paper-600 mt-4">
                Every review is confirmed by email and read by a person before publication. We
                publish criticism as readily as praise, and no firm can pay to have a genuine
                review removed.{" "}
                <Link href="/review-policy" className="underline hover:text-paper-400">
                  Our review policy
                </Link>.
              </p>
            </section>

            <p className="text-[11.5px] leading-relaxed text-paper-600">
              Listing details are drawn from public records and firm submissions. Aussie Lawyer
              Directory is not a law firm and does not endorse or recommend any practice. Always
              verify a practitioner&apos;s current registration with the law society in their
              state before engaging them.{" "}
              <Link href="/remove-my-listing" className="underline hover:text-paper-400">
                Request removal or a correction
              </Link>
              .
            </p>
          </div>

          <aside className="lg:sticky lg:top-24 space-y-4">
            {paid ? (
              <div id="enquire" className="scroll-mt-24">
                <EnquiryPanel listingId={listing.id} listingName={listing.full_name} />
              </div>
            ) : (
              <div className="surface rounded-[var(--radius-card)] p-5">
                <p className="eyebrow mb-3">Contact this firm</p>
                {listing.phone ? (
                  <TrackedPhone
                    listingId={listing.id}
                    phone={listing.phone}
                    href={telHref(listing.phone)!}
                    className="btn btn-primary w-full !text-[14px]"
                  >
                    Call {listing.phone}
                  </TrackedPhone>
                ) : (
                  <p className="text-[13px] text-paper-500">No phone number on file.</p>
                )}
                <p className="text-[12px] leading-relaxed text-paper-600 mt-4">
                  This firm hasn&apos;t enabled online enquiries. Verified firms get a contact
                  form that delivers straight to their inbox.
                </p>
              </div>
            )}

            <div className="surface rounded-[var(--radius-card)] p-5">
              <p className="eyebrow mb-3">Nearby</p>
              <div className="space-y-2.5">
                {nearby.map((n) => (
                  <Link key={n.id} href={`/firm/${n.slug}`}
                    className="block text-[13px] text-paper-400 hover:text-paper-100 transition-colors">
                    {n.full_name}
                    <span className="block text-[11.5px] text-paper-600">{n.suburb}, {n.state}</span>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {!listing.is_claimed && (
          <div className="mt-10">
            <ClaimBanner slug={listing.slug} name={listing.full_name} score={listing.profile_score} />
          </div>
        )}

        {nearby.length > 0 && (
          <section className="mt-14">
            <p className="eyebrow mb-4">Other firms in {listing.suburb || listing.state}</p>
            <div className="grid gap-3 lg:grid-cols-2">
              {nearby.map((n) => (
                <ListingCard key={n.id} listing={n} />
              ))}
            </div>
          </section>
        )}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "LegalService",
            "@id": `${SITE.url}/firm/${listing.slug}#firm`,
            name: listing.full_name,
            url: `${SITE.url}/firm/${listing.slug}`,
            mainEntityOfPage: `${SITE.url}/firm/${listing.slug}`,
            isPartOf: { "@id": `${SITE.url}/#website` },
            sameAs: paid && listing.website ? [listing.website] : undefined,
            telephone: intlPhone(listing.phone),
            description: listing.bio ?? undefined,
            address: {
              "@type": "PostalAddress",
              streetAddress: listing.address ?? undefined,
              addressLocality: listing.suburb ?? undefined,
              addressRegion: listing.state ?? undefined,
              postalCode: listing.postcode ?? undefined,
              addressCountry: "AU",
            },
            geo: listing.lat && listing.lng
              ? { "@type": "GeoCoordinates", latitude: listing.lat, longitude: listing.lng }
              : undefined,
            areaServed: listing.suburb
              ? { "@type": "City", name: listing.suburb }
              : { "@type": "AdministrativeArea", name: listing.state ?? "Australia" },
            aggregateRating: listing.review_count > 0
              ? {
                  "@type": "AggregateRating",
                  ratingValue: listing.review_avg,
                  reviewCount: listing.review_count,
                  bestRating: 5,
                  worstRating: 1,
                }
              : undefined,
            // No empty review array: the key is left out until real reviews exist.
            review: reviews.length === 0 ? undefined : reviews.slice(0, 5).map((r) => ({
              "@type": "Review",
              author: { "@type": "Person", name: r.author_name },
              datePublished: (r.published_at ?? r.created_at).slice(0, 10),
              reviewBody: r.body.slice(0, 400),
              reviewRating: {
                "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1,
              },
            })),
          }),
        }}
      />
    </div>
  );
}

/** "03 5222 8100" → "+61 3 5222 8100". 13/1300/1800 numbers are left as written. */
function intlPhone(phone: string | null): string | undefined {
  if (!phone) return undefined;
  const d = phone.replace(/\D/g, "");
  if (d.length === 10 && d.startsWith("0")) {
    return d.startsWith("04")
      ? `+61 ${d.slice(1, 4)} ${d.slice(4, 7)} ${d.slice(7)}`
      : `+61 ${d[1]} ${d.slice(2, 6)} ${d.slice(6)}`;
  }
  return phone;
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[130px_1fr] gap-4 px-5 py-3.5">
      <dt className="text-[12.5px] text-paper-600">{label}</dt>
      <dd className="text-[13.5px] text-paper-200">{value}</dd>
    </div>
  );
}

function Locked({ slug }: { slug: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="select-none blur-[3px] text-paper-600" aria-hidden="true">
        ████████████
      </span>
      <Link href={`/claim/${slug}`} className="text-[12px] text-gold-400 hover:text-gold-300 whitespace-nowrap">
        Claim to unlock
      </Link>
    </span>
  );
}
