"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, SlidersHorizontal, X, Star } from "lucide-react";
import ProductGrid from "@/components/productGrid";
import FilterSidebar from "@/components/filterSidebar";
import BlackNavBar from "@/components/blackNavbar";
import Footer from "@/components/Footer.server";
import { fontVars } from "@/components/home/fonts";
import { cx, wrap, heading, btnDark, btnQuiet } from "@/components/home/tw";

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";

// Page numbers around the current one, with the first and last always reachable
function pageList(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push(`gap-${p}`);
    out.push(p);
  });
  return out;
}

/**
 * ProductPageLayout - Consistent layout component for all product listing pages
 * Used by: Store, Search, Category, Brand, Series, Deals pages
 */
export default function ProductPageLayout({
  products,
  pagination,
  currentPage,
  onPageChange,
  onOrderingChange,
  onRatingChange,
  onMinRatingChange,
  onMinPriceChange,
  onMaxPriceChange,
  onBrandNameChange,
  pageTitle,
  pageDescription,
  breadcrumbItems = [],
  gridCols = 4,
  isLoading = false,
}) {
  const [ordering, setOrdering] = useState("");
  const [rating, setRating] = useState("");
  const [minRating, setMinRating] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [brandName, setBrandName] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleOrderingChange = (value) => {
    setOrdering(value);
    onOrderingChange?.(value);
  };
  const handleRatingChange = (value) => {
    setRating(value);
    onRatingChange?.(value);
  };
  const handleMinRatingChange = (value) => {
    setMinRating(value);
    onMinRatingChange?.(value);
  };
  const handleMinPriceChange = (value) => {
    setMinPrice(value);
    onMinPriceChange?.(value);
  };
  const handleMaxPriceChange = (value) => {
    setMaxPrice(value);
    onMaxPriceChange?.(value);
  };
  const handleBrandNameChange = (value) => {
    setBrandName(value);
    onBrandNameChange?.(value);
  };

  // Each page's handlers rebuild the filters from one snapshot, so clearing several at once in a row
  // would undo each other; a clean load of the page without filters clears them all reliably.
  const resetAll = () => {
    window.location.assign(window.location.pathname);
  };

  const formatRs = (n) => Number(n || 0).toLocaleString();
  const activeFilters = [
    ordering && { label: ordering === "price" ? "Price: low to high" : "Price: high to low", clear: () => handleOrderingChange("") },
    rating && { label: rating === "-rating" ? "Rating: highest first" : "Rating: lowest first", clear: () => handleRatingChange("") },
    minPrice && { label: `From Rs ${formatRs(minPrice)}`, clear: () => handleMinPriceChange("") },
    maxPrice && { label: `Up to Rs ${formatRs(maxPrice)}`, clear: () => handleMaxPriceChange("") },
    brandName && { label: brandName, clear: () => handleBrandNameChange("") },
    minRating && { label: `${minRating}+ stars`, clear: () => handleMinRatingChange(""), star: true },
  ].filter(Boolean);

  const filterProps = {
    values: { ordering, rating, minRating, minPrice, maxPrice, brandName },
    setOrdering: handleOrderingChange,
    setRating: handleRatingChange,
    setMinRating: handleMinRatingChange,
    setMinPrice: handleMinPriceChange,
    setMaxPrice: handleMaxPriceChange,
    setBrandName: handleBrandNameChange,
    onReset: resetAll,
  };

  // The drawer locks the page behind it and closes on Escape
  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  const total = pagination?.total_pages || 1;
  const current = pagination?.current_page || currentPage || 1;
  const count = pagination?.count;

  const pageBtn = cx(
    "inline-grid place-items-center min-w-11 h-11 px-3 rounded-full text-dt-sm font-semibold tabular-nums",
    "transition-[background-color,color] duration-200 ease-dt motion-reduce:transition-none",
    focus
  );

  return (
    <div className={cx(fontVars, "flex flex-col min-h-screen bg-dt-paper text-dt-ink font-albert antialiased")}>
      <BlackNavBar color="inherit" />

      {/* Header: breadcrumb, title, count */}
      <header className={cx(wrap, "pt-8 pb-8 max-[960px]:pt-4 max-[960px]:pb-6")}>
        {breadcrumbItems.length > 0 && (
          <nav aria-label="Breadcrumb">
            <ol className="m-0 p-0 list-none flex flex-wrap items-center gap-1.5 text-dt-sm text-dt-muted">
              {breadcrumbItems.map((item, index) => (
                <li key={index} className="flex items-center gap-1.5">
                  {item.href ? (
                    <Link href={item.href} className={cx("rounded-sm hover:text-dt-ink hover:underline underline-offset-[0.25em]", focus)}>
                      {item.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-dt-ink font-medium">{item.label}</span>
                  )}
                  {index < breadcrumbItems.length - 1 && <ChevronRight size={14} aria-hidden="true" className="opacity-50" />}
                </li>
              ))}
            </ol>
          </nav>
        )}

        {pageTitle && (
          <div className="flex items-end justify-between gap-6 mt-5 max-[960px]:flex-col max-[960px]:items-start max-[960px]:gap-3">
            <div className="min-w-0">
              <h1 className={cx(heading, "text-dt-section max-w-[22ch]")}>{pageTitle} in Nepal</h1>
              {pageDescription && <p className="mt-3 mb-0 max-w-[52ch] text-dt-ink2 text-pretty">{pageDescription}</p>}
            </div>
            {typeof count === "number" && (
              <p className="m-0 flex-none text-dt-sm text-dt-muted tabular-nums max-[960px]:hidden">
                {count.toLocaleString()} product{count === 1 ? "" : "s"}
                {total > 1 && <> on {total} pages</>}
              </p>
            )}
          </div>
        )}
      </header>

      <div className={cx(wrap, "flex-grow grid grid-cols-[288px_minmax(0,1fr)] gap-8 items-start pb-24 max-[1024px]:!flex max-[1024px]:flex-col max-[1024px]:gap-4 max-[960px]:pb-16")}>
        {/* Filters: a sticky card on desktop */}
        <aside aria-label="Filters" className="sticky top-[158px] max-[1024px]:hidden">
          <div className="max-h-[calc(100vh-174px)] overflow-y-auto overscroll-contain p-6 rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] shadow-dt-soft [scrollbar-width:thin]">
            <p className="m-0 mb-6 flex items-center gap-2 text-dt-md font-semibold">
              <SlidersHorizontal size={18} aria-hidden="true" />
              Refine
            </p>
            <FilterSidebar {...filterProps} />
          </div>
        </aside>

        <main className="min-w-0 w-full">
          {/* Toolbar: the filters button on smaller screens, and what is applied */}
          <div className="flex flex-wrap items-center gap-2 mb-5 empty:hidden min-[1025px]:[&:not(:has(span))]:hidden">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className={cx(btnDark, "!min-h-11 hidden max-[1024px]:inline-flex")}
              aria-haspopup="dialog"
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              Filters
              {activeFilters.length > 0 && (
                <span className="inline-grid place-items-center min-w-5 h-5 px-1 rounded-full bg-dt-orange text-dt-ink text-xs font-bold tabular-nums">
                  {activeFilters.length}
                </span>
              )}
            </button>
            {activeFilters.map((f) => (
              <span key={f.label} className="inline-flex items-center gap-1 h-9 pl-3.5 pr-1 rounded-full bg-dt-white ring-1 ring-dt-rule text-dt-sm font-medium">
                {f.star && <Star size={13} aria-hidden="true" className="fill-dt-orange text-dt-orange" />}
                {f.label}
                <button
                  type="button"
                  onClick={f.clear}
                  aria-label={`Remove filter: ${f.label}`}
                  className={cx("inline-grid place-items-center w-7 h-7 rounded-full text-dt-muted hover:bg-dt-paper2 hover:text-dt-ink", focus)}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </span>
            ))}
            {activeFilters.length > 1 && (
              <button type="button" onClick={resetAll} className={cx("min-h-9 px-2 rounded-full text-dt-sm font-semibold underline decoration-dt-rule underline-offset-[0.35em] hover:decoration-current", focus)}>
                Clear all
              </button>
            )}
            {typeof count === "number" && (
              <p className="m-0 ml-auto text-dt-sm text-dt-muted tabular-nums hidden max-[960px]:block">
                {count.toLocaleString()} product{count === 1 ? "" : "s"}
              </p>
            )}
          </div>

          <ProductGrid products={products} isLoading={isLoading} gridCols={gridCols} onResetFilters={resetAll} />

          {/* Pagination */}
          {total > 1 && (
            <nav aria-label="Pagination" className="mt-14 flex flex-col items-center gap-4">
              <div className="flex items-center gap-2 p-1.5 rounded-full bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] shadow-dt-soft">
                <button
                  type="button"
                  onClick={() => onPageChange?.(current - 1)}
                  disabled={!pagination.previous || current === 1}
                  className={cx(btnQuiet, "!min-h-11 !px-4 !border-transparent disabled:!opacity-40")}
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                  <span className="max-[640px]:sr-only">Previous</span>
                </button>
                <ol className="m-0 p-0 list-none flex items-center gap-1 max-[640px]:hidden">
                  {pageList(current, total).map((p) =>
                    typeof p === "string" ? (
                      <li key={p} aria-hidden="true" className="w-6 text-center text-dt-muted">…</li>
                    ) : (
                      <li key={p}>
                        <button
                          type="button"
                          onClick={() => p !== current && onPageChange?.(p)}
                          aria-current={p === current ? "page" : undefined}
                          aria-label={`Page ${p}`}
                          className={cx(pageBtn, p === current ? "bg-dt-orange text-dt-ink" : "text-dt-ink hover:bg-dt-paper2")}
                        >
                          {p}
                        </button>
                      </li>
                    )
                  )}
                </ol>
                <span className="hidden max-[640px]:inline px-2 text-dt-sm font-semibold tabular-nums">
                  {current} / {total}
                </span>
                <button
                  type="button"
                  onClick={() => onPageChange?.(current + 1)}
                  disabled={!pagination.next || current === total}
                  className={cx(btnDark, "!min-h-11 !px-5 disabled:!opacity-40")}
                >
                  <span className="max-[640px]:sr-only">Next</span>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
              <p className="m-0 text-dt-sm text-dt-muted tabular-nums">
                Page {current} of {total}
              </p>
            </nav>
          )}
        </main>
      </div>

      {/* Filters drawer for tablets and phones */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[1000] text-dt-ink font-albert min-[1025px]:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-dt-veil animate-nav-fade motion-reduce:animate-none" onClick={() => setDrawerOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex flex-col max-h-[88vh] rounded-t-[28px] bg-dt-paper shadow-dt-nav animate-nav-drop motion-reduce:animate-none">
            <div className="flex items-center justify-between pl-6 pr-3 h-16 border-b border-dt-rule">
              <p className="m-0 flex items-center gap-2 text-dt-lg font-semibold">
                <SlidersHorizontal size={18} aria-hidden="true" />
                Filters
              </p>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className={cx("inline-grid place-items-center w-11 h-11 rounded-full hover:bg-dt-paper2", focus)}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 pt-6 pb-4">
              <FilterSidebar {...filterProps} />
            </div>
            <div className="p-4 border-t border-dt-rule bg-dt-white">
              <button type="button" onClick={() => setDrawerOpen(false)} className={cx(btnDark, "w-full")}>
                Show {typeof count === "number" ? `${count.toLocaleString()} ` : ""}results
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
