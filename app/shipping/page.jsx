import Link from "next/link";
import InfoPage, { infoMetadata, textLink } from "@/components/info/InfoPage";
import { ALL_ZONES } from "@/lib/delivery";
import { PHONE, tel } from "@/lib/site";

export const dynamic = "force-static";

const PATH = "/shipping";
const TITLE = "Delivery & shipping";
const DESC =
  "Delivery charges across Nepal: Rs 100 in the Kathmandu valley (1–2 business days), Rs 170 to Pokhara, Butwal and Narayanghat, Rs 200 to other cities. Cash on delivery.";

export const metadata = infoMetadata({ path: PATH, title: TITLE, description: DESC });

const TOC = [
  { id: "charges", label: "Charges by area" },
  { id: "timing", label: "How long it takes" },
  { id: "steps", label: "What happens after you order" },
  { id: "paying", label: "Paying on delivery" },
  { id: "changes", label: "Changing or cancelling" },
];

export default function ShippingPage() {
  return (
    <InfoPage path={PATH} eyebrow="Help" title={TITLE} toc={TOC}
      intro="We deliver across Nepal and you pay in cash when it arrives. Here's what it costs and how long it takes.">
      <h2 id="charges">Charges by area</h2>
      <p>One flat charge per order, whatever you buy. You'll see it at checkout once you've entered your city.</p>
      <div className="mt-6 overflow-hidden rounded-2xl ring-1 ring-dt-rule bg-dt-white">
        <table className="w-full text-left text-dt-sm">
          <caption className="sr-only">Delivery charge by area</caption>
          <thead className="bg-dt-paper2 text-dt-ink">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">Area</th>
              <th scope="col" className="px-5 py-3 font-semibold max-[640px]:hidden">Time</th>
              <th scope="col" className="px-5 py-3 font-semibold text-right">Charge</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dt-rule">
            {ALL_ZONES.map((z) => (
              <tr key={z.key} className="align-top">
                <th scope="row" className="px-5 py-4 font-normal">
                  <span className="block font-semibold text-dt-ink">{z.label}</span>
                  <span className="block mt-0.5 text-dt-ink2">{z.areas}</span>
                  <span className="hidden max-[640px]:block mt-1 text-dt-muted">{z.eta || "Courier, date confirmed by phone"}</span>
                </th>
                <td className="px-5 py-4 text-dt-ink2 max-[640px]:hidden">{z.eta || "Courier, date confirmed by phone"}</td>
                <td className="px-5 py-4 text-right font-semibold text-dt-ink tabular-nums whitespace-nowrap">Rs {z.cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="timing">How long it takes</h2>
      <p>
        <strong>Inside the Kathmandu valley</strong>, orders arrive in 1 to 2 business days. Your tracking page shows the expected dates.
      </p>
      <p>
        <strong>Everywhere else</strong>, we send your order by courier. Times depend on the city, so we'll tell you when to expect it when
        we call to confirm your order.
      </p>

      <h2 id="steps">What happens after you order</h2>
      <ol>
        <li><strong>Order placed.</strong> You get an order number straight away. Keep it handy.</li>
        <li><strong>Confirmed.</strong> We call the number you gave to confirm the order and your address.</li>
        <li><strong>Dispatched.</strong> Your order is packed, sealed and handed over for delivery.</li>
        <li><strong>Out for delivery.</strong> The rider calls before arriving, so keep your phone close.</li>
        <li><strong>Delivered.</strong> Check the item, then pay.</li>
      </ol>
      <p>
        You can follow every step on the <Link href="/tracking" className={textLink}>order tracking page</Link> with your order number and phone.
      </p>

      <h2 id="paying">Paying on delivery</h2>
      <p>
        We take cash on delivery: you pay the rider the order total, delivery included, when the order arrives. Please have the exact
        amount ready if you can.
      </p>

      <h2 id="changes">Changing or cancelling</h2>
      <p>
        Until we've confirmed your order, you can cancel it yourself from its tracking page. After that, or to change the address, call
        us on <a href={tel()} className={textLink}>{PHONE}</a> as soon as you can.
      </p>
      <p>
        If something arrives faulty, see <Link href="/returns" className={textLink}>returns &amp; refunds</Link>.
      </p>
    </InfoPage>
  );
}
