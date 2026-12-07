"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { getCDNImageUrl } from "@/utils/imageUtils";
import { Expand, X } from "lucide-react";
import { cx } from "@/components/home/tw";

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";
const navBtn = "!bg-[oklch(99.6%_0.002_250/0.9)] hover:!bg-dt-white !text-dt-ink !border-0 shadow-dt-soft ring-1 ring-[oklch(17.5%_0.01_255/0.08)] backdrop-blur-md";

export default function ProductImageCarousel({ productName, images, activeColorId = null }) {
  const carouselApi = useRef(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStartIndex, setModalStartIndex] = useState(0);

  const allImages = useMemo(() => {
    if (!Array.isArray(images)) return [];
    return images
      .map((img) => getCDNImageUrl(img?.image))
      .filter(Boolean);
  }, [images]);

  const openModalAt = useCallback((index) => {
    const safeIndex = Math.max(0, Math.min(index, Math.max(0, allImages.length - 1)));
    setModalStartIndex(safeIndex);
    setModalOpen(true);
  }, [allImages.length]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, closeModal]);

  const handleThumbClick = useCallback((clickedImage) => {
    const clickedIndex = allImages.indexOf(clickedImage);
    if (clickedIndex !== -1 && carouselApi.current) {
      carouselApi.current.scrollTo(clickedIndex);
      setCurrentImageIndex(clickedIndex);
    }
  }, [allImages]);

  useEffect(() => {
    if (activeColorId == null || !carouselApi.current || !Array.isArray(images)) return;
    const colorImage = images.find((img) => img?.color === activeColorId && img?.image);
    if (!colorImage) return;
    const url = getCDNImageUrl(colorImage.image);
    if (!url) return;
    const idx = allImages.indexOf(url);
    if (idx !== -1) {
      carouselApi.current.scrollTo(idx);
      setCurrentImageIndex(idx);
    }
  }, [activeColorId, images, allImages]);

  if (!allImages.length) {
    return (
      <div className="relative w-full aspect-[5/4] bg-dt-white rounded-3xl overflow-hidden max-[640px]:rounded-[20px]">
        <Image
          src="/placeholder.svg"
          alt={productName || "Product image"}
          fill
          className="object-contain p-4"
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
        />
      </div>
    );
  }

  return (
    <>
      <Carousel
        className="group/gal relative w-full rounded-3xl overflow-hidden bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] max-[640px]:rounded-[20px]"
        setApi={(api) => {
          carouselApi.current = api;
          if (api) {
            api.on("select", () => {
              setCurrentImageIndex(api.selectedScrollSnap());
            });
          }
        }}
        onMouseDown={() => setIsDragging(false)}
        onMouseMove={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onTouchStart={() => setIsDragging(false)}
        onTouchMove={() => setIsDragging(true)}
        onTouchEnd={() => setIsDragging(false)}
      >
        <CarouselContent className="h-[min(68vh,640px)] max-[1024px]:h-[min(56vh,520px)] max-[640px]:h-auto max-[640px]:aspect-square">
          {allImages.map((img, idx) => (
            <CarouselItem key={img + idx} className="flex items-center justify-center">
              <div
                className="relative w-full h-full cursor-zoom-in"
                onClick={() => {
                  if (!isDragging) openModalAt(idx);
                }}
              >
                <Image
                  src={img}
                  alt={`${productName || "Product"} - ${idx + 1}`}
                  fill
                  className={cx("object-contain p-[8%] pointer-events-none mix-blend-multiply", allImages.length > 1 && "!pl-[116px] !pr-[72px] max-[640px]:!px-[8%] max-[640px]:!pb-[76px]")}
                  priority={idx === 0}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {allImages.length > 1 && (
          <>
            <CarouselPrevious className={cx("left-[112px] h-11 w-11 max-[640px]:left-3", navBtn)} />
            <CarouselNext className={cx("right-4 h-11 w-11 max-[640px]:right-3", navBtn)} />
          </>
        )}

        {/* Zoom and position */}
        <button
          type="button"
          onClick={() => openModalAt(currentImageIndex)}
          aria-label="View images full screen"
          className={cx("absolute top-4 right-4 z-[1] inline-grid place-items-center h-11 w-11 rounded-full", navBtn, focus)}
        >
          <Expand size={18} aria-hidden="true" />
        </button>
        {allImages.length > 1 && (
          <p className="absolute bottom-4 right-4 z-[1] m-0 max-[640px]:hidden px-3 py-1.5 rounded-full bg-[oklch(99.6%_0.002_250/0.9)] text-dt-xs font-semibold text-dt-ink tabular-nums ring-1 ring-[oklch(17.5%_0.01_255/0.08)]">
            {currentImageIndex + 1} / {allImages.length}
          </p>
        )}

        {/* More photos, inside the frame */}
        {allImages.length > 1 && (
          <div
            className={cx(
              "absolute z-[1] flex gap-2.5 overflow-auto [scrollbar-width:none] p-1",
              "left-4 top-1/2 -translate-y-1/2 flex-col max-h-[calc(100%-32px)]",
              "max-[640px]:left-1/2 max-[640px]:top-auto max-[640px]:bottom-3 max-[640px]:-translate-x-1/2 max-[640px]:translate-y-0 max-[640px]:flex-row max-[640px]:max-h-none max-[640px]:max-w-[calc(100%-24px)] max-[640px]:gap-2"
            )}
          >
            {(images || [])
              .filter((img) => img && img.image)
              .slice(0, 12)
              .map((img, i) => {
                const url = getCDNImageUrl(img.image);
                if (!url) return null;
                const active = allImages[currentImageIndex] === url;
                return (
                  <button
                    type="button"
                    key={url + i}
                    aria-label={`Show image ${i + 1}`}
                    aria-current={active ? "true" : undefined}
                    className={cx(
                      "relative flex-none w-[72px] aspect-square rounded-xl overflow-hidden bg-dt-paper",
                      "transition-[box-shadow,opacity] duration-200 ease-dt motion-reduce:transition-none max-[640px]:w-12 max-[640px]:rounded-lg",
                      active ? "ring-2 ring-dt-ink" : "opacity-70 hover:opacity-100 ring-1 ring-[oklch(17.5%_0.01_255/0.06)]",
                      focus
                    )}
                    onClick={() => handleThumbClick(url)}
                  >
                    <Image
                      src={url}
                      alt=""
                      fill
                      className="object-contain p-2 mix-blend-multiply"
                      loading={i < 5 ? "eager" : "lazy"}
                      sizes="72px"
                    />
                  </button>
                );
              })}
          </div>
        )}
      </Carousel>

      {modalOpen && (
        <div
          role="dialog" aria-modal="true" aria-label="Product images" className="fixed inset-0 z-[100] bg-[oklch(97.5%_0.004_250/0.96)] backdrop-blur-xl flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeModal}
              className={cx("absolute -top-14 right-0 inline-grid place-items-center h-11 w-11 rounded-full bg-dt-black text-dt-onblack hover:bg-dt-orange hover:text-dt-ink", focus)}
              aria-label="Close"
              autoFocus
            >
              <X size={18} aria-hidden="true" />
            </button>

            <Carousel className="w-full" opts={{ loop: true, startIndex: modalStartIndex }}>
              <CarouselContent>
                {allImages.map((img, idx) => (
                  <CarouselItem key={`modal-${img}-${idx}`} className="flex items-center justify-center">
                    <div className="relative w-full aspect-square md:aspect-auto md:h-[80vh] flex items-center justify-center">
                      <Image
                        src={img}
                        alt={`${productName || "Product"} - Image ${idx + 1}`}
                        fill
                        className="object-contain p-4 mix-blend-multiply"
                        sizes="(max-width: 768px) 100vw, 80vw"
                        priority={idx === modalStartIndex}
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>

              {allImages.length > 1 && (
                <>
                  <CarouselPrevious className={cx("left-4 h-12 w-12", navBtn)} />
                  <CarouselNext className={cx("right-4 h-12 w-12", navBtn)} />
                </>
              )}
            </Carousel>
          </div>
        </div>
      )}
    </>
  );
}
