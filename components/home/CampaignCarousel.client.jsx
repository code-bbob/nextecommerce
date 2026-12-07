"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cx, wrap, campaignFrame } from "@/components/home/tw";

const INTERVAL = 6500; // ms each campaign stays up

// The homepage campaigns, shown one at a time as supplied (never cropped, nothing laid over the art).
// The slide controls sit in a small frosted pill at the bottom of the banner.
export default function CampaignCarousel({ campaigns }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false); // pointer or focus inside
  const [stopped, setStopped] = useState(false); // the pause button, or reduced motion
  const count = campaigns.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStopped(true);
  }, []);

  const go = useCallback((i) => setIndex((i + count) % count), [count]);

  useEffect(() => {
    if (paused || stopped || count < 2) return;
    const t = setTimeout(() => go(index + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [index, paused, stopped, count, go]);

  const running = !paused && !stopped && count > 1;
  const ctrl = cx(
    "inline-grid place-items-center w-9 h-9 rounded-full text-dt-ink max-[960px]:w-7 max-[960px]:h-7",
    "hover:bg-dt-black hover:text-dt-onblack active:scale-95",
    "transition-[background-color,color,border-color] duration-200 ease-dt motion-reduce:transition-none",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2"
  );

  return (
    <section className="pt-6 max-[960px]:pt-0" aria-roledescription="carousel" aria-label="Featured campaigns">
      <h1 className="sr-only">Digitech: genuine laptops, phones and accessories in Nepal</h1>
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
      >
        <div className={cx(wrap, "max-[960px]:!px-0")}>
          <div className={cx(campaignFrame, "max-[960px]:!rounded-none hover:!translate-y-0")}>
            {campaigns.map((c, i) => {
              const active = i === index;
              return (
                <Link
                  key={c.title}
                  href={c.href}
                  aria-label={c.label}
                  aria-roledescription="slide"
                  aria-hidden={!active}
                  tabIndex={active ? 0 : -1}
                  className={cx(
                    "absolute inset-0 block transition-opacity [transition-duration:700ms] ease-dt motion-reduce:transition-none",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:-outline-offset-4",
                    active ? "opacity-100 z-[1]" : "opacity-0 pointer-events-none"
                  )}
                >
                  <Image
                    src={c.src}
                    alt={c.alt}
                    width={c.width}
                    height={c.height}
                    priority={i === 0}
                    loading={i === 0 ? undefined : "eager"}
                    sizes="(min-width: 1536px) 1440px, (min-width: 960px) calc(100vw - 96px), 100vw"
                    className="w-full h-full object-contain transition-transform [transition-duration:1200ms] ease-dt hover:scale-[1.012] motion-reduce:transition-none"
                  />
                </Link>
              );
            })}
              <div
                  className={cx(
                    "absolute z-[2] left-1/2 -translate-x-1/2 bottom-4 flex items-center gap-1 p-1 pl-3 rounded-full",
                    "bg-[oklch(99.6%_0.002_250/0.8)] backdrop-blur-md shadow-dt-soft ring-1 ring-[oklch(17.5%_0.01_255/0.08)]",
                    "max-[960px]:bottom-2 max-[960px]:left-auto max-[960px]:right-2 max-[960px]:translate-x-0 max-[960px]:pl-2 max-[960px]:gap-0"
                  )}
                >
                <div className="flex gap-1.5 mr-1" role="group" aria-label="Choose a campaign">
                  {campaigns.map((c, i) => (
                    <button
                      key={c.title}
                      type="button"
                      onClick={() => go(i)}
                      aria-label={`Show ${c.title}`}
                      aria-current={i === index ? "true" : undefined}
                      className="group/dot relative flex items-center h-9 max-[960px]:h-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2 rounded-full"
                    >
                      <span
                        className={cx(
                          "relative block h-1.5 overflow-hidden rounded-full bg-dt-rule transition-[width,background-color] duration-300 ease-dt motion-reduce:transition-none",
                          i === index ? "w-12 max-[960px]:w-8" : "w-5 max-[960px]:w-4 group-hover/dot:bg-dt-muted"
                        )}
                      >
                        {i === index && (
                          <span
                            key={`${index}-${running}`}
                            className={cx(
                              "absolute inset-0 origin-left rounded-full bg-dt-orange",
                              running ? "animate-[heroProgress_6500ms_linear_forwards]" : "scale-x-100"
                            )}
                          />
                        )}
                      </span>
                    </button>
                  ))}
                </div>
                <button type="button" className={cx(ctrl, "max-[960px]:hidden")} onClick={() => go(index - 1)} aria-label="Previous campaign">
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
                <button type="button" className={cx(ctrl, "max-[960px]:hidden")} onClick={() => go(index + 1)} aria-label="Next campaign">
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={ctrl}
                  onClick={() => setStopped((s) => !s)}
                  aria-label={stopped ? "Play the slideshow" : "Pause the slideshow"}
                >
                  {stopped ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
                </button>
              </div>
          </div>
        </div>

      </div>
    </section>
  );
}
