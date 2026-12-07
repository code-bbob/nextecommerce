import ProductTopSection from "@/components/ProductTopSection.client";
import { PairsBlock, MoreBlock } from "@/components/recs/ProductRecs.server";
import ProductReviews from "@/components/ProductReviews.client";
import OnThisPage from "@/components/OnThisPage.client";
import { Suspense } from "react";
import { cx, wrap, heading } from "@/components/home/tw";

// The description arrives as HTML from the store's editor; these rules give it the page's type
const prose = cx(
  "text-dt-md leading-[1.7] text-dt-ink2 max-w-[68ch]",
  "[&_p]:my-0 [&_p+p]:mt-4 [&_strong]:text-dt-ink [&_strong]:font-semibold [&_b]:text-dt-ink",
  "[&_h1]:!font-albert [&_h2]:!font-albert [&_h3]:!font-albert [&_h4]:!font-albert",
  "[&_h1]:text-dt-lg [&_h2]:text-dt-lg [&_h3]:text-dt-md [&_h4]:text-dt-md [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_h4]:font-semibold",
  "[&_h1]:text-dt-ink [&_h2]:text-dt-ink [&_h3]:text-dt-ink [&_h4]:text-dt-ink [&_h1]:mt-8 [&_h2]:mt-8 [&_h3]:mt-6 [&_h4]:mt-6 [&_h1]:mb-3 [&_h2]:mb-3 [&_h3]:mb-2 [&_h4]:mb-2",
  "[&_ul]:my-4 [&_ul]:pl-5 [&_ul]:list-disc [&_ol]:my-4 [&_ol]:pl-5 [&_ol]:list-decimal [&_li]:my-1.5 [&_li]:pl-1",
  "[&_a]:text-dt-ink [&_a]:underline [&_a]:underline-offset-[0.2em]",
  "[&_img]:my-6 [&_img]:rounded-2xl [&_img]:max-w-full [&_img]:h-auto",
  "[&_table]:w-full [&_table]:my-6 [&_td]:py-2 [&_td]:pr-4 [&_td]:align-top [&_td]:border-b [&_td]:border-dt-rule",
  "[overflow-wrap:anywhere]"
);

export default function ProductDetails({ product }) {
  const specs = (Array.isArray(product?.attributes) ? product.attributes : []).filter((a) => a?.value);

  return (
    <main className="w-full">
      <ProductTopSection product={product} />

      {/* Add-ons near the buying decision (the old "Complete your setup" feed is broken on the server) */}
      <Suspense fallback={null}>
        <div className={cx(wrap, "mt-16 empty:hidden max-[960px]:mt-12")}>
          <PairsBlock product={product} />
        </div>
      </Suspense>

      <div className={cx(wrap, "mt-20 max-[960px]:mt-14")}>
          {/* On wide screens, a sticky jump list beside the reading column */}
          <div className="grid grid-cols-12 gap-x-10 items-start max-[1024px]:!flex max-[1024px]:flex-col">
            <OnThisPage
              items={[
                ...(product?.description ? [{ id: "overview", label: "Overview" }] : []),
                ...(specs.length > 0 ? [{ id: "specifications", label: "Specifications" }] : []),
                { id: "reviews", label: "Reviews" },
              ]}
            />

            <div className="col-span-9 min-w-0 w-full flex flex-col gap-20 max-[960px]:gap-14">
              {product?.description && (
                <section id="overview" aria-labelledby="overview-h" className="scroll-mt-[180px]">
                  <h2 id="overview-h" className={cx(heading, "text-dt-section mb-8 max-[640px]:mb-6")}>Overview</h2>
                  <div className={prose} dangerouslySetInnerHTML={{ __html: product.description }} />
                </section>
              )}

              {specs.length > 0 && (
                <section id="specifications" aria-labelledby="specs-h" className="scroll-mt-[180px]">
                  <div className="flex items-baseline justify-between gap-4 mb-8 max-[640px]:mb-6">
                    <h2 id="specs-h" className={cx(heading, "text-dt-section")}>Specifications</h2>
                    <p className="m-0 text-dt-sm text-dt-muted tabular-nums">{specs.length} details</p>
                  </div>
                  <dl className="m-0 rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] overflow-hidden max-[640px]:rounded-[20px]">
                    {specs.map((attr, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-8 px-8 py-4 border-t border-dt-rule first:border-t-0 even:bg-[oklch(98.6%_0.003_250)] max-[640px]:!flex max-[640px]:flex-col max-[640px]:gap-1 max-[640px]:px-5"
                      >
                        <dt className="text-dt-sm font-semibold text-dt-ink first-letter:uppercase">{attr.attribute}</dt>
                        <dd className="m-0 text-dt-sm text-dt-ink2 [overflow-wrap:anywhere]">{attr.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              <ProductReviews product={product} />
            </div>
          </div>
        </div>
      {/* Alternatives once the details have been read */}
      <Suspense fallback={null}>
        <div className={cx(wrap, "mt-20 empty:hidden max-[960px]:mt-14")}>
          <MoreBlock product={product} />
        </div>
      </Suspense>
    </main>
  );
}
