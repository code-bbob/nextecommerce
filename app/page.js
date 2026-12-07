import { Albert_Sans, Fraunces } from "next/font/google";
import BlackNavBar from "@/components/blackNavbar";
import Testimonials from "@/components/Testimonials.client";
import BrandLogos from "@/components/BrandLogos";
import MinimalProductGrid from "@/components/MinimalProductGrid";
import ShopByCategory from "@/components/ShopByCategory";
import ProductShowcase from "@/components/ProductShowcase.client";
import DealsOfDay from "@/components/DealsOfDay.client";
import LaptopSlider from "@/components/LaptopSlider.client";
import BlogSlider from "@/components/blogsSlider";
import Footer from "@/components/Footer.server";
import { CampaignHero, CampaignAlternate } from "@/components/home/Campaign";

// Homepage body face. Exposed as --font-albert; Tailwind's font-albert reads it.
const albert = Albert_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "600"],
  variable: "--font-albert",
});

// Heading face: a variable serif, so optical size follows the font size. Tailwind's font-heading reads it.
const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
  variable: "--font-fraunces",
});

// ISR - Revalidate every 1 hour
export const revalidate = 3600;

export async function generateMetadata() {
  return {
    title:
      "Buy Laptops & Smartphones on EMI in Nepal | Digitech Enterprises",
    description:
      "Nepal's most trusted tech store offering laptops, smartphones & accessories on EMI. Authorized brands, genuine products, official warranties. Fast delivery in Kathmandu & Pokhara. Shop now!",
    keywords:
      "Digitech Enterprises, Digitech Nepal, Laptops on EMI, Mobile phones on EMI, buy laptops Nepal, smartphones Kathmandu",
  };
}

export default function Page() {
  return (
    <div className="bg-dt-paper">
      <BlackNavBar color="white" />
      <main
        id="main"
        className={`${albert.variable} ${fraunces.variable} bg-dt-paper text-dt-ink font-albert text-dt-md leading-[1.55] antialiased [font-synthesis:none] caret-dt-ink selection:bg-dt-paper3 selection:text-dt-ink`}
      >
        {/* 1. The campaign, as supplied */}
{/* <CampaignAlternate /> */}
<CampaignHero />
<ShopByCategory />
<MinimalProductGrid />
        {/* 2. Discovery: the category index */}
        {/* 3. Latest arrivals: one lead product beside a ledger */}
        <ProductShowcase />
        {/* 4. Featured: the laptop promotions, then the top-selling plates */}
        <LaptopSlider />
        {/* 5. Deals and promotions: the night band */}
        <DealsOfDay />
        {/* 6. The alternate campaign, placed, never rotated */}
        {/* 7. Trending rail */}
        {/* 8. Brand collections */}
        <BrandLogos />
        {/* 9. Trust and service */}
        <Testimonials />
        {/* 10. The journal */}
        <BlogSlider />
      </main>
      <Footer />
    </div>
  );
}
