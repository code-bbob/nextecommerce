import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import BlackNavBar from "@/components/blackNavbar";
import Footer from "@/components/Footer.server";
import { fontVars } from "@/components/home/fonts";
import { cx, wrap, heading } from "@/components/home/tw";
import { KitPlates, SavingBadge } from "@/components/bundles/BundleCard";
import BundleBuyPanel from "@/components/bundles/BundleBuyPanel.client";
import { getBundle, rs } from "@/lib/bundles";
import { getCDNImageUrl } from "@/utils/imageUtils";

export const revalidate = 300;

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const b = await getBundle(slug);
  if (!b) return { title: "Bundle not found | Digitech" };
  const title = `${b.name}: save ${rs(b.saving)} | Bundles | Digitech`;
  const description = `${b.tagline} ${b.items.map((i) => i.product.name).join(", ")} for ${rs(b.price)} instead of ${rs(b.list_price)}.`;
  return {
    title,
    description,
    alternates: { canonical: `/bundles/${b.slug}` },
    openGraph: { title, description, images: b.items[0]?.product.image ? [getCDNImageUrl(b.items[0].product.image)] : [] },
  };
}

export default async function BundlePage({ params }) {
  const { slug } = await params;
  const bundle = await getBundle(slug);
  if (!bundle) notFound();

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
            <li className="flex items-center gap-1.5">
              <Link href="/bundles" className={cx("rounded-sm hover:text-dt-ink hover:underline underline-offset-[0.25em]", focus)}>Bundles</Link>
              <ChevronRight size={14} aria-hidden="true" className="opacity-50" />
            </li>
            <li><span aria-current="page" className="text-dt-ink font-medium">{bundle.name}</span></li>
          </ol>
        </nav>

        {/* Desktop: kit and story on the left, the buy panel beside them. Phones: the panel straight after the photos */}
        <div className="mt-6 grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-x-12 items-start max-[1024px]:grid-cols-1">
          <div className="min-w-0 col-start-1 row-start-1">
            <header>
              <h1 className={cx(heading, "text-dt-section max-w-[18ch]")}>{bundle.name}</h1>
              {bundle.tagline && <p className="m-0 mt-4 max-w-[48ch] text-dt-ink2 text-dt-md text-pretty">{bundle.tagline}</p>}
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="font-light text-dt-figure leading-none tracking-[-0.03em] tabular-nums">{rs(bundle.price)}</span>
                <span className="text-dt-md text-dt-muted line-through tabular-nums">{rs(bundle.list_price)}</span>
                <SavingBadge bundle={bundle} />
              </div>
            </header>

            <KitPlates items={bundle.items} priority className="mt-8 p-3 rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] max-[640px]:rounded-[20px] max-[640px]:p-2" />
          </div>

          <aside aria-label="Buy the kit" className="col-start-2 row-start-1 row-span-2 sticky top-28 max-[1024px]:static max-[1024px]:col-start-1 max-[1024px]:row-start-auto max-[1024px]:row-span-1 max-[1024px]:mt-8">
            <BundleBuyPanel bundle={bundle} />
          </aside>

          <div className="min-w-0 col-start-1">
            {bundle.description?.length > 0 && (
              <section aria-labelledby="why-h" className="mt-14 max-[640px]:mt-10">
                <h2 id="why-h" className={cx(heading, "text-dt-title")}>Why this kit</h2>
                <div className="mt-4 flex flex-col gap-4 max-w-[64ch] text-dt-ink2 leading-[1.65] text-pretty">
                  {bundle.description.map((para, i) => <p key={i} className="m-0">{para}</p>)}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
