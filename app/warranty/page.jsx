import Link from "next/link";
import InfoPage, { infoMetadata, textLink } from "@/components/info/InfoPage";
import { DOA_DAYS, EMAIL, PHONE, tel } from "@/lib/site";

export const dynamic = "force-static";

const PATH = "/warranty";
const TITLE = "Warranty";
const DESC =
  "Every product from Digitech is genuine and comes with the manufacturer's official warranty in Nepal. What's covered and how to make a claim.";

export const metadata = infoMetadata({ path: PATH, title: TITLE, description: DESC });

const TOC = [
  { id: "official", label: "Official warranty" },
  { id: "length", label: "How long it lasts" },
  { id: "claim", label: "Making a claim" },
  { id: "not-covered", label: "What isn't covered" },
];

export default function WarrantyPage() {
  return (
    <InfoPage
      path={PATH}
      eyebrow="Policy"
      title={TITLE}
      toc={TOC}
      updated
      intro="Everything we sell is genuine and comes with the manufacturer's official warranty, valid at the brand's authorised service centres in Nepal."
    >
      <h2 id="official">Official warranty</h2>
      <p>
        We sell genuine products only. Your warranty is the manufacturer's own, so repairs are done by the brand's authorised service
        centre with original parts. Brands usually count it from the date on your invoice.
      </p>

      <h2 id="length">How long it lasts</h2>
      <p>
        The length and terms are set by each brand and vary by product. You'll find them on the product page and on the warranty card or
        invoice that comes with your order. If you're unsure, call us before you buy.
      </p>

      <h2 id="claim">Making a claim</h2>
      <ol>
        <li>Keep your invoice and warranty card. The service centre asks for them.</li>
        <li>
          Call us on <a href={tel()} className={textLink}>{PHONE}</a> or email{" "}
          <a href={`mailto:${EMAIL}`} className={textLink}>{EMAIL}</a> with your order number and the problem.
        </li>
        <li>We'll tell you where the brand's nearest service centre is, or help you get the item to it.</li>
        <li>The service centre checks the item and repairs or replaces it under the brand's terms.</li>
      </ol>
      <p>
        If the item was faulty when it arrived, you don't need a warranty claim: report it within {DOA_DAYS} days and we'll replace it.
        See <Link href="/returns" className={textLink}>returns &amp; refunds</Link>.
      </p>

      <h2 id="not-covered">What isn't covered</h2>
      <p>Each brand sets its own exclusions, but warranties generally don't cover:</p>
      <ul>
        <li>Physical damage, such as cracks, dents or a broken screen.</li>
        <li>Liquid damage.</li>
        <li>Repairs or opening by anyone other than an authorised service centre.</li>
        <li>Normal wear, such as scratches or a battery's gradual loss of capacity.</li>
        <li>Software problems, viruses or lost data. Back up your files before any repair.</li>
      </ul>
    </InfoPage>
  );
}
