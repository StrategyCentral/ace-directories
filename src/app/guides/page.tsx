import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { GUIDES } from "@/content/guides";

export const metadata: Metadata = {
  title: "Legal Guides in Plain English",
  description:
    "Plain English guides to common Australian legal situations: how the process works, what to do first, and when you actually need a lawyer.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "Guides" }]}
        eyebrow="Plain English"
        title="Understand it before you pay for it."
        intro="Short guides to the legal situations most Australians run into. Each one explains how the process works, what to do first, and the point at which a lawyer earns their fee."
      />
      <div className="mx-auto max-w-[1240px] px-5 pb-16">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((g) => (
            <Link key={g.slug} href={`/guides/${g.slug}`} className="surface lift rounded-[var(--radius-card)] p-6 group flex flex-col">
              <p className="text-[11px] tracking-[0.14em] uppercase text-paper-600">{g.practiceLabel} · {g.minutes} min read</p>
              <p className="text-[16px] font-medium mt-3 group-hover:text-brand-400 transition-colors">{g.title}</p>
              <p className="text-[13px] leading-relaxed text-paper-500 mt-3">{g.summary}</p>
              <span className="text-[12.5px] text-brand-400 mt-4 pt-1">Read the guide →</span>
            </Link>
          ))}
        </div>
        <p className="text-[12px] leading-relaxed text-paper-600 mt-10 max-w-[760px]">
          These guides are general information, not legal advice. Laws differ between states and change over time.
          Speak to a lawyer about your own situation before you act.
        </p>
      </div>
    </>
  );
}
