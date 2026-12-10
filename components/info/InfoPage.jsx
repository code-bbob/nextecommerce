import Link from "next/link";
import { ChevronRight, Mail, MapPin, PackageSearch, Phone } from "lucide-react";
import BlackNavBar from "@/components/blackNavbar";
import Footer from "@/components/Footer.server";
import { fontVars } from "@/components/home/fonts";
import { cx } from "@/components/home/tw";
import { ADDRESS, ADDRESS_LINE, EMAIL, PHONE, POLICY_UPDATED, SITE_NAME, abs, tel } from "@/lib/site";

export const HELP_PAGES = [
  { href: "/faq", label: "FAQ" },
  { href: "/shipping", label: "Delivery" },
  { href: "/returns", label: "Returns & refunds" },
  { href: "/warranty", label: "Warranty" },
  { href: "/contact", label: "Contact us" },
  { href: "/about", label: "About us" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms of service" },
];

const focus = "rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-[3px]";
export const textLink = cx("text-dt-ink underline decoration-dt-rule underline-offset-[3px] hover:decoration-dt-ink", focus);

// Long-form text: headings, paragraphs and lists inside an article share one rhythm
const prose = cx(
  "min-w-0 max-w-[68ch] text-dt-md text-dt-ink2 leading-[1.7] text-pretty",
  "[&_h2]:m-0 [&_h2]:mt-14 [&_h2]:mb-4 [&_h2]:scroll-mt-28 [&_h2]:!font-albert [&_h2]:text-dt-lg [&_h2]:font-semibold [&_h2]:tracking-[-0.01em] [&_h2]:text-dt-ink [&_h2:first-child]:mt-0",
  "[&_h3]:m-0 [&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:text-dt-md [&_h3]:font-semibold [&_h3]:text-dt-ink",
  "[&_p]:m-0 [&_p+p]:mt-4 [&_p+ul]:mt-3 [&_ul+p]:mt-4 [&_ol+p]:mt-4 [&_p+ol]:mt-3",
  "[&_ul]:m-0 [&_ul]:pl-5 [&_ul]:list-disc [&_ul]:marker:text-dt-muted [&_ol]:m-0 [&_ol]:pl-5 [&_ol]:list-decimal [&_li+li]:mt-2",
  "[&_strong]:text-dt-ink [&_strong]:font-semibold"
);

export function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" so content can never close the script element
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function breadcrumbLd(path, title) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
      { "@type": "ListItem", position: 2, name: title, item: abs(path) },
    ],
  };
}

export function infoMetadata({ path, title, description }) {
  return {
    title: { absolute: `${title} | ${SITE_NAME}` },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, title: `${title} | ${SITE_NAME}`, description, siteName: SITE_NAME, locale: "en_NP" },
    twitter: { card: "summary", title: `${title} | ${SITE_NAME}`, description },
  };
}

/**
 * The frame of a help or policy page.
 * toc: [{ id, label }] for the section list; updated: show the "last updated" date (policies).
 */
export default function InfoPage({ path, eyebrow, title, intro, toc, updated, pageType = "WebPage", ld = [], children, aside }) {
  const updatedText = new Date(`${POLICY_UPDATED}T00:00:00+05:45`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="bg-dt-paper">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": pageType,
              "@id": `${abs(path)}#page`,
              url: abs(path),
              name: title,
              description: intro,
              inLanguage: "en-NP",
              isPartOf: { "@id": `${abs("/")}#website` },
              publisher: { "@id": `${abs("/")}#store` },
              ...(updated ? { dateModified: POLICY_UPDATED } : {}),
            },
            breadcrumbLd(path, title),
            ...ld,
          ],
        }}
      />
      <BlackNavBar color="white" />
      <main
        id="main"
        className={cx(fontVars, "min-h-screen bg-dt-paper text-dt-ink font-albert text-dt-md leading-[1.55] antialiased [font-synthesis:none]")}
      >
        <div className="w-full max-w-[1200px] mx-auto px-8 pt-12 pb-24 max-[640px]:px-4 max-[640px]:pt-8 max-[640px]:pb-16">
          <nav aria-label="Breadcrumb" className="block">
            <ol className="m-0 p-0 list-none flex items-center gap-1.5 text-dt-sm text-dt-muted">
              <li>
                <Link href="/" className={cx("hover:text-dt-ink", focus)}>Home</Link>
              </li>
              <li aria-hidden="true"><ChevronRight size={14} /></li>
              <li aria-current="page" className="text-dt-ink2">{title}</li>
            </ol>
          </nav>

          <header className="mt-8 max-w-[760px]">
            {eyebrow && <p className="m-0 text-dt-sm font-semibold text-dt-ink2">{eyebrow}</p>}
            <h1 className="m-0 mt-3 !font-heading font-normal text-dt-section leading-[1.05] tracking-[-0.022em] text-balance">{title}</h1>
            {intro && <p className="m-0 mt-5 max-w-[56ch] text-dt-md text-dt-ink2 text-pretty">{intro}</p>}
            {updated && (
              <p className="m-0 mt-4 text-dt-sm text-dt-muted">
                Last updated <time dateTime={POLICY_UPDATED}>{updatedText}</time>
              </p>
            )}
          </header>

          <div
            className={cx(
              "mt-14 grid gap-16 items-start max-[1024px]:grid-cols-1 max-[1024px]:gap-10 max-[640px]:mt-10",
              toc ? "grid-cols-[200px_minmax(0,1fr)_280px]" : "grid-cols-[minmax(0,1fr)_300px]"
            )}
          >
            {toc && (
              <nav aria-label="On this page" className="block sticky top-28 max-[1024px]:hidden">
                <p className="m-0 mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-dt-muted">On this page</p>
                <ol className="m-0 p-0 list-none grid gap-2 text-dt-sm border-l border-dt-rule">
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`} className={cx("block -ml-px pl-4 border-l border-transparent text-dt-ink2 hover:text-dt-ink hover:border-dt-ink", focus)}>
                        {t.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <article className={prose}>{children}</article>

            <aside className="flex flex-col gap-4 sticky top-28 max-[1024px]:static" aria-label="Help">
              {aside}
              <HelpCard />
              <nav aria-label="Help pages" className="block p-6 rounded-2xl bg-dt-white ring-1 ring-dt-rule">
                <p className="m-0 mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-dt-muted">Help pages</p>
                <ul className="m-0 p-0 list-none grid gap-2 text-dt-sm">
                  {HELP_PAGES.map((p) => (
                    <li key={p.href}>
                      <Link
                        href={p.href}
                        aria-current={p.href === path ? "page" : undefined}
                        className={cx(
                          p.href === path ? "font-semibold text-dt-ink" : "text-dt-ink2 hover:text-dt-ink",
                          focus
                        )}
                      >
                        {p.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function HelpCard() {
  const row = cx("flex items-start gap-3 text-dt-sm text-dt-ink2 hover:text-dt-ink", focus);
  return (
    <div className="p-6 rounded-2xl bg-dt-black text-dt-onblack">
      <p className="m-0 text-dt-md font-semibold">Still need help?</p>
      <p className="m-0 mt-1 text-dt-sm text-dt-onblackmuted">Call us, write to us or visit the store.</p>
      <ul className="m-0 mt-5 p-0 list-none grid gap-3.5">
        <li>
          <a href={tel(PHONE)} className={cx(row, "!text-dt-onblack hover:!text-dt-orange")}>
            <Phone size={16} aria-hidden="true" className="mt-0.5 flex-none text-dt-orange" />
            <span className="font-semibold tabular-nums">{PHONE}</span>
          </a>
        </li>
        <li>
          <a href={`mailto:${EMAIL}`} className={cx(row, "!text-dt-onblack hover:!text-dt-orange break-all")}>
            <Mail size={16} aria-hidden="true" className="mt-0.5 flex-none text-dt-orange" />
            {EMAIL}
          </a>
        </li>
        <li>
          <a href={ADDRESS.mapUrl} target="_blank" rel="noopener noreferrer" className={cx(row, "!text-dt-onblackmuted hover:!text-dt-onblack")}>
            <MapPin size={16} aria-hidden="true" className="mt-0.5 flex-none text-dt-orange" />
            <span>
              {ADDRESS_LINE}
              <span className="sr-only"> (opens Google Maps in a new tab)</span>
            </span>
          </a>
        </li>
        <li>
          <Link href="/tracking" className={cx(row, "!text-dt-onblackmuted hover:!text-dt-onblack")}>
            <PackageSearch size={16} aria-hidden="true" className="mt-0.5 flex-none text-dt-orange" />
            Track an order
          </Link>
        </li>
      </ul>
    </div>
  );
}
