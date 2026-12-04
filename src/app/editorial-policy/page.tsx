import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Editorial Policy",
  description: "How the Aussie Lawyer Directory writes, reviews and corrects its guides and practice area information.",
  alternates: { canonical: "/editorial-policy" },
};

const SECTIONS: [string, string][] = [
  [
    "General information, not legal advice",
    "Everything we publish is general information to help you understand a process and find the right kind of lawyer. It is not legal advice and it does not take your circumstances into account. For advice about your situation, speak to a lawyer."
  ],
  [
    "Plain English",
    "We write for a person with a problem, not for lawyers. If a legal term is needed, we explain it."
  ],
  [
    "Independence",
    "Firms cannot pay to be mentioned in a guide, to change what a guide says, or to have a competitor left out. Paid placement exists only on listing pages, where it is labelled."
  ],
  [
    "Accuracy and updates",
    "Law differs between states and territories and changes over time. Where a page describes a process, we say which state it applies to where that matters, and we update pages when we learn something has changed."
  ],
  [
    "Corrections",
    "If something on this site is wrong, email us with the page address and what is wrong. We review every report and correct confirmed errors promptly."
  ],
  [
    "AI assistance",
    "Our chat assistant, Maddie, is an AI. She says so, she does not give legal advice, and she does not favour firms that pay. Some firm profiles are drafted with AI writing tools by the firms themselves, who remain responsible for what their profile says."
  ]
];

export default function Page() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "Editorial Policy" }]}
        eyebrow="Transparency"
        title="How we write and review content"
        intro="The rules behind every explainer, guide and practice area page on this site."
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
