import Image from "next/image";
import Link from "next/link";
import { cx, wrap, section, h2, lede, head, textLink } from "@/components/home/tw";

// Where the product box sits (it overhangs the tile, so the photo bleeds off the edge) and how the photo aligns in it.
// const IMG_POS = {
//   right: ["top-[-4%] right-[-6%] bottom-[-14%] w-[64%]", "object-[right_bottom]"],
//   left: ["top-0 left-[-8%] bottom-[-16%] w-[66%]", "object-[left_bottom]"],
//   top: ["top-[-14%] left-[4%] right-[4%] h-[78%]", "object-[center_top]"],
//   "top-left": ["top-[-12%] left-[-14%] w-[92%] h-[78%]", "object-[left_top]"],
//   "top-right": ["top-[-10%] right-[-14%] w-[92%] h-[76%]", "object-[right_top]"],
//   "bottom-right": ["right-[-16%] bottom-[-14%] w-[96%] h-[76%]", "object-[right_bottom]"],
// "center-right": ["top-1/2 -translate-y-1/2 right-[-6%] h-[88%] w-[64%]", "object-right"],
// center: ["top-1/3 -translate-y-1/2 right-[-6%] h-[88%] w-[64%]", "object-right"],
// };
//
const IMG_POS = {
  right: ["top-[-4%] right-[-6%] bottom-[-14%] w-[64%]", "object-[right_bottom]"],
  left: ["top-0 left-[-8%] bottom-[-16%] w-[66%]", "object-[left_bottom]"],
  top: ["top-[-14%] left-[4%] right-[4%] h-[78%]", "object-[center_top]"],
  "top-left": ["top-[-12%] left-[-14%] w-[92%] h-[78%]", "object-[left_top]"],
  "top-right": ["top-[-10%] right-[-14%] w-[92%] h-[76%]", "object-[right_top]"],
  "bottom-right": ["right-[-16%] bottom-[-4%] w-[96%] h-[76%]", "object-[right_bottom]"],
  "center-right": ["top-[6%] bottom-[6%] right-[-6%] w-[64%]", "object-right"],
  center: ["top-[-5%] bottom-[22%] right-[-6%] w-[64%]", "object-right"],
};
const TEXT_POS = { bl: "left-0 bottom-0", tl: "left-0 top-0", tr: "right-0 top-0" };

// A bento of category tiles: each product sits as a cut-out anchored to one corner of its tile
// and bleeds off the edge, with the name and a "View more" link in the opposite corner.
// span: columns of 12 on desktop. img: where the product sits. text: where the words sit.
// Photographs shot on white blend into the light tiles; the three shot on black get graphite tiles.
const categories = [
  { name: "Laptops", href: "/laptop", image: "/images/laptops.jpg", span: 6, img: "center-right", text: "bl" },
  { name: "Smartphones", href: "/smartphone", image: "/images/smartphone.png", span: 3, img: "bottom-right", text: "tl", dark: true },
  { name: "Headphones", href: "/headphone", image: "/images/output.png", span: 3, img: "center", text: "bl" },
  { name: "Smartwatches", href: "/smartwatch", image: "/images/smartwatch.jpg", span: 3, img: "bottom-right", text: "bl" },
  { name: "Keyboards", href: "/keyboard", image: "/images/kb.webp", span: 3, img: "left", text: "tr" , dark: true},
  { name: "Printers", href: "/printer", image: "/images/printer.webp", span: 3, img: "center", text: "bl" },
  { name: "Gadgets", href: "/gadgets", image: "/images/gadget.jpg", span: 3, img: "bottom-right", text: "tl" },
  { name: "Monitors", href: "/monitor", image: "/images/monitor.avif", span: 3, img: "center-right", text: "bl", dark: true },
  { name: "Accessories", href: "/accessories", image: "/images/acc.jpg", span: 6, img: "right", text: "tl" },
  { name: "Custom PC", href: "/custom-pc", image: "/images/pc.png", span: 3, img: "top-right", text: "bl" },
];

export default function ShopByCategory() {
  return (
    <section className={section} aria-labelledby="dt-cats-title">
      <div className={wrap}>
        <div className={head}>
          <div>
            <h2 id="dt-cats-title" className={h2}>Browse Collections</h2>
            <p className={lede}>Find the best tech from our curated collections.</p>
          </div>
          <Link href="/store" className={textLink}>Browse the full store</Link>
        </div>

        <ul className="m-0 p-0 list-none grid grid-cols-12 auto-rows-[300px] gap-4 max-[960px]:grid-cols-2 max-[960px]:grid-flow-row-dense max-[960px]:auto-rows-[200px] max-[960px]:gap-3">
          {categories.map((c, i) => {
            const [box, align] = IMG_POS[c.img];
            return (
              <li key={c.name} className={cx("min-w-0", c.span === 6 ? "col-span-6 max-[960px]:col-span-2" : "col-span-3 max-[960px]:col-span-1")}>
                <Link
                  href={c.href}
                  className={cx(
                    "group relative block h-full overflow-hidden isolate rounded-[20px] transition-colors duration-200 ease-dt motion-reduce:transition-none",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-4",
                    c.dark ? "bg-dt-tile text-dt-nightink hover:bg-dt-tile2" : "bg-dt-paper2 text-dt-ink hover:bg-dt-paper3"
                  )}
                >
                  <span
                    className={cx(
                      "absolute block",
                      box,
                      // the dark photographs fade out at the bottom, where their own grounds turn grey
                      c.dark && "[mask-image:linear-gradient(to_bottom,black_58%,transparent_88%)] [-webkit-mask-image:linear-gradient(to_bottom,black_58%,transparent_88%)]"
                    )}
                  >
                    <Image
                      src={c.image}
                      alt=""
                      fill
                      loading={i < 3 ? "eager" : "lazy"}
                      sizes={c.span === 6 ? "(min-width: 960px) 520px, 90vw" : "(min-width: 960px) 300px, 50vw"}
                      className={cx(
                        "object-contain transition-transform [transition-duration:420ms] ease-dt group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
                        align,
                        // light grounds (245 to 255) lift to white and multiply away; dark grounds lighten away into the graphite tile
                        c.dark ? "mix-blend-lighten" : "mix-blend-multiply brightness-[1.045]"
                      )}
                    />
                  </span>
                  <span className={cx("absolute z-[1] flex flex-col items-start gap-2 max-w-[60%] p-6 max-[960px]:max-w-full max-[960px]:p-4 max-[960px]:gap-1", TEXT_POS[c.text])}>
                    <span className="text-dt-xl font-semibold leading-[1.15] tracking-[-0.015em] max-[960px]:text-dt-lg">{c.name}</span>
                    <span
                      className={cx(
                        "pb-0.5 border-b border-current text-dt-sm font-medium transition-colors duration-200 ease-dt group-hover:text-inherit",
                        c.dark ? "text-dt-nightmuted" : "text-dt-ink2"
                      )}
                    >
                      View more
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
