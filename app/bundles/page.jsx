import Link from "next/link";
import { ChevronRight } from "lucide-react";
import BlackNavBar from "@/components/blackNavbar";
import Footer from "@/components/Footer.server";
import { fontVars } from "@/components/home/fonts";
import { cx, wrap, heading, btnDark } from "@/components/home/tw";
import BundleCard, { BundleTile } from "@/components/bundles/BundleCard";
import { getBundles } from "@/lib/bundles";

export const revalidate = 300;

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";

export const metadata = {
  title: "Bundles: Tech Kits That Cost Less Together | Digitech",
  description: "Kits of gadgets put together for one job, priced below what the parts cost on their own. Official warranty and cash on delivery across Nepal.",
  alternates: { canonical: "/bundles" },
};

export default async function BundlesPage() {
  const bundles = await getBundles();

  return (
    <div className={cx(fontVars, "flex flex-col min-h-screen bg-dt-paper text-dt-ink font-albert antialiased")}>
      <BlackNavBar color="inherit" />

      <main id="main" className={cx(wrap, "flex-1 pt-8 pb-24 max-[960px]:pt-4 max-[960px]:pb-16")}>
        <nav aria-label="Breadcrumb">
          <ol className="m-0 p-0 list-none flex flex-wrap items-center gap-1.5 text-dt-sm text-dt-muted">
            <li className="flex items-center gap-1.5">
              <Link href="/" className={cx("rounded-sm hover:text-dt-ink hover:underline underline-offset-[0.25em]", focus)}>Home</Link>
              <ChevronRight size={14} aria-hidden="true" className="opacity-50" />
            </li>
            <li><span aria-current="page" className="text-dt-ink font-medium">Bundles</span></li>
          </ol>
        </nav>

        <header className="mt-5 mb-10 max-[960px]:mb-6">
          <h1 className={cx(heading, "text-dt-section max-w-[18ch]")}>Bundles</h1>
          <p className="m-0 mt-3 max-w-[52ch] text-dt-ink2 text-pretty">
            Kits we've put together for one job, priced below what the parts cost on their own. Add a kit and the saving comes off at checkout.
          </p>
        </header>

        {bundles.length ? (
          <>
            {/* The first bundle is featured; the rest sit in a grid */}
            <BundleCard bundle={bundles[0]} priority />
            {bundles.length > 1 && (
              <div className="mt-8 grid grid-cols-3 gap-6 max-[1100px]:grid-cols-2 max-[640px]:grid-cols-1 max-[640px]:mt-5 max-[640px]:gap-5">
                {bundles.slice(1).map((b) => <BundleTile key={b.slug} bundle={b} />)}
              </div>
            )}
          </>
        ) : (
          <div className="py-20 text-center">
            <p className="m-0 text-dt-ink2">No bundles right now. Check back soon.</p>
            <Link href="/deals" className={cx(btnDark, "mt-6")}>See today's deals</Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
