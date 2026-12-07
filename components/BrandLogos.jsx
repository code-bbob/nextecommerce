import Image from "next/image"
import Link from "next/link"
import { cx, wrap, sectionL, h2, lede } from "@/components/home/tw"

const brands = [
  { name: "Apple", logo: "/images/apple.png", alt: "Apple logo" },
  { name: "Dell", logo: "/images/dell.png", alt: "Dell logo" },
  { name: "Hp", logo: "/images/hp.png", alt: "HP logo" },
  { name: "Asus", logo: "/images/asus.png", alt: "Asus logo", wordmark: true },
  { name: "Acer", logo: "/images/acer.png", alt: "Acer logo", wordmark: true },
  { name: "Msi", logo: "/images/msi.png", alt: "MSI logo" },
  { name: "Lenovo", logo: "/images/lenovo.png", alt: "Lenovo logo", wordmark: true },
  // Add more brands if needed
];

const displayName = (name) => (name.length <= 3 ? name.toUpperCase() : name);

export default function BrandLogos() {
  return (
    <section className={sectionL} aria-labelledby="dt-brands-title">
      <div className={wrap}>
        <div className="grid grid-cols-12 gap-x-8 items-end max-[640px]:gap-x-4 max-[960px]:!flex max-[960px]:flex-col max-[960px]:items-start max-[960px]:gap-4">
          <h2 id="dt-brands-title" className={cx(h2, "col-span-6")}>Authorized distributor</h2>
          <p className={cx(lede, "col-start-8 col-span-5 !m-0")}>Shop each brand&rsquo;s range at Digitech.</p>
        </div>
        <ul
          className={cx(
            "m-0 p-0 list-none grid grid-cols-7 mt-10 border-y border-dt-rule",
            "max-[960px]:!flex max-[960px]:overflow-x-auto max-[960px]:snap-x max-[960px]:snap-mandatory max-[960px]:[scrollbar-width:none]",
            "max-[960px]:-mx-6 max-[960px]:px-6 max-[640px]:-mx-4 max-[640px]:px-4"
          )}
        >
          {brands.map((brand) => (
            <li key={brand.name} className="[&+li]:border-l [&+li]:border-dt-rule max-[960px]:flex-[0_0_36%] max-[960px]:snap-start">
              <Link
                href={`/search?q=${brand.name.toLowerCase()}`}
                className={cx(
                  "group flex flex-col items-center justify-center gap-4 h-full min-h-[180px] px-4 py-6 text-dt-ink2 text-dt-sm max-[960px]:min-h-[140px]",
                  "transition-colors duration-200 ease-dt hover:bg-dt-paper2 hover:text-dt-ink motion-reduce:transition-none",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:-outline-offset-2"
                )}
              >
                {/* wordmark files are square canvases with the mark in a thin band; cover crops the empty canvas */}
                <span className="relative overflow-hidden w-[min(100%,120px)] h-12">
                  <Image
                    src={brand.logo || "/placeholder.svg"}
                    alt=""
                    fill
                    sizes="160px"
                    className={cx(
                      brand.wordmark ? "object-cover" : "object-contain",
                      "grayscale opacity-[0.82] transition-[filter,opacity] duration-200 ease-dt group-hover:grayscale-0 group-hover:opacity-100 motion-reduce:transition-none"
                    )}
                  />
                </span>
                <span>{displayName(brand.name)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
