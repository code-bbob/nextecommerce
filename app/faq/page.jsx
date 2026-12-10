import Link from "next/link";
import { Plus } from "lucide-react";
import InfoPage, { infoMetadata, textLink } from "@/components/info/InfoPage";
import { ADDRESS_LINE, DOA_DAYS, EMAIL, PHONE, abs } from "@/lib/site";

export const dynamic = "force-static";

const PATH = "/faq";
const TITLE = "Frequently asked questions";
const DESC =
  "Answers about ordering from Digitech: cash on delivery, delivery charges and times across Nepal, order tracking, cancelling, faulty items and official warranty.";

export const metadata = infoMetadata({ path: PATH, title: "FAQ", description: DESC });

// Each answer is plain text, so the page and the structured data say exactly the same thing. `link` adds a "read more".
const GROUPS = [
  {
    id: "ordering",
    title: "Ordering and paying",
    items: [
      {
        q: "Do I need an account to order?",
        a: "No. You can check out as a guest with your name, phone and address. An account keeps your orders in one place and makes the next checkout quicker.",
      },
      {
        q: "How do I pay?",
        a: "Cash on delivery. You pay the rider the order total, delivery included, when your order arrives.",
      },
      {
        q: "Are your products genuine?",
        a: "Yes. Everything we sell is genuine and comes with the manufacturer's official warranty, valid at the brand's authorised service centres in Nepal.",
        link: { href: "/warranty", label: "About warranty" },
      },
      {
        q: "Will you confirm my order before sending it?",
        a: "Yes. We call the phone number you gave to confirm the order and your address before we dispatch it.",
      },
    ],
  },
  {
    id: "delivery",
    title: "Delivery",
    items: [
      {
        q: "How much is delivery?",
        a: "Rs 100 inside the Kathmandu valley, Rs 170 to Pokhara, Butwal and Narayanghat, and Rs 200 to other cities. It's one charge per order.",
        link: { href: "/shipping", label: "Delivery details" },
      },
      {
        q: "How long does delivery take?",
        a: "1 to 2 business days inside the Kathmandu valley. Other cities are served by courier; we tell you when to expect it when we call to confirm your order.",
      },
      {
        q: "Do you deliver outside Kathmandu?",
        a: "Yes, across Nepal, including Pokhara, Butwal, Narayanghat, Nepalgunj, Syangja, Itahari and Dharan.",
      },
      {
        q: "How do I track my order?",
        a: "Open the order tracking page and enter your order number and the phone you ordered with. You'll see every step as it happens.",
        link: { href: "/tracking", label: "Track an order" },
      },
    ],
  },
  {
    id: "changes",
    title: "Cancelling, returns and faults",
    items: [
      {
        q: "Can I cancel my order?",
        a: `Yes. Until we've confirmed it, you can cancel it yourself from its tracking page. After that, call us on ${PHONE} before it's dispatched.`,
      },
      {
        q: "What if my item arrives faulty?",
        a: `Report it within ${DOA_DAYS} days of delivery with your order number. Once we've checked the fault, we replace the item, or refund you if we can't.`,
        link: { href: "/returns", label: "Returns & refunds" },
      },
      {
        q: "Can I return something I no longer want?",
        a: "We can't take back items that work as they should, including opened or used items. You can cancel an order before it's dispatched.",
      },
      {
        q: "My item stopped working after a few weeks. What do I do?",
        a: "That's covered by the manufacturer's warranty. Keep your invoice and warranty card, and call us: we'll point you to the brand's service centre and help with the claim.",
        link: { href: "/warranty", label: "Making a warranty claim" },
      },
    ],
  },
  {
    id: "store",
    title: "Our store",
    items: [
      {
        q: "Do you have a physical store?",
        a: `Yes, at ${ADDRESS_LINE}. You're welcome to come and see products before you buy.`,
        link: { href: "/contact", label: "Directions and contact" },
      },
      {
        q: "Can you build a custom PC?",
        a: "Yes. Pick your parts with our custom PC builder and we assemble it for you.",
        link: { href: "/custom-pc-in-nepal", label: "Custom PC builder" },
      },
      {
        q: "How can I contact you?",
        a: `Call ${PHONE}, email ${EMAIL}, or visit us at ${ADDRESS_LINE}.`,
      },
    ],
  },
];

const faqLd = {
  "@type": "FAQPage",
  "@id": `${abs(PATH)}#faq`,
  mainEntity: GROUPS.flatMap((g) =>
    g.items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    }))
  ),
};

export default function FaqPage() {
  return (
    <InfoPage
      path={PATH}
      eyebrow="Help"
      title={TITLE}
      toc={GROUPS.map((g) => ({ id: g.id, label: g.title }))}
      ld={[faqLd]}
      intro="Quick answers about ordering, paying, delivery and returns. Can't find yours? Call or write to us."
    >
      {GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={g.id} className="mt-14 first:mt-0">
          <h2 id={g.id}>{g.title}</h2>
          <div className="rounded-2xl bg-dt-white ring-1 ring-dt-rule divide-y divide-dt-rule">
            {g.items.map((it) => (
              <details key={it.q} className="group">
                <summary
                  className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-dt-ink font-semibold hover:bg-dt-paper rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:-outline-offset-2"
                >
                  {it.q}
                  <Plus
                    size={18}
                    aria-hidden="true"
                    className="flex-none text-dt-muted transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                  />
                </summary>
                <div className="px-5 pb-5 -mt-1">
                  <p>{it.a}</p>
                  {it.link && (
                    <p className="!mt-2">
                      <Link href={it.link.href} className={textLink}>
                        {it.link.label}
                      </Link>
                    </p>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </InfoPage>
  );
}
