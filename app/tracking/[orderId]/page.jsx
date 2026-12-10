import BlackNavBar from "@/components/blackNavbar";
import Footer from "@/components/Footer.server";
import { fontVars } from "@/components/home/fonts";
import { cx } from "@/components/home/tw";
import OrderTracking from "@/components/tracking/OrderTracking.client";

// Each order page is private to whoever has the link: keep it out of search results
export const metadata = {
  title: "Your Order | Digitech Enterprises",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function OrderTrackingPage({ params }) {
  const { orderId } = await params;
  return (
    <div className="bg-dt-paper">
      <BlackNavBar color="white" />
      <main
        id="main"
        className={cx(fontVars, "min-h-screen bg-dt-paper text-dt-ink font-albert text-dt-md leading-[1.55] antialiased [font-synthesis:none]")}
      >
        <OrderTracking orderId={orderId} />
      </main>
      <Footer />
    </div>
  );
}
