import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { cx, heading, ctaChip } from "@/components/home/tw";
import { getCDNImageUrl } from "@/utils/imageUtils";
import { rs } from "@/lib/bundles";

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-4";

// The kit's products laid side by side on plates, the first one large
export function KitPlates({ items, priority = false, className }) {
  const shown = items.slice(0, 4);
  return (
    <div className={cx("grid gap-2 grid-cols-2 grid-rows-2 aspect-[5/4]", className)}>
      {shown.map((it, i) => (
        <div
          key={it.product.product_id}
          className={cx(
            "relative rounded-2xl bg-dt-paper2 overflow-hidden max-[640px]:rounded-xl",
            shown.length === 1 && "col-span-2 row-span-2",
            shown.length === 2 && "row-span-2",
            shown.length === 3 && i === 0 && "row-span-2"
          )}
        >
          <Image
            src={getCDNImageUrl(it.product.image)}
            alt=""
            fill
            priority={priority && i === 0}
            sizes="(max-width: 960px) 50vw, 25vw"
            className="object-contain p-[12%] mix-blend-multiply"
          />
          {it.quantity > 1 && (
            <span className="absolute top-2.5 right-2.5 inline-grid place-items-center min-w-7 h-7 px-2 rounded-full bg-dt-black text-dt-onblack text-dt-xs font-semibold tabular-nums">
              ×{it.quantity}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export function SavingBadge({ bundle, className }) {
  if (!bundle.saving) return null;
  return (
    <span className={cx("inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-dt-black text-dt-onblack text-dt-sm font-semibold tabular-nums whitespace-nowrap", className)}>
      Save {rs(bundle.saving)}
      <span className="font-normal text-dt-onblackmuted">· {bundle.saving_percent}%</span>
    </span>
  );
}

// A smaller card for the grid: plates on top, the name and price below
export function BundleTile({ bundle }) {
  const count = bundle.items.reduce((n, it) => n + it.quantity, 0);
  return (
    <article className="group relative flex flex-col p-3 pb-6 rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] shadow-dt-soft max-[640px]:rounded-[20px]">
      <KitPlates items={bundle.items} className="!aspect-[4/3]" />
      <div className="flex flex-col flex-1 px-3 pt-5 min-w-0">
        <p className="m-0 text-dt-xs font-semibold uppercase tracking-[0.12em] text-dt-muted">
          {count} {count === 1 ? "item" : "items"}
        </p>
        <h3 className={cx(heading, "mt-2 text-dt-title")}>
          <Link href={`/bundles/${bundle.slug}`} className={cx("rounded-sm after:absolute after:inset-0 after:rounded-3xl", focus)}>
            {bundle.name}
          </Link>
        </h3>
        {bundle.tagline && <p className="m-0 mt-2 text-dt-sm text-dt-ink2 text-pretty line-clamp-3">{bundle.tagline}</p>}
        <div className="mt-auto pt-5 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
          <div className="flex flex-col">
            <span className="text-dt-xs text-dt-muted line-through tabular-nums">{rs(bundle.list_price)}</span>
            <span className="font-light text-dt-index leading-none tracking-[-0.02em] tabular-nums">{rs(bundle.price)}</span>
          </div>
          {bundle.available ? <SavingBadge bundle={bundle} /> : <span className="text-dt-sm font-semibold text-dt-muted">Out of stock</span>}
        </div>
      </div>
    </article>
  );
}

export default function BundleCard({ bundle, priority = false }) {
  const count = bundle.items.reduce((n, it) => n + it.quantity, 0);
  return (
    <article className="group relative grid grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-10 p-4 pr-10 rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] shadow-dt-soft max-[960px]:grid-cols-1 max-[960px]:gap-6 max-[960px]:pr-4 max-[960px]:pb-6 max-[640px]:rounded-[20px]">
      <KitPlates items={bundle.items} priority={priority} />

      <div className="flex flex-col justify-center min-w-0 max-[960px]:px-2">
        <p className="m-0 text-dt-xs font-semibold uppercase tracking-[0.12em] text-dt-muted">
          Bundle · {count} {count === 1 ? "item" : "items"}
        </p>
        <h3 className={cx(heading, "mt-3 text-dt-hero")}>
          <Link href={`/bundles/${bundle.slug}`} className={cx("rounded-sm after:absolute after:inset-0 after:rounded-3xl", focus)}>
            {bundle.name}
          </Link>
        </h3>
        {bundle.tagline && <p className="m-0 mt-3 max-w-[44ch] text-dt-ink2 text-pretty">{bundle.tagline}</p>}

        <ul className="m-0 mt-5 p-0 list-none flex flex-col gap-1.5 text-dt-sm text-dt-ink2">
          {bundle.items.map((it) => (
            <li key={it.product.product_id} className="flex gap-2 min-w-0">
              <span aria-hidden="true" className="text-dt-muted">—</span>
              <span className="truncate">{it.quantity > 1 ? `${it.quantity} × ` : ""}{it.product.name}</span>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap items-end gap-x-4 gap-y-3">
          <div className="flex flex-col">
            <span className="text-dt-sm text-dt-muted line-through tabular-nums">{rs(bundle.list_price)}</span>
            <span className="font-light text-dt-figure leading-none tracking-[-0.03em] tabular-nums">{rs(bundle.price)}</span>
          </div>
          <SavingBadge bundle={bundle} className="mb-1" />
        </div>

        <span className="mt-7 inline-flex items-center gap-2 self-start text-dt-sm font-semibold">
          {bundle.available ? "See what's in the kit" : "Currently out of stock"}
          <span className={cx(ctaChip, "!mr-0 bg-dt-orange text-dt-ink")}>
            <ArrowRight size={16} aria-hidden="true" />
          </span>
        </span>
      </div>
    </article>
  );
}
