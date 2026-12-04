import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "The Aussie Lawyer Directory is an independent directory. It is not a law firm and does not give legal advice.",
  alternates: { canonical: "/disclaimer" },
};

const SECTIONS: [string, string][] = [
  [
    "We are a directory",
    "Aussie Lawyer Directory is an independent directory. We are not a law firm, we do not give legal advice, and we do not recommend or endorse any lawyer or firm."
  ],
  [
    "Listings may be out of date",
    "Listings are provided for information only. Details on unclaimed listings come from public sources and may be out of date. Always check a lawyer's current practising certificate and credentials with the relevant state or territory legal regulator before engaging them."
  ],
  [
    "No lawyer and client relationship",
    "Using this site, sending an enquiry through it, or chatting with our assistant does not create a lawyer and client relationship with us or with any firm. That relationship begins only when a firm agrees to act for you."
  ],
  [
    "Paid placement",
    "Featured listings and Suburb Exclusive positions are paid placements and are labelled. Paying for a listing does not affect how we moderate reviews."
  ],
  [
    "Reviews",
    "Reviews are the opinions of individual users and are not endorsed by us. We moderate them against our review policy. Firms cannot pay to remove or change a genuine review."
  ],
  [
    "Urgent help",
    "If you are in danger, call 000. If you cannot afford a lawyer, Legal Aid in your state can help, and our Legal Aid page lists every service."
  ]
];

export default function Page() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "Disclaimer" }]}
        eyebrow="Transparency"
        title="Disclaimer"
        intro="What this directory is, and what it is not."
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
