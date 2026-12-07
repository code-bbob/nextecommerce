"use client"

import { useEffect, useState, memo } from "react"
import { Search, Star } from "lucide-react"
import { cx, btnDark } from "@/components/home/tw"

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2"
const fade = "transition-[background-color,color,border-color] duration-200 ease-dt motion-reduce:transition-none"

// A toggle chip: pressing the active one clears it.
function Chip({ active, onClick, children, label }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
      className={cx(
        "inline-flex items-center justify-center gap-1 min-h-10 px-3.5 rounded-full border text-dt-sm font-medium whitespace-nowrap",
        active
          ? "bg-dt-black border-dt-black text-dt-onblack"
          : "bg-dt-white border-dt-rule text-dt-ink hover:border-dt-ink",
        fade,
        focus
      )}
    >
      {children}
    </button>
  )
}

function Group({ title, children }) {
  return (
    <fieldset className="m-0 p-0 border-0 py-6 first:pt-0 [&+&]:border-t [&+&]:border-dt-rule">
      <legend className="float-left w-full mb-3 p-0 text-dt-sm font-semibold text-dt-ink">{title}</legend>
      <div className="clear-left">{children}</div>
    </fieldset>
  )
}

const inputCls = cx(
  "w-full min-w-0 h-11 rounded-full border border-dt-rule bg-dt-white text-dt-ink text-base placeholder:text-dt-muted",
  "transition-[border-color,box-shadow] duration-200 ease-dt hover:border-dt-muted",
  "focus:outline-none focus:border-dt-ink focus:shadow-dt-ring"
)

/**
 * The listing filters. Controlled: the values come from ProductPageLayout, so the panel,
 * the active-filter chips and the mobile drawer always agree.
 */
function FilterSidebar({ values, setOrdering, setRating, setMinRating, setMinPrice, setMaxPrice, setBrandName, onReset }) {
  const { ordering = "", rating = "", minRating = "", minPrice = "", maxPrice = "", brandName = "" } = values || {}

  // Drafts for typed fields; they follow the applied values when those change elsewhere (a chip removed, a reset)
  const [draftMin, setDraftMin] = useState(minPrice)
  const [draftMax, setDraftMax] = useState(maxPrice)
  const [draftBrand, setDraftBrand] = useState(brandName)
  useEffect(() => setDraftMin(minPrice), [minPrice])
  useEffect(() => setDraftMax(maxPrice), [maxPrice])
  useEffect(() => setDraftBrand(brandName), [brandName])

  const applyPrice = (e) => {
    e.preventDefault()
    const min = Number(draftMin) || ""
    const max = Number(draftMax) || ""
    if (min !== (Number(minPrice) || "")) setMinPrice(min)
    if (max !== (Number(maxPrice) || "")) setMaxPrice(max)
  }

  const applyBrand = (e) => {
    e.preventDefault()
    const b = draftBrand.trim()
    if (b !== brandName) setBrandName(b)
  }

  const hasAny = ordering || rating || minRating || minPrice || maxPrice || brandName

  return (
    <div className="w-full text-dt-ink">
      <Group title="Sort by price">
        <div className="flex flex-wrap gap-2">
          <Chip active={ordering === "price"} onClick={() => setOrdering(ordering === "price" ? "" : "price")}>Low to high</Chip>
          <Chip active={ordering === "-price"} onClick={() => setOrdering(ordering === "-price" ? "" : "-price")}>High to low</Chip>
        </div>
      </Group>

      <Group title="Sort by rating">
        <div className="flex flex-wrap gap-2">
          <Chip active={rating === "-rating"} onClick={() => setRating(rating === "-rating" ? "" : "-rating")}>Highest first</Chip>
          <Chip active={rating === "rating"} onClick={() => setRating(rating === "rating" ? "" : "rating")}>Lowest first</Chip>
        </div>
      </Group>

      <Group title="Price range">
        <form onSubmit={applyPrice} className="flex flex-col gap-3">
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
            <label className="relative">
              <span className="sr-only">Minimum price in rupees</span>
              <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-dt-muted text-dt-sm">Rs</span>
              <input type="number" inputMode="numeric" min="0" value={draftMin} placeholder="Min" onChange={(e) => setDraftMin(e.target.value)} className={cx(inputCls, "pl-10 pr-3")} />
            </label>
            <span aria-hidden="true" className="text-dt-muted">–</span>
            <label className="relative">
              <span className="sr-only">Maximum price in rupees</span>
              <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-dt-muted text-dt-sm">Rs</span>
              <input type="number" inputMode="numeric" min="0" value={draftMax} placeholder="Max" onChange={(e) => setDraftMax(e.target.value)} className={cx(inputCls, "pl-10 pr-3")} />
            </label>
          </div>
          <button type="submit" className={cx(btnDark, "w-full !min-h-11")}>Apply price</button>
        </form>
      </Group>

      <Group title="Minimum rating">
        <div className="flex flex-wrap gap-2">
          <Chip active={!minRating} onClick={() => minRating && setMinRating("")}>Any</Chip>
          {[4, 3, 2, 1].map((n) => (
            <Chip
              key={n}
              active={Number(minRating) === n}
              onClick={() => setMinRating(Number(minRating) === n ? "" : n)}
              label={`${n} stars and up`}
            >
              <Star size={13} aria-hidden="true" className="fill-dt-orange text-dt-orange" />
              {n}+
            </Chip>
          ))}
        </div>
      </Group>

      <Group title="Brand">
        <form onSubmit={applyBrand} className="flex gap-2">
          <label className="relative flex-1 min-w-0">
            <span className="sr-only">Brand name</span>
            <Search size={16} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-dt-muted" />
            <input type="text" value={draftBrand} placeholder="e.g. Lenovo" onChange={(e) => setDraftBrand(e.target.value)} className={cx(inputCls, "pl-10 pr-4")} />
          </label>
          <button type="submit" className={cx(btnDark, "!min-h-11 !px-5")}>Go</button>
        </form>
      </Group>

      {hasAny && (
        <div className="pt-6 border-t border-dt-rule">
          <button
            type="button"
            onClick={onReset}
            className={cx("w-full min-h-11 rounded-full text-dt-sm font-semibold text-dt-ink underline decoration-dt-rule underline-offset-[0.35em] hover:decoration-current", focus)}
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  )
}

export default memo(FilterSidebar)
