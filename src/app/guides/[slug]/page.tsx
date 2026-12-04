import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { GUIDES, GUIDE_BY_SLUG, GUIDES_REVIEWED } from "@/content/guides";
import { jsonLd } from "@/lib/jsonld";
import { SITE } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: g.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = GUIDE_BY_SLUG[(await params).slug];
  if (!g) return {};
  return {
    title: g.title,
    description: g.summary,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { type: "article", title: g.title, description: g.summary, url: `${SITE.url}/guides/${g.slug}` },
  };
}

const reviewed = new Date(`${GUIDES_REVIEWED}T00:00:00+10:00`).toLocaleDateString("en-AU", {
  day: "numeric", month: "long", year: "numeric", timeZone: "Australia/Melbourne",
});

export default async function GuidePage({ params }: Props) {
  const g = GUIDE_BY_SLUG[(await params).slug];
  if (!g) notFound();
  const url = `${SITE.url}/guides/${g.slug}`;
  const others = GUIDES.filter((x) => x.slug !== g.slug).slice(0, 3);
  const findHref = g.practice === "general-practice" ? "/practice-areas" : `/${g.practice}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Article",
                "@id": `${url}#article`,
                headline: g.title,
                description: g.summary,
                inLanguage: "en-AU",
                datePublished: GUIDES_REVIEWED,
                dateModified: GUIDES_REVIEWED,
                mainEntityOfPage: url,
                author: { "@id": `${SITE.url}/#organization` },
                publisher: { "@id": `${SITE.url}/#organization` },
                isPartOf: { "@id": `${SITE.url}/#website` },
              },
              {
                "@type": "FAQPage",
                "@id": `${url}#faq`,
                mainEntity: g.faqs.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
              },
            ],
          }),
        }}
      />
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { href: "/guides", label: "Guides" }, { label: g.title }]}
        eyebrow={`Guide · ${g.minutes} min read`}
        title={g.title}
        intro={g.summary}
      />

      <article className="mx-auto max-w-[820px] px-5 pb-16">
        <div className="surface rounded-2xl p-6 md:p-7 border-brand-500/25">
          <p className="eyebrow text-brand-400">The short version</p>
          <ul className="mt-4 space-y-2.5">
            {g.short.map((s) => (
              <li key={s} className="flex gap-3 text-[14.5px] leading-relaxed text-paper-200">
                <span aria-hidden="true" className="text-brand-400 mt-[1px]">✓</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 space-y-10">
          {g.sections.map((s) => (
            <section key={s.h}>
              <h2 className="display text-[clamp(1.3rem,2.4vw,1.65rem)] text-paper-50">{s.h}</h2>
              {s.p?.map((p) => (
                <p key={p.slice(0, 40)} className="text-[15px] leading-[1.75] text-paper-300 mt-4">{p}</p>
              ))}
              {s.list && (
                <ul className="mt-4 space-y-2.5">
                  {s.list.map((li) => (
                    <li key={li.slice(0, 40)} className="flex gap-3 text-[15px] leading-relaxed text-paper-300">
                      <span aria-hidden="true" className="text-brand-400/80 mt-[1px]">•</span>
                      <span>{li}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <section className="mt-12">
          <h2 className="display text-[clamp(1.3rem,2.4vw,1.65rem)] text-paper-50">Common questions</h2>
          <div className="mt-5 space-y-3">
            {g.faqs.map((f) => (
              <details key={f.q} className="surface rounded-[var(--radius-card)] p-5 group">
                <summary className="cursor-pointer text-[15px] font-medium text-paper-100 list-none flex justify-between gap-4">
                  {f.q}
                  <span aria-hidden="true" className="text-paper-600 group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="text-[14.5px] leading-relaxed text-paper-400 mt-3">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="surface rounded-2xl p-6 md:p-8 mt-12 text-center border-gold-500/25">
          <p className="display text-[clamp(1.25rem,2.4vw,1.6rem)] text-paper-50">Ready to talk to someone?</p>
          <p className="text-[14px] text-paper-400 mt-2 max-w-[520px] mx-auto">
            Search firms that handle this kind of matter near you. If cost is the worry, Legal Aid is free to call.
          </p>
          <div className="flex flex-wrap gap-3 justify-center mt-6">
            <Link href={findHref} className="btn btn-primary">{g.practiceLabel} near you →</Link>
            <Link href="/legal-aid" className="btn btn-ghost">Free Legal Aid numbers</Link>
          </div>
        </div>

        <p className="text-[12px] leading-relaxed text-paper-600 mt-8">
          Reviewed {reviewed}. This guide is general information about Australian law and is not legal advice.
          Laws differ between states and territories and change over time, and time limits can be strict.
          Speak to a lawyer about your own situation before you act. See our{" "}
          <Link href="/editorial-policy" className="text-brand-400">editorial policy</Link> and{" "}
          <Link href="/disclaimer" className="text-brand-400">disclaimer</Link>.
        </p>

        <div className="mt-12 pt-8 border-t border-white/[0.06]">
          <p className="eyebrow">More guides</p>
          <div className="grid gap-3 sm:grid-cols-3 mt-4">
            {others.map((o) => (
              <Link key={o.slug} href={`/guides/${o.slug}`} className="surface lift rounded-[var(--radius-card)] p-5 group">
                <p className="text-[14px] font-medium group-hover:text-brand-400 transition-colors">{o.title}</p>
                <p className="text-[12px] text-paper-600 mt-2">{o.minutes} min read</p>
              </Link>
            ))}
          </div>
        </div>
      </article>
    </>
  );
}
