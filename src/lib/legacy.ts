/**
 * Where the pre-2026 WordPress addresses go now.
 *
 * The old site ran three directory themes over ten years, so the same thing
 * lived at /firm-category/…, /placecategory/… and /lawyers/…-lawyers. The list
 * of patterns comes from the Wayback Machine index (8,874 archived pages,
 * pulled 4 Dec 2026). Pure functions, no database: middleware calls these.
 */

/** First match wins, so the narrow rules sit above the broad ones. */
const CATEGORY_RULES: [RegExp, string][] = [
  [/divorce/, "divorce-lawyers"],
  [/custody|child-support|adoption/, "child-custody-lawyers"],
  [/family|marriage/, "family-lawyers"],
  [/drink-driving|traffic|transport-motor|alcohol/, "traffic-lawyers"],
  [/work-?cover|workers-comp/, "workers-compensation-lawyers"],
  [/medical|health/, "medical-negligence-lawyers"],
  [/motor-vehicle-accident|injury|asbestos|public-liability/, "personal-injury-lawyers"],
  [/compensation/, "compensation-lawyers"],
  [/crim|defen[cs]e|drug|fraud|assault|homicide/, "criminal-lawyers"],
  [/conveyanc|settlement-agent/, "conveyancers"],
  [/contest|estate-dispute/, "estate-dispute-lawyers"],
  [/will|estate-and|estate-law|trust-law|power-of-attorney|power-attorney|probate/, "wills-estates-lawyers"],
  [/real-estate|property/, "property-lawyers"],
  [/senior|elder/, "elder-lawyers"],
  [/workplace|employ|ohs|industrial/, "employment-lawyers"],
  [/immigration|migration|visa|humanitarian/, "immigration-lawyers"],
  [/copyright|patent|trade-?mark|intellectual|entertainment/, "ip-lawyers"],
  [/tax/, "tax-lawyers"],
  [/bankrupt|insolven|liquidation/, "insolvency-lawyers"],
  [/debt/, "debt-recovery-lawyers"],
  [/franchis/, "franchise-lawyers"],
  [/construction|building/, "construction-lawyers"],
  [/planning|environment|natural-resources|agriculture/, "planning-environment-lawyers"],
  [/contract/, "contract-lawyers"],
  [/mediat|arbitrat/, "mediators"],
  [/litigation|dispute/, "litigation-lawyers"],
  [/notar/, "notary-public"],
  [/barrister/, "barristers"],
  [/human-rights|indigenous|aboriginal/, "administrative-lawyers"],
  [/business|small-business|partnership|corporate/, "business-lawyers"],
  [/commercial|insurance|bank|finance|liquor|gaming|aviation|marine|pharma|food/, "commercial-lawyers"],
];

export function legacyCategory(slug: string): string {
  const s = slug.toLowerCase();
  for (const [re, to] of CATEGORY_RULES) if (re.test(s)) return `/${to}`;
  return "/practice-areas";
}

/** Old one-off pages. Keys have no trailing slash. */
const STATIC: Record<string, string> = {
  "/lawyers": "/practice-areas",
  "/about-us": "/about",
  "/terms-of-service": "/terms",
  "/submit-listing": "/list-your-firm",
  "/submit-listing-2": "/list-your-firm",
  "/submit": "/list-your-firm",
  "/advertise": "/list-your-firm",
  "/register-2": "/list-your-firm",
  "/shop": "/pricing",
  "/payment-checkout": "/pricing",
  "/fastest-way-gain-new-clients-2": "/list-your-firm",
  "/blog": "/guides",
  "/news": "/guides",
  "/company-news": "/guides",
  "/support": "/contact",
  "/support-articles": "/contact",
  "/new-message": "/contact",
  "/categories": "/practice-areas",
  "/listings": "/practice-areas",
  "/law-listings": "/practice-areas",
  "/quick-search": "/search",
  "/your-listings": "/dashboard",
  "/listings-stats-dashboard": "/dashboard",
  "/password-reset": "/claim",
  "/zaxaa-member-members-login": "/claim",
  "/feed": "/",
  "/sitemap_index.xml": "/sitemap.xml",
  "/main-sitemap.xsl": "/sitemap.xml",
};

const ADVICE: [RegExp, string][] = [
  [/divorce/, "/guides/how-divorce-works-in-australia"],
  [/power-(of-)?attorney/, "/guides/wills-and-powers-of-attorney"],
  [/legal-aid/, "/legal-aid"],
  [/family/, "/guides/separation-children-and-property"],
  [/criminal/, "/guides/charged-with-an-offence"],
  [/employment/, "/guides/unfair-dismissal-and-losing-your-job"],
  [/property/, "/guides/buying-or-selling-a-home"],
  [/business|commercial/, "/guides/buying-or-starting-a-business"],
];

/** Returns the new path for an old one, or null when the path is not legacy. */
export function legacyRedirect(pathname: string): string | null {
  let p = pathname.replace(/\/+$/, "") || "/";

  // WordPress hung /feed, /embed and /amp off every page.
  const stripped = p.replace(/\/(feed|embed|amp|rss2)(\/(rss2|atom))?$/, "");
  if (stripped !== p) {
    p = stripped || "/";
    return legacyRedirect(p) ?? p;
  }

  if (STATIC[p]) return STATIC[p];

  const seg = p.split("/").filter(Boolean);
  const [head, second] = seg;
  if (!head) return null;

  if ((head === "place" || head === "lawyer") && second) return `/firm/${second}`;
  if (head === "firm-category" || head === "placecategory") {
    // Sub-categories were three deep; the most specific segment decides.
    for (let i = seg.length - 1; i >= 1; i--) {
      const to = legacyCategory(seg[i]);
      if (to !== "/practice-areas") return to;
    }
    return "/practice-areas";
  }
  // /lawyers/<place> is live; /lawyers/<category>-lawyers was the old theme.
  if (head === "lawyers" && second && /-lawyers?$/.test(second)) return legacyCategory(second);
  if (head === "lawyer-categories") return "/practice-areas";
  if (head === "legal-advice") {
    for (const [re, to] of ADVICE) if (second && re.test(second)) return to;
    return "/guides";
  }
  if (head === "support") return "/contact";
  if (head === "my-account") return "/dashboard";
  if (head === "product" || head === "product-category" || head === "product-tag" || head === "recommends") return "/pricing";
  if (head === "tag" || head === "category" || head === "job-tag") return "/guides";
  return null;
}
