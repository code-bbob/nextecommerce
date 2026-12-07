import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { cx, promo } from '@/components/home/tw';

// The two laptop promotions. They lead the "Top selling laptops" section.
const FirstBanners = ({ banners = [] }) => {
    // Default banners if none are provided
    const defaultBanners = [
        {
            id: 1,
            imageUrl: "/images/banner1.webp",
            altText: "Lenovo Legion Pro 5i with RTX 5070",
            link: "/laptop",
        },
        {
            id: 2,
            imageUrl: "/images/banner2.webp",
            altText: "Acer Nitro V 16S AI with RTX 5060",
            link: "/laptop",
        },
    ];

    // Use provided banners or default ones
    const displayBanners = banners.length > 0 ? banners : defaultBanners;

    return (
        <div className="grid grid-cols-2 gap-8 mb-16 max-[960px]:grid-cols-1 max-[960px]:gap-4 max-[960px]:mb-10">
            {displayBanners.slice(0, 2).map((banner) => (
                <Link href={banner.link} key={banner.id} className={cx(promo, "aspect-[1360/400]")}>
                    <Image src={banner.imageUrl} alt={banner.altText} fill sizes="(min-width: 960px) 50vw, 100vw" />
                </Link>
            ))}
        </div>
    );
};

export default FirstBanners;
