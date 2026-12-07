import Image from "next/image";
import Link from "next/link";
import { getCDNImageUrl } from "@/utils/imageUtils";
import publicFetch from "@/utils/publicFetch";
import CarouselWrapper from './CarouselWrapper.client';

async function getComplementary(productId) {
  if (!productId) return [];
  
  const url = `shop/api/recommendations/?product_id=${productId}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await publicFetch(url, {
      next: { revalidate: 3600 },
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.complementary || [];
  } catch (error) {
    console.error('Error fetching complementary products:', error);
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

function ProductCard({ product }) {
  const url = `/product/${product.product_id ?? product.id ?? product.slug}`;
  const img = getCDNImageUrl(product.images?.[0]?.image);

  return (
    <article className="group flex-none w-[232px] snap-start max-[640px]:w-[180px]">
      <Link
        href={url}
        prefetch
        className="flex flex-col h-full p-3 rounded-[20px] bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] transition-[box-shadow,transform] duration-200 ease-dt hover:-translate-y-0.5 hover:shadow-dt-nav focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2 motion-reduce:transition-none"
      >
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-dt-paper2">
          {img && (
            <Image
              src={img}
              alt=""
              fill
              sizes="232px"
              style={{ objectFit: 'contain' }}
              className="p-[10%] mix-blend-multiply transition-transform [transition-duration:420ms] ease-dt group-hover:scale-[1.04] motion-reduce:transition-none"
            />
          )}
        </div>
        <h3 className="m-0 px-1 pt-4 !font-albert font-normal text-[0.9375rem] leading-[1.4] line-clamp-2 min-h-[2.8em] text-dt-ink">
          {product.name}
        </h3>
        <p className="m-0 px-1 pt-2 mt-auto text-dt-lg font-semibold tabular-nums text-dt-ink">
          Rs {Number(product.price || 0).toLocaleString()}
        </p>
      </Link>
    </article>
  );
}

export default async function CompleteSetup({ productId }) {
  const products = await getComplementary(productId);
  
  if (!products?.length) return null;

  return (
    <section aria-labelledby="setup-h">
      <div className="flex items-baseline gap-3 mb-8 max-[640px]:mb-6">
        <h2 id="setup-h" className="m-0 !font-heading font-normal tracking-[-0.022em] leading-[1.08] text-dt-section text-dt-ink">Complete your setup</h2>
        <span className="text-dt-sm text-dt-muted tabular-nums">{products.length}</span>
      </div>
      
      <CarouselWrapper productCount={products.length}>
        {products.map((product) => (
          <ProductCard key={product.product_id ?? product.id} product={product} />
        ))}
      </CarouselWrapper>
    </section>
  );
}
