import Link from "next/link";
import { Mark } from "./Logo";
import { SITE, STATES, LEGAL_AID } from "@/lib/site";
import { getPracticeAreas } from "@/lib/queries";
import type { PracticeArea } from "@/lib/types";

export default async function SiteFooter() {
  let areas: PracticeArea[] = [];
  try {
    areas = (await getPracticeAreas()).filter((a) => a.tier === 1).slice(0, 12);
  } catch {
    /* render without the dynamic column */
  }

  return (
    <footer className="relative z-[1] mt-24">
      {/* A glowing seam where the page ends and the footer begins. */}
      <div className="footer-seam" aria-hidden="true" />

      <div className="footer-glass">
        {/* Emergency band: always visible, never behind a paywall */}
        <div className="border-b border-white/[0.06] bg-gold-500/[0.05]">
          <div className="mx-auto max-w-[1240px] px-5 py-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12.5px] text-center">
            <span className="text-gold-300 font-medium">Need urgent help and can&apos;t afford a lawyer?</span>
            <span className="text-paper-500">
              National Legal Aid{" "}
              <a href={`tel:${LEGAL_AID.NATIONAL.phone.replace(/\s/g, "")}`} className="text-paper-100 hover:text-brand-400">
                {LEGAL_AID.NATIONAL.phone}
              </a>
            </span>
            <Link href="/legal-aid" className="text-brand-400 hover:text-brand-200">
              Legal Aid in every state →
            </Link>
          </div>
        </div>

        {/* Brand block */}
        <div className="mx-auto max-w-[1240px] px-5 pt-16 pb-12 text-center">
          <div className="inline-flex footer-mark"><Mark size={44} /></div>
          <p className="display footer-wordmark text-[clamp(2rem,5vw,3.4rem)] mt-5 leading-none">{SITE.name}</p>
          <p className="text-[13.5px] leading-relaxed text-paper-400 max-w-[520px] mx-auto mt-5">
            An independent national directory of Australian law firms and solicitors, running since 2013.
            We are not a law firm and we do not give legal advice.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            <Link href="/search" className="btn btn-primary !py-2.5 !px-5 !text-[13px]">Find a lawyer</Link>
            <Link href="/claim" className="btn btn-ghost !py-2.5 !px-5 !text-[13px]">Claim your listing</Link>
            <Link href="/list-your-firm" className="btn btn-ghost !py-2.5 !px-5 !text-[13px]">For law firms</Link>
          </div>

          {/* States as a row of pills: the fastest way into the directory */}
          <ul className="mt-10 flex flex-wrap justify-center gap-2">
            {STATES.map((s) => (
              <li key={s.slug}>
                <Link href={`/lawyers/${s.slug}`} className="footer-pill">
                  <span className="text-paper-100">{s.code}</span>
                  <span className="hidden sm:inline text-paper-500"> · {s.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto max-w-[1040px] px-5 pb-14 grid gap-10 sm:grid-cols-3 text-center">
          <FooterCol title="Practice areas">
            {areas.slice(0, 8).map((a) => (
              <FooterLink key={a.slug} href={`/${a.slug}`}>{a.name}</FooterLink>
            ))}
            <FooterLink href="/practice-areas">All areas →</FooterLink>
          </FooterCol>

          <FooterCol title="Directory">
            <FooterLink href="/search">Search all listings</FooterLink>
            <FooterLink href="/guides">Legal guides</FooterLink>
            <FooterLink href="/legal-aid">Legal Aid</FooterLink>
            <FooterLink href="/pricing">Pricing</FooterLink>
            <FooterLink href="/dashboard">Firm login</FooterLink>
            <FooterLink href="/about">About ALD</FooterLink>
            <FooterLink href="/contact">Contact</FooterLink>
          </FooterCol>

          <FooterCol title="How we work">
            <FooterLink href="/methodology">Where listings come from</FooterLink>
            <FooterLink href="/listing-policy">How ranking works</FooterLink>
            <FooterLink href="/review-policy">Review policy</FooterLink>
            <FooterLink href="/editorial-policy">Editorial policy</FooterLink>
            <FooterLink href="/disclaimer">Disclaimer</FooterLink>
            <FooterLink href="/remove-my-listing">Remove my listing</FooterLink>
          </FooterCol>
        </div>

        <div className="border-t border-white/[0.06]">
          <div className="mx-auto max-w-[1240px] px-5 py-7 text-center text-[12px] text-paper-600 space-y-3">
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              <Link href="/terms" className="hover:text-paper-300">Terms</Link>
              <Link href="/privacy" className="hover:text-paper-300">Privacy</Link>
              <Link href="/disclaimer" className="hover:text-paper-300">Disclaimer</Link>
              <Link href="/listing-policy" className="hover:text-paper-300">Listing policy</Link>
              <Link href="/review-policy" className="hover:text-paper-300">Reviews</Link>
              <Link href="/remove-my-listing" className="hover:text-paper-300">Remove my listing</Link>
            </div>
            <p>© {new Date().getFullYear()} {SITE.name}. Made in Australia.</p>
            <p className="text-paper-600/80">Operated by {SITE.entity}, ABN {SITE.abn}.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow mb-4">{title}</p>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-[13px] text-paper-500 hover:text-paper-100 transition-colors">
        {children}
      </Link>
    </li>
  );
}
