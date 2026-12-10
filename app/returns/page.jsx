import Link from "next/link";
import InfoPage, { infoMetadata, textLink } from "@/components/info/InfoPage";
import { DOA_DAYS, EMAIL, PHONE, tel } from "@/lib/site";

export const dynamic = "force-static";

const PATH = "/returns";
const TITLE = "Returns & refunds";
const DESC = `Got a faulty item? Report it within ${DOA_DAYS} days of delivery and Digitech will replace it or refund you. How returns, replacements and refunds work.`;

export const metadata = infoMetadata({ path: PATH, title: TITLE, description: DESC });

const TOC = [
  { id: "faulty", label: "Faulty on arrival" },
  { id: "how", label: "How to report it" },
  { id: "conditions", label: "What we need" },
  { id: "refunds", label: "Refunds" },
  { id: "change-of-mind", label: "Change of mind" },
  { id: "later", label: "Faults after the first days" },
];

export default function ReturnsPage() {
  return (
    <InfoPage
      path={PATH}
      eyebrow="Policy"
      title={TITLE}
      toc={TOC}
      updated
      intro={`If something arrives faulty, tell us within ${DOA_DAYS} days of delivery and we'll replace it or give your money back.`}
    >
      <h2 id="faulty">Faulty on arrival</h2>
      <p>
        An item is <strong>faulty on arrival</strong> (sometimes called dead on arrival, or DOA) when it doesn't work properly out of the
        box: it won't power on, has a hardware defect, or arrives damaged or with parts missing.
      </p>
      <p>
        If that happens, report it within <strong>{DOA_DAYS} days of delivery</strong>. Once we've checked the fault, we'll replace the
        item with the same model. If we can't, we'll refund you in full.
      </p>

      <h2 id="how">How to report it</h2>
      <ol>
        <li>
          Call us on <a href={tel()} className={textLink}>{PHONE}</a> or email{" "}
          <a href={`mailto:${EMAIL}`} className={textLink}>{EMAIL}</a> with your order number and what's wrong. Photos or a short video help.
        </li>
        <li>We'll tell you how to get the item back to us, or bring it to our store.</li>
        <li>We check the fault. For some products the brand's authorised service centre confirms it.</li>
        <li>Once it's confirmed, we send the replacement or arrange your refund.</li>
      </ol>

      <h2 id="conditions">What we need</h2>
      <ul>
        <li>The item, in its original box, with every accessory, manual and free gift it came with.</li>
        <li>Your invoice or order number.</li>
        <li>No physical damage, liquid damage or signs of repair after delivery.</li>
      </ul>
      <p>Unbox carefully and keep all packaging until you're sure everything works.</p>

      <h2 id="refunds">Refunds</h2>
      <p>
        You'll get back what you paid for the faulty item. We'll agree with you how to send the money, usually by bank transfer or in cash
        at our store, once the fault is confirmed.
      </p>

      <h2 id="change-of-mind">Change of mind</h2>
      <p>
        We can't take back items that work as they should, including opened or used items you no longer want. If you change your mind
        before your order is confirmed, you can cancel it yourself from its <Link href="/tracking" className={textLink}>tracking page</Link>.
        After that, call us before it's dispatched.
      </p>

      <h2 id="later">Faults after the first days</h2>
      <p>
        After the first {DOA_DAYS} days, faults are covered by the manufacturer's warranty. See{" "}
        <Link href="/warranty" className={textLink}>warranty</Link> for how to make a claim; we'll help you with it.
      </p>
    </InfoPage>
  );
}
