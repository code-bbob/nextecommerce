import Image from "next/image";
import Link from "next/link";
import { cx, wrap, gapCols, sectionS, heading, btn, btnQuiet, link, campaignFrame } from "@/components/home/tw";

// The two finished campaign banners, used as supplied (2048 x 768, never cropped).
// To swap which campaign leads the homepage, change PRIMARY_CAMPAIGN and ALTERNATE_CAMPAIGN.
export const CAMPAIGNS = {
  oppoFindX10: {
    src: "/images/iphone-banner.png",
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

export function CampaignHero({ campaign = PRIMARY_CAMPAIGN }) {
  return (
    <section className="pt-6 max-[960px]:pt-0" aria-labelledby="dt-hero-title">
      <div className={cx(wrap, "max-[960px]:!px-0")}>
        <Link href={campaign.href} className={cx(campaignFrame, "max-[960px]:!rounded-none")} aria-label={campaign.label}>
          <Image
            src={campaign.src}
            alt={campaign.alt}
            width={campaign.width}
            height={campaign.height}
            priority
            sizes="(min-width: 1536px) 1440px, (min-width: 960px) calc(100vw - 96px), 100vw"
          />
        </Link>
      </div>
      {/* <div */}
      {/*   className={cx( */}
      {/*     wrap, */}
      {/*     "flex items-end justify-between gap-10 pt-6", */}
      {/*     "min-[961px]:max-[1200px]:flex-wrap", */}
      {/*     "max-[960px]:flex-col max-[960px]:items-start max-[960px]:gap-4" */}
      {/*   )} */}
      {/* > */}
      {/*   <h1 id="dt-hero-title" className={cx(heading, "flex-[0_1_auto] text-dt-hero max-w-[17ch] max-[960px]:flex-none")}> */}
      {/*     Genuine laptops and phones, on EMI */}
      {/*   </h1> */}
      {/*   <p className="flex-[0_1_46ch] min-[961px]:max-[1200px]:basis-[40ch] max-w-[46ch] text-dt-ink2 text-pretty max-[960px]:flex-none"> */}
      {/*     Authorized brands with official warranty, delivered in Kathmandu and Pokhara. */}
      {/*   </p> */}
      {/*   <div className="flex flex-none flex-wrap gap-3"> */}
      {/*     <Link href="/store" className={btn}>Shop the store</Link> */}
      {/*     <Link href="/deals" className={btnQuiet}>Today&rsquo;s deals</Link> */}
      {/*   </div> */}
      {/* </div> */}
    </section>
  );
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
          <Link href={campaign.href} className={link}>{campaign.linkText}</Link>
        </div>
      </div>
    </section>
  );
}
