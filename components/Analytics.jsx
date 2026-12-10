"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { GA_ID, analyticsEnabled } from "@/lib/analytics";

// Loads GA4 once the page is interactive, so it never delays what the customer sees.
// Staff screens aren't measured: GA's own opt-out flag is set while on /admin.
export default function Analytics() {
  const pathname = usePathname() || "";
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    // Local and test machines are never measured
    const local = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(window.location.hostname);
    if (analyticsEnabled) window[`ga-disable-${GA_ID}`] = isAdmin || local;
  }, [isAdmin]);

  if (!analyticsEnabled) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;` +
          `if(location.pathname.indexOf('/admin')===0||/^(localhost|127\\.|0\\.0\\.0\\.0|\\[::1\\])/.test(location.hostname)){window['ga-disable-${GA_ID}']=true;}` +
          `gtag('js',new Date());gtag('config','${GA_ID}',{currency:'NPR'});`}
      </Script>
    </>
  );
}
