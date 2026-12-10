import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import InfoPage, { infoMetadata, textLink } from "@/components/info/InfoPage";
import { cx } from "@/components/home/tw";
import { ADDRESS, EMAIL, LANDMARK_INLINE, PHONE, tel } from "@/lib/site";

export const dynamic = "force-static";

const PATH = "/contact";
const TITLE = "Contact us";
const DESC = `Call Digitech on ${PHONE}, email ${EMAIL}, or visit our store at ${ADDRESS.street}, ${ADDRESS.city}, ${LANDMARK_INLINE}.`;

export const metadata = infoMetadata({ path: PATH, title: TITLE, description: DESC });

const card = "flex flex-col p-6 rounded-2xl bg-dt-white ring-1 ring-dt-rule";
const cardLink = cx(
  "mt-auto pt-5 inline-flex items-center gap-1.5 font-semibold text-dt-ink hover:text-dt-orange2 rounded-sm",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-[3px]"
);

export default function ContactPage() {
  return (
    <InfoPage
      path={PATH}
      eyebrow="Help"
      title={TITLE}
      pageType="ContactPage"
      intro="Questions about a product, an order or a repair? Call, write or come and see us."
    >
      <div className="grid grid-cols-2 gap-4 max-[640px]:grid-cols-1">
        <div className={card}>
          <Phone size={20} aria-hidden="true" className="text-dt-orange2" />
          <h2 className="!mt-4 !mb-1 !text-dt-md">Call us</h2>
          <p className="text-dt-sm">The quickest way to reach us about an order.</p>
          <a href={tel()} className={cardLink}>
            <span className="tabular-nums">{PHONE}</span>
          </a>
        </div>

        <div className={card}>
          <Mail size={20} aria-hidden="true" className="text-dt-orange2" />
          <h2 className="!mt-4 !mb-1 !text-dt-md">Email us</h2>
          <p className="text-dt-sm">Include your order number if it's about an order.</p>
          <a href={`mailto:${EMAIL}`} className={cx(cardLink, "break-all")}>
            {EMAIL}
          </a>
        </div>

        <div className={cx(card, "col-span-2 max-[640px]:col-span-1")}>
          <MapPin size={20} aria-hidden="true" className="text-dt-orange2" />
          <h2 className="!mt-4 !mb-1 !text-dt-md">Visit the store</h2>
          <address className="not-italic text-dt-ink">
            {ADDRESS.street}, {ADDRESS.city}
            <br />
            <span className="text-dt-ink2">{ADDRESS.landmark}</span>
          </address>
          <a href={ADDRESS.mapUrl} target="_blank" rel="noopener noreferrer" className={cardLink}>
            Get directions
            <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only"> (opens Google Maps in a new tab)</span>
          </a>
        </div>
      </div>

      <h2>Before you get in touch</h2>
      <ul>
        <li>
          Where's my order? <Link href="/tracking" className={textLink}>Track it</Link> with your order number and phone.
        </li>
        <li>
          Something arrived faulty? See <Link href="/returns" className={textLink}>returns &amp; refunds</Link>.
        </li>
        <li>
          Delivery charges and times are on the <Link href="/shipping" className={textLink}>delivery page</Link>.
        </li>
        <li>
          More answers in the <Link href="/faq" className={textLink}>FAQ</Link>.
        </li>
      </ul>
    </InfoPage>
  );
}
