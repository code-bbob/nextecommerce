import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, PackageSearch } from "lucide-react";
import { fontVars } from "@/components/home/fonts";
import { cx, wrap } from "@/components/home/tw";
import { STORES, SOCIALS } from "@/components/home/contact";

const focus =
  "rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focusblack focus-visible:outline-offset-[3px]";
const link = cx(
  "text-dt-onblackmuted hover:text-dt-onblack transition-colors duration-150 motion-reduce:transition-none",
  focus,
);
const colHead =
  "m-0 mb-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[oklch(62%_0.01_250)]";

const SHOP = [
  { label: "Laptops", href: "/laptop" },
  { label: "Smartphones", href: "/smartphone" },
  { label: "Accessories", href: "/accessories" },
  { label: "Deals", href: "/deals" },
  { label: "Bundles", href: "/bundles" },
  { label: "Custom PC", href: "/custom-pc-in-nepal" },
  { label: "All products", href: "/store" },
];

const HELP = [
  { label: "Track an order", href: "/tracking" },
  { label: "Delivery", href: "/shipping" },
  { label: "Returns & refunds", href: "/returns" },
  { label: "Warranty", href: "/warranty" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact us", href: "/contact" },
];

const LEGAL = [
  { label: "About us", href: "/about" },
  { label: "Tech blog", href: "/blog" },
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of service", href: "/terms" },
];

function Column({ title, links }) {
  return (
    <nav aria-label={title} className="block">
      <h2 className={colHead}>{title}</h2>
      <ul className="m-0 p-0 list-none grid gap-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={link}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className={cx(
        fontVars,
        "font-albert bg-dt-black text-dt-onblack text-dt-sm leading-normal antialiased",
      )}
    >
      <div className={cx(wrap, "py-12 max-[640px]:py-10")}>
        <div className="grid grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] gap-x-10 gap-y-10 max-[960px]:grid-cols-4 max-[960px]:gap-x-6 max-[640px]:grid-cols-2">
          {/* Brand */}
          <div className="max-[960px]:col-span-4 max-[640px]:col-span-2">
            <Link
              href="/"
              className={cx("inline-block", focus)}
              aria-label="Digitech home"
            >
              <Image
                src="/images/digi.png"
                alt=""
                width={632}
                height={290}
                className="w-[104px] h-auto"
              />
            </Link>
            <p className="m-0 mt-4 max-w-[34ch] text-dt-onblackmuted text-pretty">
              Genuine laptops, phones and accessories with official warranty.
              Cash on delivery across Nepal.
            </p>
            <Link
              href="/tracking"
              className={cx(
                "group mt-6 inline-flex items-center gap-2 h-10 pl-3.5 pr-4 rounded-full border border-dt-blackrule text-dt-onblack font-semibold",
                "hover:bg-dt-orange hover:border-dt-orange hover:text-dt-ink transition-colors duration-200 motion-reduce:transition-none",
                focus,
              )}
            >
              <PackageSearch
                size={16}
                aria-hidden="true"
                className="text-dt-orange group-hover:text-dt-ink"
              />
              Track your order
            </Link>
          </div>

          <Column title="Shop" links={SHOP} />
          <Column title="Help" links={HELP} />

          {/* Visit and follow */}
          <div className="max-[960px]:col-span-2 grid gap-7 max-[960px]:grid-cols-2 max-[960px]:gap-x-6">
            <div>
              <h2 className={colHead}>Visit us</h2>
              <ul className="m-0 p-0 list-none grid gap-2.5">
                {STORES.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cx(link, "inline-flex items-center gap-1")}
                    >
                      {s.label}
                      <ArrowUpRight size={14} aria-hidden="true" />
                      <span className="sr-only">
                        {" "}
                        store on Google Maps (opens in a new tab)
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className={colHead}>Follow</h2>
              <ul className="m-0 p-0 list-none flex flex-wrap gap-2">
                {SOCIALS.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${label} (opens in a new tab)`}
                      className={cx(
                        "inline-grid place-items-center w-9 h-9 rounded-full bg-dt-black2 text-dt-onblackmuted",
                        "hover:bg-dt-onblack hover:text-dt-ink transition-colors duration-150 motion-reduce:transition-none",
                        focus,
                      )}
                    >
                      <Icon size={15} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-dt-blackrule">
        <div
          className={cx(
            wrap,
            "py-5 flex items-center justify-between gap-x-6 gap-y-2 flex-wrap text-xs text-[oklch(62%_0.01_250)]",
          )}
        >
          <p className="m-0">© {year} Digitech Enterprises</p>
          <nav aria-label="Company and legal" className="block">
            <ul className="m-0 p-0 list-none flex flex-wrap gap-x-5 gap-y-2">
              {LEGAL.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={cx("hover:text-dt-onblack", focus)}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
