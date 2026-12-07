import BlackNavBar from "@/components/blackNavbar";
import Testimonials from "@/components/Testimonials.client";
import SecondBanners from "@/components/secondBanners";
import BrandLogos from "@/components/BrandLogos";
import MinimalProductGrid from "@/components/MinimalProductGrid";
import ShopByCategory from "@/components/ShopByCategory";
import ProductShowcase from "@/components/ProductShowcase.client";
import DealsOfDay from "@/components/DealsOfDay.client";
import LaptopSlider from "@/components/LaptopSlider.client";
import BlogSlider from "@/components/blogsSlider";
import Footer from "@/components/Footer.server";
import { CampaignHero, CampaignAlternate } from "@/components/home/Campaign";
import { albert, fraunces } from "@/components/home/fonts";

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
<CampaignHero />
<ShopByCategory />
<MinimalProductGrid />
        {/* 2. Discovery: the category index */}
<CampaignAlternate />
        {/* 3. Latest arrivals: one lead product beside a ledger */}
        <ProductShowcase />
        {/* 4. Featured: the laptop promotions, then the top-selling plates */}
        <LaptopSlider />
        {/* 5. Deals and promotions: the night band */}
<BrandLogos />
        <DealsOfDay />
        {/* 6. The alternate campaign, placed, never rotated */}
        {/* 7. Trending rail */}
        {/* 8. Brand collections */}
        {/* The two deal banners, on their own above the testimonials */}
        <section aria-label="Current offers" className="w-full max-w-[1536px] mx-auto px-12 pt-20 max-[960px]:px-6 max-[960px]:pt-14 max-[640px]:px-4 max-[640px]:pt-10">
          <SecondBanners />
        </section>
        {/* 9. Trust and service */}
        <Testimonials />
        {/* 10. The journal */}
        <BlogSlider />
      </main>
      <Footer />
    </div>
  );
}
