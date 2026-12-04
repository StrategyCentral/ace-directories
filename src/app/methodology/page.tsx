import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Methodology",
  description: "How the Aussie Lawyer Directory sources, checks, updates and corrects its listings of Australian law practices.",
  alternates: { canonical: "/methodology" },
};

const SECTIONS: [string, string][] = [
  [
    "Where listings come from",
    "Listings are compiled from publicly available business records: the practice name, its business address and its published business phone number. Firms can also add or claim their own listing. We do not publish private residential addresses or personal mobile numbers."
  ],
  [
    "What an unclaimed listing shows",
    "Only the basics from public records: name, suburb and phone number, and one practice category. Nothing on an unclaimed listing has been supplied or confirmed by the firm, and it may be out of date."
  ],
  [
    "What Verified means",
    "A Verified badge means a person at the firm proved control of an email address at the firm's own domain, or was approved after a manual check, and the firm now manages the profile itself. It is not a check of a practising certificate and it is not an endorsement. Always confirm a lawyer's current registration with the legal regulator in their state or territory."
  ],
  [
    "How listings are ordered",
    "Within a suburb or practice area page, paid plans appear first (Featured, then Verified), then unclaimed listings, ordered by review count and then alphabetically. One firm may hold a paid Suburb Exclusive position for one practice area in one suburb, and that card is labelled as paid placement. Payment never removes another firm from a page."
  ],
  [
    "Keeping it accurate",
    "We remove entries that are not law practices and merge duplicate records when we find them. Firms that claim their listing keep their own details current. If you see something wrong, tell us and we will correct it."
  ],
  [
    "Corrections and removal",
    "Any firm can have its listing corrected or removed, free, without buying anything. We action requests within two business days. A removed listing drops out of the directory and the sitemap."
  ]
];

export default function Page() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "Methodology" }]}
        eyebrow="Transparency"
        title="Where our listings come from"
        intro="How a practice gets into the directory, what we check, and how to fix something that is wrong."
      />
      <div className="mx-auto max-w-[820px] px-5 pb-16 space-y-8">
        {SECTIONS.map(([h, body]) => (
          <section key={h}>
            <h2 className="text-[15px] font-medium text-paper-100">{h}</h2>
            <p className="text-[14px] leading-relaxed text-paper-400 mt-2">{body}</p>
          </section>
        ))}
        <p className="text-[13px] text-paper-500 pt-4 border-t border-white/[0.06]">
          Operated by {SITE.entity}, ABN {SITE.abn}. Questions or corrections:{" "}
          <a href={`mailto:${SITE.supportEmail}`} className="text-brand-400">{SITE.supportEmail}</a>.{" "}
          See also our <Link href="/listing-policy" className="text-brand-400">listing policy</Link>,{" "}
          <Link href="/review-policy" className="text-brand-400">review policy</Link> and{" "}
          <Link href="/privacy" className="text-brand-400">privacy policy</Link>.
        </p>
      </div>
    </>
  );
}
