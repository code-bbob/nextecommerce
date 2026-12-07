import Image from "next/image";
import Link from "next/link";
import { cx, wrap, gapCols, heading, campaignFrame } from "@/components/home/tw";
import CampaignCarousel from "@/components/home/CampaignCarousel.client";
import Cta from "@/components/home/Cta";

// The two finished campaign banners, used as supplied (2048 x 768, never cropped).
// To swap which campaign leads the homepage, change PRIMARY_CAMPAIGN and ALTERNATE_CAMPAIGN.
export const CAMPAIGNS = {
  oppoFindX10: {
    src: "/images/actual-oppo-find-x10-banner.png",
    width: 2048,
    height: 768,
    alt: "OPPO Find X10 Series, Beyond a Moment. Two Find X10 phones, one ice blue and one white, seen from the camera side.",
    href: "/blog/digitech-enterprises-becomes-an-authorized-retail-partner-for-the-oppo-find-x10-series",
    label: "OPPO Find X10 Series: read about Digitech as an authorized retail partner",
    title: "OPPO Find X10 Series",
    caption: "Digitech is an authorized retail partner for the OPPO Find X10 Series.",
    linkText: "Read the announcement",
  },
  iphone18Pro: {
    src: "/images/iphone-banner.png",
    width: 2048,
    height: 768,
    alt: "iPhone 18 Pro Series, Pro further. Two iPhone 18 Pro phones, one deep red and one silver, seen from the camera side.",
    href: "/search?q=iphone",
    label: "iPhone 18 Pro Series: browse iPhone at Digitech",
    title: "iPhone 18 Pro Series",
    caption: "See the iPhone models listed in the Digitech store.",
    linkText: "Browse iPhone",
  },
};

export const PRIMARY_CAMPAIGN = CAMPAIGNS.oppoFindX10;
export const ALTERNATE_CAMPAIGN = CAMPAIGNS.iphone18Pro;

// The hero: both campaigns as a slideshow, the primary first.
export function CampaignHero({ campaigns = [PRIMARY_CAMPAIGN, ALTERNATE_CAMPAIGN] }) {
  return <CampaignCarousel campaigns={campaigns} />;
}

export function CampaignAlternate({ campaign = ALTERNATE_CAMPAIGN }) {
  return (
    <section className="pt-4" aria-label={campaign.title}>
      <div className={cx(wrap, "grid grid-cols-12 items-center", gapCols, "max-[960px]:!flex max-[960px]:flex-col max-[960px]:items-start")}>
        <Link
          href={campaign.href}
          className={cx(campaignFrame, "col-start-4 col-end-[-1] row-start-1 max-[960px]:w-full")}
          aria-label={campaign.label}
        >
          <Image
            src={campaign.src}
            alt={campaign.alt}
            width={campaign.width}
            height={campaign.height}
            loading="lazy"
            sizes="(min-width: 1536px) 1440px, (min-width: 960px) calc(100vw - 96px), 100vw"
          />
        </Link>
        <div className="col-start-1 col-span-3 row-start-1 flex flex-col items-start gap-3 max-[960px]:mt-6">
          <h2 className={cx(heading, "text-dt-index max-w-[12ch]")}>{campaign.title}</h2>
          <p className="max-w-[45ch] text-dt-ink2 text-pretty">{campaign.caption}</p>
          <Cta href={campaign.href} variant="dark">{campaign.linkText}</Cta>
        </div>
      </div>
    </section>
  );
}
