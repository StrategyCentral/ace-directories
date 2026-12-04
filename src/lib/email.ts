import { Resend } from "resend";
import { SITE } from "./site";
import { db } from "./supabase";
import { ESSENTIAL, isSuppressed, unsubUrl } from "./unsubscribe";

const key = process.env.RESEND_API_KEY;
const from = process.env.RESEND_FROM || `${SITE.name} <hello@${SITE.domain}>`;

let client: Resend | null = null;
function resend() {
  if (!key) return null;
  if (!client) client = new Resend(key);
  return client;
}

interface SendArgs {
  to: string;
  subject: string;
  html: string;
  template: string;
  listingId?: string;
  claimId?: string;
}

export async function send({ to, subject, html, template, listingId, claimId }: SendArgs) {
  const r = resend();
  if (!r) {
    console.warn(`[email] RESEND_API_KEY missing — skipped "${template}" to ${to}`);
    return { skipped: true };
  }

  // Honour opt-outs for everything except replies to something the person just did.
  if (!ESSENTIAL.has(template) && (await isSuppressed(to).catch(() => false))) {
    console.info(`[email] ${template} to ${to} skipped: unsubscribed`);
    return { skipped: true };
  }

  const unsub = unsubUrl(to);
  const { data, error } = await r.emails.send({
    from, to, subject,
    html: html.replaceAll("{{UNSUB_URL}}", unsub),
    headers: {
      "List-Unsubscribe": `<${unsub.replace("/unsubscribe?", "/api/unsubscribe?")}>, <mailto:${SITE.supportEmail}?subject=unsubscribe>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });
  if (error) {
    console.error(`[email] ${template} to ${to} failed:`, error);
    return { error };
  }

  try {
    await db().from("email_log").insert({
      to_email: to,
      template,
      listing_id: listingId ?? null,
      claim_id: claimId ?? null,
      provider_id: data?.id ?? null,
    });
  } catch (e) {
    console.error("[email] log write failed", e);
  }

  return { id: data?.id };
}

/* --------------------------------------------------------------- templates */

const shell = (body: string, preheader: string) => `
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${SITE.name}</title></head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<span style="display:none;font-size:1px;color:#f4f6f9;">${preheader}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:32px 16px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e3e8ef;">
<tr><td style="background:#0b1220;padding:20px 28px;">
  <span style="color:#ffffff;font-size:15px;font-weight:600;letter-spacing:-0.2px;">Aussie Lawyer Directory</span>
</td></tr>
<tr><td style="padding:32px 28px;color:#1b2434;font-size:15px;line-height:1.62;">
${body}
</td></tr>
<tr><td style="padding:20px 28px;background:#f8fafc;border-top:1px solid #e3e8ef;color:#697586;font-size:11.5px;line-height:1.6;">
  ${SITE.name} · ${SITE.postal.replace(`${SITE.name}, `, "")}<br>
  Operated by ${SITE.entity} · ABN ${SITE.abn}<br>
  You received this because your practice is listed in our public directory.
  <a href="{{UNSUB_URL}}" style="color:#2f63f0;">Unsubscribe</a> ·
  <a href="${SITE.url}/remove-my-listing" style="color:#2f63f0;">Request removal</a> ·
  <a href="${SITE.url}/privacy" style="color:#2f63f0;">Privacy</a>
</td></tr>
</table>
</td></tr></table>
</body></html>`;

const button = (href: string, label: string) => `
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;">
<tr><td style="background:#2f63f0;border-radius:999px;">
<a href="${href}" style="display:inline-block;padding:13px 26px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;">${label}</a>
</td></tr></table>`;

const hoursLeft = (expiresAt: string) =>
  Math.max(0, Math.round((new Date(expiresAt).getTime() - Date.now()) / 3_600_000));

const escHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/**
 * A copy of a template's values with every string made safe to drop into HTML.
 * Names, messages and phone numbers are typed by strangers; unescaped, anyone
 * could send their own markup and links out under our address. Subjects are
 * plain text, so they keep using the raw values.
 */
function safe<T extends object>(opts: T): T {
  const out = { ...opts } as Record<string, unknown>;
  for (const k of Object.keys(out)) if (typeof out[k] === "string") out[k] = escHtml(out[k] as string);
  return out as T;
}

export function claimStartedEmail(opts: {
  firstName: string;
  firmName: string;
  slug: string;
  expiresAt: string;
}) {
  const x = safe(opts);
  const url = `${SITE.url}/claim/${x.slug}`;
  return {
    subject: `Your claim on ${opts.firmName} is open — 72 hours to finish`,
    html: shell(
      `<p>Hi ${x.firstName},</p>
       <p>You've confirmed your address at <strong>${x.firmName}</strong>, so the claim is
       open and the page is being held for you while you finish it.</p>
       <p>You have <strong>${hoursLeft(x.expiresAt)} hours</strong>. If you don't finish in
       that window nothing is lost — the hold simply lifts and the listing carries on exactly
       as it is. You can start again whenever suits.</p>
       ${button(url, "Finish my claim")}
       <p style="color:#697586;font-size:13px;">Didn't start this? Ignore this email and the
       claim expires on its own, or <a href="${SITE.url}/contact" style="color:#2f63f0;">tell us</a>.</p>`,
      `${hoursLeft(x.expiresAt)} hours to complete your listing claim`,
    ),
  };
}

export function claimVerifyEmail(opts: {
  firstName: string;
  firmName: string;
  token: string;
  domainMatch: boolean;
}) {
  const x = safe(opts);
  const url = `${SITE.url}/api/claims/verify?token=${encodeURIComponent(x.token)}`;
  return {
    subject: `Confirm your claim on ${opts.firmName}`,
    html: shell(
      `<p>Hi ${x.firstName},</p>
       <p>You've asked to take control of the <strong>${x.firmName}</strong> listing on the
       Aussie Lawyer Directory. Confirm this address is yours and we'll open the claim.</p>
       ${button(url, "Confirm and continue")}
       ${
         x.domainMatch
           ? `<p style="color:#697586;font-size:13px;">Once confirmed you'll go straight to
              choosing a plan, and the listing is reserved for you while you do.</p>`
           : `<p style="color:#697586;font-size:13px;">Because this isn't an email address at the
              firm's own domain, we'll do a quick manual check before handing over the listing —
              usually within a business day. Nothing changes on the page in the meantime.</p>`
       }
       <p style="color:#697586;font-size:13px;">Didn't request this? Ignore this email. Nothing
       happens to the listing without someone confirming an address, and we never remove a
       listing because a stranger clicked something.</p>`,
      `Confirm your claim on ${x.firmName}`,
    ),
  };
}

/** Internal: tells the owner a verified claim is waiting on a manual check. */
export function claimNeedsReviewEmail(opts: {
  firmName: string;
  place: string;
  firmWebsite: string | null;
  who: string;
  role: string | null;
  email: string;
  phone: string | null;
  reviewUrl: string;
}) {
  const x = safe(opts);
  const row = (k: string, v: string | null) =>
    v ? `<tr><td style="padding:4px 14px 4px 0;color:#697586;">${k}</td><td>${v}</td></tr>` : "";
  return {
    subject: `Claim waiting on you: ${opts.firmName}`,
    html: shell(
      `<p><strong>${x.who}</strong> has confirmed their email and wants to claim
       <strong>${x.firmName}</strong>${x.place ? ` (${x.place})` : ""}. The address
       isn't at the firm's own domain, so nothing happens until you decide.</p>
       <table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px;margin:8px 0 4px;">
       ${row("Role", x.role)}${row("Email", x.email)}${row("Phone", x.phone)}
       ${row("Firm website on file", x.firmWebsite ?? "none")}
       </table>
       ${button(x.reviewUrl, "Review this claim")}
       <p style="color:#697586;font-size:13px;">Approve and they get an email to pick a plan.
       Decline and the listing stays exactly as it is.</p>`,
      `${x.who} is waiting on a manual check`,
    ),
  };
}

export function claimApprovedEmail(opts: {
  firstName: string;
  firmName: string;
  slug: string;
  expiresAt: string;
}) {
  const x = safe(opts);
  const url = `${SITE.url}/claim/${x.slug}`;
  return {
    subject: `Your claim on ${opts.firmName} is approved`,
    html: shell(
      `<p>Hi ${x.firstName},</p>
       <p>We've checked your claim on <strong>${x.firmName}</strong> and approved it. The
       last step is choosing a plan, and then the page is yours to edit.</p>
       ${button(url, "Choose a plan")}
       <p style="color:#697586;font-size:13px;">The page is held for you for
       ${hoursLeft(x.expiresAt)} hours. If you don't finish in that time nothing is lost:
       the hold lifts and the listing carries on as it is.</p>`,
      `Your claim on ${x.firmName} is approved`,
    ),
  };
}

export function claimReminderEmail(opts: {
  firstName: string;
  firmName: string;
  slug: string;
  expiresAt: string;
  suburb: string | null;
}) {
  const x = safe(opts);
  const url = `${SITE.url}/claim/${x.slug}`;
  const h = hoursLeft(x.expiresAt);
  const urgent = h <= 24;
  return {
    subject: urgent
      ? `${h} hours left to finish your ${opts.firmName} claim`
      : `Reminder: your ${opts.firmName} listing claim is still open`,
    html: shell(
      `<p>Hi ${x.firstName},</p>
       <p>Your claim on <strong>${x.firmName}</strong>${
         x.suburb ? ` in ${x.suburb}` : ""
       } hasn't been completed yet.</p>
       <p style="${urgent ? "color:#b42318;font-weight:600;" : ""}">
       ${h} hours remain on the hold. After that you'd need to start the claim again.</p>
       <p>While it sits unclaimed, anyone searching for your firm sees a name and a phone
       number — no website link, no practice areas, no way to enquire.</p>
       ${button(url, "Complete my claim")}`,
      `${h} hours left on your listing claim`,
    ),
  };
}

export function claimExpiredEmail(opts: { firstName: string; firmName: string; slug?: string }) {
  const x = safe(opts);
  return {
    subject: `Your hold on ${opts.firmName} has lapsed`,
    html: shell(
      `<p>Hi ${x.firstName},</p>
       <p>The 72-hour hold on <strong>${x.firmName}</strong> has ended without a plan being
       chosen. Nothing has changed on the listing: it is still in the directory as a basic
       record, exactly as it was before.</p>
       <p>You can start the claim again whenever it suits. We won't email you about this
       claim again.</p>
       ${button(`${SITE.url}/claim${x.slug ? `/${x.slug}` : ""}`, "Start again")}`,
      "Your claim hold has ended. The listing is unchanged.",
    ),
  };
}

export function claimCompletedEmail(opts: {
  firstName: string;
  firmName: string;
  slug: string;
  planName: string;
}) {
  const x = safe(opts);
  return {
    subject: `${opts.firmName} is verified — your profile is live`,
    html: shell(
      `<p>Hi ${x.firstName},</p>
       <p><strong>${x.firmName}</strong> is now a verified listing on the ${x.planName} plan.
       Your profile is live and the verified badge is showing.</p>
       <p>Next: add your firm description, logo and practice areas. A complete profile gets
       markedly more enquiries than a bare one.</p>
       ${button(`${SITE.url}/dashboard`, "Complete my profile")}
       <p style="color:#697586;font-size:13px;">Your public page:
       <a href="${SITE.url}/firm/${x.slug}" style="color:#2f63f0;">${SITE.domain}/firm/${x.slug}</a></p>`,
      "Your listing is live",
    ),
  };
}

/**
 * The stat block that does the selling: a firm's own traffic, rendered as the
 * dashboard tiles they'd see after signing up. Tables and inline styles only —
 * Outlook and Gmail ignore almost everything else.
 */
function statCard(stats: {
  views30: number;
  calls30: number;
  views90: number;
  enquiries30: number;
}) {
  const tile = (value: number, label: string, accent = false) => `
    <td width="25%" align="center" style="padding:14px 6px;">
      <div style="font-size:26px;font-weight:700;color:${accent ? "#b0872a" : "#0b1220"};line-height:1.1;">
        ${value.toLocaleString("en-AU")}
      </div>
      <div style="font-size:10.5px;color:#697586;margin-top:4px;letter-spacing:.04em;">${label}</div>
    </td>`;

  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
         style="border:1px solid #e3e8ef;border-radius:12px;background:#f8fafc;margin:22px 0;">
    <tr><td style="padding:12px 16px 0;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:#697586;">
      Your listing · last 30 days
    </td></tr>
    <tr><td>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        ${tile(stats.views30, "Profile views")}
        ${tile(stats.calls30, "Phone taps", true)}
        ${tile(stats.enquiries30, "Enquiries", true)}
        ${tile(stats.views90, "Views (90d)")}
      </tr></table>
    </td></tr>
  </table>`;
}

/**
 * Cold outreach to an unclaimed listing. Leads with the firm's own numbers.
 *
 * Wording follows Larry Legal's review of 4 Dec 2026 (Spam Act, ACL, Privacy
 * Act): no claim about what a visitor searched for or that views are clients,
 * no ranking predictions, the source of the address is stated, and the paid
 * step is named up front. Version A (with numbers) goes out only when the
 * listing had at least one view; views are counted by a browser beacon after
 * two seconds and known crawlers are dropped in /api/track.
 */
export function outreachEmail(opts: {
  firstName?: string | null;
  firmName: string;
  slug: string;
  suburb: string | null;
  state: string | null;
  practiceLabel: string;
  stats: { views30: number; calls30: number; views90: number; enquiries30: number };
}) {
  const x = safe(opts);
  const url = `${SITE.url}/firm/${x.slug}`;
  const claim = `${SITE.url}/claim/${x.slug}`;
  const busy = x.stats.views30 > 0;
  const greeting = x.firstName ? `Hi ${x.firstName},` : "Hi there,";
  const times = x.stats.views30 === 1 ? "time" : "times";

  return {
    subject: busy
      ? `${opts.firmName}'s listing was viewed ${opts.stats.views30} ${times} in the last 30 days`
      : `${opts.firmName} is listed on Aussie Lawyer Directory. Is this you?`,
    html: shell(
      `<p>${greeting}</p>
       <p>${x.firmName} has a listing on the Aussie Lawyer Directory. We created it from
       public sources, and nobody at your firm has logged in to it. We found this address on
       your firm's website.</p>
       ${busy ? statCard(x.stats) : ""}
       ${
         busy
           ? `<p>Right now the page shows your firm's name, suburb and phone number. It has no
              website link, no practice areas and no enquiry form.</p>`
           : `<p>The page is live but basic: your firm's name, suburb and phone number. A fuller
              listing gives visitors more to go on, such as a website link, your practice areas
              and an enquiry form.</p>`
       }
       <p>Starting a claim takes about two minutes and costs nothing. To finish it and manage
       the page yourself you choose a paid plan, and the prices are shown before you pay. If
       you do nothing, the basic listing stays up free.</p>
       ${button(claim, "Claim this listing")}
       <p style="color:#697586;font-size:13px;">
         Your current page: <a href="${url}" style="color:#2f63f0;">${SITE.domain}/firm/${x.slug}</a><br>
         Not your firm, or you'd rather not be listed?
         <a href="${SITE.url}/remove-my-listing" style="color:#2f63f0;">Remove my listing</a> is
         free and we do it within two business days.
       </p>
       <p style="color:#697586;font-size:12px;">This is a one-off message, sent because your
       firm's contact details are published on its website for business enquiries.</p>`,
      busy
        ? `${opts.stats.views30} profile ${opts.stats.views30 === 1 ? "view" : "views"} in the last 30 days`
        : `Your firm has an unclaimed listing on ${SITE.domain}`,
    ),
  };
}

export function reviewVerifyEmail(opts: {
  firstName: string;
  firmName: string;
  token: string;
}) {
  const x = safe(opts);
  const url = `${SITE.url}/api/reviews/verify?token=${encodeURIComponent(x.token)}`;
  return {
    subject: `Confirm your review of ${opts.firmName}`,
    html: shell(
      `<p>Hi ${x.firstName},</p>
       <p>Thanks for reviewing <strong>${x.firmName}</strong>. Confirm your email address
       and we'll put it in the queue.</p>
       ${button(url, "Confirm my review")}
       <p style="color:#697586;font-size:13px;">Every review is read by a person before it is
       published — usually within a business day. We publish criticism as readily as praise;
       what we check is that the review is genuine and lawful.</p>
       <p style="color:#697586;font-size:13px;">Didn't write this? Ignore this email and
       nothing will be published.</p>`,
      `Confirm your review of ${x.firmName}`,
    ),
  };
}

export function reviewLiveEmail(opts: {
  firmName: string;
  slug: string;
  rating: number;
  authorName: string;
}) {
  const x = safe(opts);
  return {
    subject: `New ${opts.rating}-star review for ${opts.firmName}`,
    html: shell(
      `<p>${x.authorName} has left ${x.firmName} a ${x.rating}-star review, and it is
       now live on your profile.</p>
       <p>You can reply to it from your dashboard. A considered reply to a critical review
       tends to read better to prospective clients than the review itself.</p>
       ${button(`${SITE.url}/dashboard`, "Read and reply")}
       <p style="color:#697586;font-size:13px;">If you believe a review is fake, defamatory or
       breaches our guidelines, report it from your profile page and it comes down immediately
       while we look at it.</p>`,
      `New review for ${x.firmName}`,
    ),
  };
}

export function enquiryEmail(opts: {
  firmName: string;
  name: string;
  email: string;
  phone: string | null;
  matter: string;
  urgency: string;
}) {
  const x = safe(opts);
  return {
    subject: `New enquiry for ${opts.firmName} via ${SITE.shortName}`,
    html: shell(
      `<p>You have a new enquiry from the Aussie Lawyer Directory.</p>
       <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;font-size:14px;">
         <tr><td style="padding:6px 0;color:#697586;width:90px;">Name</td><td>${x.name}</td></tr>
         <tr><td style="padding:6px 0;color:#697586;">Email</td><td><a href="mailto:${x.email}" style="color:#2f63f0;">${x.email}</a></td></tr>
         ${x.phone ? `<tr><td style="padding:6px 0;color:#697586;">Phone</td><td>${x.phone}</td></tr>` : ""}
         <tr><td style="padding:6px 0;color:#697586;">Urgency</td><td>${x.urgency}</td></tr>
       </table>
       <p style="margin-top:18px;padding:16px;background:#f8fafc;border-radius:10px;white-space:pre-line;">${x.matter}</p>
       <p style="color:#697586;font-size:12.5px;">Reply directly to the enquirer — we don't sit in the middle.</p>`,
      `New enquiry for ${x.firmName}`,
    ),
  };
}
