import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { cx, promo } from '@/components/home/tw';

// The two deal strips. They close the Deals of the Day band.
const SecondBanners = ({ banners = [] }) => {
    // Default banners if none are provided
    const defaultBanners = [
        {
            id: 1,
            imageUrl: "/images/banner3.webp",
            altText: "Monthly offer on laptops, up to 30% off",
            link: "/deals",
        },
        {
            id: 2,
            imageUrl: "/images/banner4.webp",
            altText: "Up to 40% off on gaming accessories",
            link: "/deals",
        },
    ];

    // Use provided banners or default ones
    const displayBanners = banners.length > 0 ? banners : defaultBanners;

    return (
        <div className="col-span-full grid grid-cols-2 gap-8 max-[640px]:gap-4 max-[960px]:grid-cols-1 max-[960px]:gap-4 max-[960px]:w-full">
            {displayBanners.slice(0, 2).map((banner) => (
                <Link href={banner.link} key={banner.id} className={cx(promo, "aspect-[1600/240]")}>
                    <Image src={banner.imageUrl} alt={banner.altText} fill sizes="(min-width: 960px) 50vw, 100vw" />
                </Link>
            ))}
        </div>
    );
};

export default SecondBanners;
