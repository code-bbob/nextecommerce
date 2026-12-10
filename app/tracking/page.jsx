import BlackNavBar from "@/components/blackNavbar";
import Footer from "@/components/Footer.server";
import { fontVars } from "@/components/home/fonts";
import { cx } from "@/components/home/tw";
import { TrackOrderForm, OrderShortcuts } from "@/components/tracking/TrackOrder.client";

export const metadata = {
  title: "Track Your Order | Digitech Enterprises",
  description: "Check where your Digitech order is: enter your order number and phone to see live status, delivery estimate and every update.",
  alternates: { canonical: "/tracking" },
};

const HOW = [
  { title: "Order placed", body: "You'll see your order number straight away. Keep it handy." },
  { title: "Confirmed", body: "We call to confirm your order and address, usually within a few hours." },
  { title: "Dispatched", body: "It's packed, sealed and handed to our delivery team." },
  { title: "Out for delivery", body: "Our rider calls before arriving. Keep your phone close." },
  { title: "Delivered", body: "Check the item, then pay in cash. Keep your invoice for the warranty." },
];

export default function TrackingPage() {
  return (
    <div className="bg-dt-paper">
      <BlackNavBar color="white" />
      <main
        id="main"
        className={cx(fontVars, "min-h-screen bg-dt-paper text-dt-ink font-albert text-dt-md leading-[1.55] antialiased [font-synthesis:none]")}
      >
        <div className="w-full max-w-[1200px] mx-auto px-8 pt-16 pb-24 grid grid-cols-[minmax(0,1fr)_460px] gap-16 items-start max-[1024px]:grid-cols-1 max-[1024px]:gap-10 max-[640px]:px-4 max-[640px]:pt-10 max-[640px]:pb-16">
          <div className="min-w-0">
            <p className="m-0 text-dt-sm font-semibold text-dt-ink2">Order tracking</p>
            <h1 className="m-0 mt-3 !font-heading font-normal text-dt-section leading-[1.05] tracking-[-0.022em] max-w-[14ch] text-balance">
              Where's my order?
            </h1>
            <p className="m-0 mt-4 max-w-[42ch] text-dt-md text-dt-ink2 text-pretty">
              Enter the order number from your confirmation and the phone you ordered with. You'll see every step, as it happens.
            </p>

            <section aria-labelledby="how-h" className="mt-14 max-[1024px]:hidden">
              <h2 id="how-h" className="m-0 !font-albert text-dt-lg font-semibold tracking-[-0.01em]">How delivery works</h2>
              <HowList />
            </section>
          </div>

          <div className="flex flex-col gap-4 min-w-0">
            <TrackOrderForm />
            <OrderShortcuts />
          </div>

          <section aria-labelledby="how-h-sm" className="hidden max-[1024px]:block">
            <h2 id="how-h-sm" className="m-0 !font-albert text-dt-lg font-semibold tracking-[-0.01em]">How delivery works</h2>
            <HowList />
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function HowList() {
  return (
    <ol className="m-0 mt-6 p-0 list-none flex flex-col">
      {HOW.map((s, i) => (
        <li key={s.title} className="relative flex gap-5 pb-7 last:pb-0">
          {i < HOW.length - 1 && <span aria-hidden="true" className="absolute left-4 top-9 bottom-1 w-px bg-dt-rule" />}
          <span className="flex-none grid place-items-center w-8 h-8 rounded-full bg-dt-white ring-1 ring-dt-rule text-xs font-bold tabular-nums">
            {i + 1}
          </span>
          <div className="min-w-0 pt-1">
            <p className="m-0 text-dt-md font-semibold leading-tight">{s.title}</p>
            <p className="m-0 mt-1 text-dt-sm text-dt-ink2 max-w-[44ch]">{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
