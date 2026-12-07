import { cx, wrap, sectionL, h2 } from "@/components/home/tw";

// Quotes, names, roles and figures are carried over from the previous homepage as found.
// Verify each one with the owner before launch.
const testimonials = [
  {
    name: "Rubina S.",
    role: "Software Engineer",
    content: "I couldn't believe the prices, the quality is incredible. I've never shopped anywhere else!",
  },
  {
    name: "Nabin K.",
    role: "Designer",
    content: "The best deals I've ever seen. Fast, reliable, and unbeatable value. Highly recommended!",
  },
  {
    name: "Bikash T.",
    role: "Entrepreneur",
    content: "A game changer in digital shopping. I always find exactly what I need at the best price.",
  },
];

const stats = [
  { number: "10K+", label: "Happy Customers" },
  { number: "99%", label: "Satisfaction Rate" },
  { number: "24/7", label: "Support Available" },
  { number: "2 Year", label: "Warranty" },
];

export default function Testimonials() {
  return (
    <section className={sectionL} aria-labelledby="dt-trust-title">
      <div className={cx(wrap, "grid grid-cols-12 gap-x-8 gap-y-24 max-[640px]:gap-x-4 max-[960px]:!flex max-[960px]:flex-col max-[960px]:gap-16")}>
        <div className="col-span-6">
          <h2 id="dt-trust-title" className={cx(h2, "!max-w-[14ch]")}>Genuine warranty, express delivery, easy returns</h2>
        </div>

        <dl className="col-start-8 col-span-5 self-end m-0 grid grid-cols-2 border-t border-dt-rule max-[960px]:w-full">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1 py-6 pr-6 border-b border-dt-rule even:pl-6 even:border-l">
              <dt className="order-2 text-dt-muted text-dt-sm">{stat.label}</dt>
              <dd className="m-0 font-albert font-light text-dt-figure leading-[1.05] tracking-[-0.03em] tabular-nums whitespace-nowrap">{stat.number}</dd>
            </div>
          ))}
        </dl>

        <div className="col-span-full grid grid-cols-3 gap-8 max-[960px]:grid-cols-1 max-[960px]:gap-10">
          {testimonials.map((t) => (
            <figure key={t.name} className="m-0 flex flex-col justify-between gap-6 pt-6 border-t border-dt-ink">
              <blockquote className="m-0 font-albert font-light text-dt-xl leading-[1.35] tracking-[-0.01em] -indent-[0.42em]">
                &ldquo;{t.content}&rdquo;
              </blockquote>
              <figcaption className="text-dt-muted text-dt-sm">
                <b className="block text-dt-ink font-semibold">{t.name}</b>
                {t.role}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
