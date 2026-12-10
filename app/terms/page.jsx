import Link from "next/link";
import InfoPage, { infoMetadata, textLink } from "@/components/info/InfoPage";
import { ADDRESS_LINE, EMAIL, PHONE, SITE_NAME, tel } from "@/lib/site";

export const dynamic = "force-static";

const PATH = "/terms";
const TITLE = "Terms of service";
const DESC = "The terms for buying from Digitech Enterprises: orders, prices, cash on delivery, delivery, returns, warranty and using our website.";

export const metadata = infoMetadata({ path: PATH, title: TITLE, description: DESC });

const TOC = [
  { id: "about", label: "About these terms" },
  { id: "orders", label: "Orders" },
  { id: "prices", label: "Prices and products" },
  { id: "payment", label: "Payment" },
  { id: "delivery", label: "Delivery" },
  { id: "returns", label: "Returns and warranty" },
  { id: "accounts", label: "Your account" },
  { id: "use", label: "Using the site" },
  { id: "liability", label: "Our responsibility" },
  { id: "law", label: "Law and disputes" },
];

export default function TermsPage() {
  return (
    <InfoPage
      path={PATH}
      eyebrow="Policy"
      title={TITLE}
      toc={TOC}
      updated
      intro="The rules for buying from us and using this website, in plain language."
    >
      <h2 id="about">About these terms</h2>
      <p>
        This website is run by {SITE_NAME} ("Digitech", "we"), {ADDRESS_LINE}. By placing an order or using the site, you agree to these
        terms, our <Link href="/privacy" className={textLink}>privacy policy</Link>, and the policies they link to.
      </p>

      <h2 id="orders">Orders</h2>
      <ul>
        <li>
          When you place an order, you get an order number. That's a request to buy; the sale is agreed when we confirm the order, usually by
          phone.
        </li>
        <li>
          We may decline or cancel an order, for example if an item is out of stock, a price was shown wrongly, we can't reach you to confirm,
          or the order looks fraudulent. If so, we'll tell you, and you won't pay anything.
        </li>
        <li>
          You can cancel your order yourself from its tracking page until we confirm it, or by calling us before it's dispatched.
        </li>
      </ul>

      <h2 id="prices">Prices and products</h2>
      <ul>
        <li>Prices are in Nepali rupees (Rs). The delivery charge is shown separately at checkout.</li>
        <li>Prices and offers can change without notice. You pay the price shown when you placed your order.</li>
        <li>
          We describe products as accurately as we can. Colours in photos may look slightly different on your screen, and some specifications
          come from the manufacturer.
        </li>
        <li>Coupons can be used within their stated limits, one per order, and can't be exchanged for cash.</li>
      </ul>

      <h2 id="payment">Payment</h2>
      <p>
        Orders are paid in cash on delivery. Please pay the full order total, delivery included, to the rider when your order arrives.
      </p>

      <h2 id="delivery">Delivery</h2>
      <p>
        Delivery charges and times are on our <Link href="/shipping" className={textLink}>delivery page</Link>. Delivery times are estimates;
        we'll let you know if there's a delay. Please check your order when it arrives.
      </p>

      <h2 id="returns">Returns and warranty</h2>
      <p>
        Items that arrive faulty are covered by our <Link href="/returns" className={textLink}>returns &amp; refunds policy</Link>. Faults after
        that are covered by the manufacturer's <Link href="/warranty" className={textLink}>warranty</Link>. Nothing in these terms takes away
        any rights you have as a consumer under Nepali law.
      </p>

      <h2 id="accounts">Your account</h2>
      <p>
        Keep your password private, and tell us if you think someone else has used your account. You're responsible for orders placed
        through it. We may suspend accounts that break these terms.
      </p>

      <h2 id="use">Using the site</h2>
      <ul>
        <li>Don't misuse the site: no attempts to break in, overload it, scrape it at scale, or place fake orders.</li>
        <li>
          The site's text, photos and design belong to us or to the brands we sell. Brand names and logos belong to their owners.
        </li>
        <li>Links to other websites are for convenience; we aren't responsible for their content.</li>
      </ul>

      <h2 id="liability">Our responsibility</h2>
      <p>
        We're responsible for delivering what you ordered and for the commitments in our policies. We aren't responsible for losses we
        couldn't reasonably foresee, for delays caused by events outside our control, or for data stored on a device. Please back up your
        files before handing in a device for repair.
      </p>

      <h2 id="law">Law and disputes</h2>
      <p>
        These terms are governed by the laws of Nepal. If something goes wrong, please contact us first on{" "}
        <a href={tel()} className={textLink}>{PHONE}</a> or <a href={`mailto:${EMAIL}`} className={textLink}>{EMAIL}</a> and we'll try to put
        it right. Any dispute we can't resolve together will be handled by the courts of Kathmandu.
      </p>
      <p>We may update these terms. The version on this page when you place an order applies to that order.</p>
    </InfoPage>
  );
}
