import { jsonLd } from "@/lib/jsonld";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getPracticeArea, getPracticeAreas, paStateCounts, paSuburbCounts, searchListings,
} from "@/lib/queries";
import PageHeader from "@/components/PageHeader";
import ListingCard from "@/components/ListingCard";
import LinkCloud from "@/components/LinkCloud";
import Reveal from "@/components/Reveal";
import { SITE, STATE_BY_CODE, STATES } from "@/lib/site";
import { guidesFor } from "@/content/guides";
import { PRACTICE_CONTENT, fallbackContent } from "@/content/practice-content";
import { FaqSchema, PracticeArticle } from "@/components/ContentSections";

// 7 days: listing data changes rarely, and a 24 h window meant every crawler pass over the
// long tail (5,900 firm pages + practice x suburb) became a daily full re-render from Supabase.
// That is what blew the free-tier egress quota in Oct 2026.
export const revalidate = 604800;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const areas = await getPracticeAreas();
    return areas.filter((a) => a.tier === 1).map((a) => ({ practice: a.slug }));
  } catch {
    return [];
  }
}

async function load(practice: string) {
  const area = await getPracticeArea(practice);
  if (!area) return null;
  const [{ rows, total }, suburbs, states] = await Promise.all([
    searchListings({ practice, perPage: 24 }),
    paSuburbCounts(practice, 40),
    paStateCounts(practice),
  ]);
  return { area, rows, total, suburbs, states };
}

export async function generateMetadata({
  params,
}: { params: Promise<{ practice: string }> }): Promise<Metadata> {
  const { practice } = await params;
  const area = await getPracticeArea(practice);
  if (!area) return {};
  const title = `${area.name} in Australia — Compare Firms by Suburb`;
  return {
    title,
    description:
      area.blurb ??
      `Find ${area.name.toLowerCase()} across Australia. Compare firms by suburb and contact them directly.`,
    alternates: { canonical: `/${area.slug}` },
    openGraph: { title, description: area.blurb ?? SITE.description, url: `/${area.slug}` },
  };
}

export default async function PracticePage({
  params,
}: { params: Promise<{ practice: string }> }) {
  const { practice } = await params;
  const data = await load(practice);
  if (!data) notFound();
  const { area, rows, total, suburbs, states } = data;

  const singular = area.singular ?? area.name;
  const content =
    PRACTICE_CONTENT[area.slug] ?? fallbackContent(area.name, singular, area.blurb);

  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { href: "/practice-areas", label: "Practice areas" }, { label: area.name }]}
        eyebrow="Practice area"
        title={`${area.name} in Australia`}
        intro={area.blurb}
        meta={
          <div className="flex flex-wrap gap-2">
            <span className="text-[12px] px-3 py-1.5 rounded-full edge text-paper-400">
              {total.toLocaleString("en-AU")} listed nationally
            </span>
            {states.slice(0, 8).map((s) => (
              <Link
                key={s.state}
                href={`/${area.slug}/${STATE_BY_CODE[s.state]?.slug ?? s.state.toLowerCase()}`}
                className="text-[12px] px-3 py-1.5 rounded-full edge text-paper-400 hover:text-paper-100 hover:border-brand-500/50 transition-colors"
              >
                {s.state} <span className="text-paper-600 tabular">{s.n}</span>
              </Link>
            ))}
          </div>
        }
      />

      <div className="mx-auto max-w-[1240px] px-5 pb-10">
        <div className="grid gap-3 lg:grid-cols-2">
          {rows.map((l, i) => (
            <Reveal key={l.id} delay={Math.min(i, 8) * 0.03}>
              <ListingCard listing={l} rank={i + 1} />
            </Reveal>
          ))}
        </div>

        {rows.length === 0 && (
          <p className="surface rounded-[var(--radius-card)] p-8 text-[14px] text-paper-400">
            No firms have listed under {area.name.toLowerCase()} yet.{" "}
            <Link href="/list-your-firm" className="text-brand-400 hover:text-brand-200">
              Be the first in this category →
            </Link>
          </p>
        )}

        <section className="mt-16 pt-14 edge-t">
          <PracticeArticle content={content} name={area.name} singular={singular} />
        </section>

        <LinkCloud
          title={`${singular}s by suburb`}
          columns
          links={suburbs.map((s) => ({
            href: `/${area.slug}/${s.slug}`,
            label: `${singular}s in ${s.name}, ${s.state}`,
            count: s.n,
          }))}
        />

        <LinkCloud
          title="By state and territory"
          links={STATES.map((s) => ({
            href: `/${area.slug}/${s.slug}`,
            label: `${area.name} in ${s.name}`,
            count: states.find((x) => x.state === s.code)?.n,
          }))}
        />
      </div>

      {guidesFor(area.slug).length > 0 && (
        <div className="mx-auto max-w-[1240px] px-5 pb-12">
          <p className="eyebrow">Read before you call</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mt-4">
            {guidesFor(area.slug).map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}`} className="surface lift rounded-[var(--radius-card)] p-5 group">
                <p className="text-[15px] font-medium group-hover:text-brand-400 transition-colors">{g.title}</p>
                <p className="text-[13px] leading-relaxed text-paper-500 mt-2">{g.summary}</p>
                <span className="text-[12.5px] text-brand-400 mt-3 inline-block">Read the guide →</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <FaqSchema faqs={content.faqs} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `${area.name} in Australia`,
            description: area.blurb,
            url: `${SITE.url}/${area.slug}`,
            breadcrumb: {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
                { "@type": "ListItem", position: 2, name: area.name, item: `${SITE.url}/${area.slug}` },
              ],
            },
          }),
        }}
      />
    </>
  );
}
