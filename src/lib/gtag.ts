/**
 * Analytics events. The Google tag (loaded in components/Analytics.tsx) sends
 * these to Google Analytics. Names follow GA4's recommended events so reports
 * and conversions work without mapping. Never pass a name, email, phone number
 * or the text of an enquiry: only what happened and its value.
 */
type Params = Record<string, string | number | boolean | undefined | unknown[]>;

export function gaEvent(name: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { gtag?: (...a: unknown[]) => void };
  try {
    w.gtag?.("event", name, params);
  } catch {
    /* analytics must never break the page */
  }
}
