"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gaEvent } from "@/lib/gtag";

const TAG_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-K3S8BXRW";

/**
 * Google tag for the Aussie Lawyer Directory Analytics property (created
 * 4 Dec 2026). Not loaded on staff pages. Consent defaults to granted in
 * Australia and denied in the EU, UK and EEA, where nothing is stored until a
 * visitor agrees.
 */
export default function Analytics() {
  const pathname = usePathname() ?? "";
  const off = pathname.startsWith("/admin");

  // Clicks worth counting that have no code path of their own.
  useEffect(() => {
    if (off) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) gaEvent("call_click", { page_path: location.pathname });
      else if (href.startsWith("mailto:")) gaEvent("email_click", { page_path: location.pathname });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [off]);

  if (off) return null;
  return (
    <>
      <Script id="ald-consent" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});
gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','GB','CH','NO','IS','LI']});
gtag('js',new Date());`}
      </Script>
      <Script id="ald-gtag" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtm.js?id=${TAG_ID}`} />
    </>
  );
}

/** Fires one GA4 event when it mounts. Used on server-rendered result pages. */
export function GaEventOnce({ name, params, dedupeKey }: { name: string; params?: Record<string, string | number>; dedupeKey?: string }) {
  useEffect(() => {
    if (dedupeKey) {
      try {
        if (sessionStorage.getItem(dedupeKey)) return;
        sessionStorage.setItem(dedupeKey, "1");
      } catch { /* private mode */ }
    }
    // The tag loads after hydration; give it a moment so the event is not lost.
    const id = setTimeout(() => gaEvent(name, params), 1200);
    return () => clearTimeout(id);
  }, [name, params, dedupeKey]);
  return null;
}
