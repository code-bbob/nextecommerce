import Link from "next/link";
import InfoPage, { infoMetadata, textLink } from "@/components/info/InfoPage";
import { ADDRESS_LINE } from "@/lib/site";

export const dynamic = "force-static";

const PATH = "/about";
const TITLE = "About Digitech";
const DESC =
  "Digitech Enterprises is a Kathmandu tech store selling genuine laptops, smartphones, monitors and accessories with official warranty, delivered across Nepal with cash on delivery.";

export const metadata = infoMetadata({ path: PATH, title: "About us", description: DESC });

const CATEGORIES = [
  { href: "/laptop", label: "Laptops" },
  { href: "/smartphone", label: "Smartphones" },
  { href: "/monitor", label: "Monitors" },
  { href: "/headphone", label: "Headphones" },
  { href: "/smartwatch", label: "Smartwatches" },
  { href: "/keyboard", label: "Keyboards" },
  { href: "/printer", label: "Printers" },
  { href: "/accessories", label: "Accessories" },
  { href: "/custom-pc-in-nepal", label: "Custom PCs" },
];

export default function AboutPage() {
  return (
    <InfoPage
      path={PATH}
      eyebrow="Company"
      title={TITLE}
      pageType="AboutPage"
      intro="Digitech Enterprises is a tech store in Kathmandu. We sell genuine laptops, phones and accessories, and deliver them across Nepal."
    >
      <h2>What we sell</h2>
      <p>
        Laptops for work, study and gaming, smartphones, monitors and the accessories that go with them, from the brands people in Nepal
        trust. We also build custom PCs to order.
      </p>
      <ul className="!list-none !pl-0 flex flex-wrap gap-2 !mt-5">
        {CATEGORIES.map((c) => (
          <li key={c.href} className="!mt-0">
            <Link
              href={c.href}
              className="inline-flex items-center h-9 px-4 rounded-full bg-dt-white ring-1 ring-dt-rule text-dt-sm text-dt-ink hover:ring-dt-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2"
            >
              {c.label}
            </Link>
          </li>
        ))}
      </ul>

      <h2>How we work</h2>
      <ul>
        <li>
          <strong>Genuine products, official warranty.</strong> Everything we sell is covered by the manufacturer's own warranty, valid at
          authorised service centres in Nepal. <Link href="/warranty" className={textLink}>About warranty</Link>
        </li>
        <li>
          <strong>Pay when it arrives.</strong> Every order is cash on delivery, and we call to confirm it before it leaves.
        </li>
        <li>
          <strong>Delivery across Nepal.</strong> 1 to 2 business days in the Kathmandu valley, and by courier to other cities.{" "}
          <Link href="/shipping" className={textLink}>Delivery details</Link>
        </li>
        <li>
          <strong>Faulty on arrival? We replace it.</strong> <Link href="/returns" className={textLink}>Returns &amp; refunds</Link>
        </li>
      </ul>

      <h2>Visit us</h2>
      <p>
        Our store is at {ADDRESS_LINE}. Come and see products before you buy, or ask us anything.{" "}
        <Link href="/contact" className={textLink}>Contact and directions</Link>
      </p>

      <h2>Read before you buy</h2>
      <p>
        Our <Link href="/blog" className={textLink}>tech blog</Link> has buying guides, reviews and news to help you choose.
      </p>
    </InfoPage>
  );
}
