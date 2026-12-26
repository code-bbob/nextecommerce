import BlackNavBar from "@/components/blackNavbar";
import Footer from "@/components/Footer.server";
import { fontVars } from "@/components/home/fonts";
import { cx } from "@/components/home/tw";
import AuctionBoard from "@/components/auction/AuctionBoard.client";

export const metadata = {
  title: "Auction: Prices That Fall Every Second | Digitech",
  description:
    "One unit at a time, priced lower every second until someone orders it. Official warranty and cash on delivery across Nepal.",
  alternates: { canonical: "/auction" },
};

export default function AuctionPage() {
  return (
    <div className={cx(fontVars, "flex flex-col min-h-screen bg-dt-paper text-dt-ink font-albert text-dt-md leading-[1.55] antialiased [font-synthesis:none]")}>
      <BlackNavBar color="inherit" />
      <main id="main" className="flex-1 pb-24 max-[960px]:pb-16">
        <AuctionBoard />
      </main>
      <Footer />
    </div>
  );
}
