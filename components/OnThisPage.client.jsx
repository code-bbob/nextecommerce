"use client";

import { useEffect, useState } from "react";
import { cx } from "@/components/home/tw";

// The jump list beside the product details; marks the section being read
export default function OnThisPage({ items }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean);
    if (!els.length) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      // The current section is the last one whose top has passed a line a third of the way down the screen
      const line = Math.min(window.innerHeight * 0.33, 320);
      let current = els[0].id;
      for (const el of els) if (el.getBoundingClientRect().top - line <= 0) current = el.id;
      // At the very bottom, the last section counts even if its top never reaches the line
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        const last = els[els.length - 1];
        if (last.getBoundingClientRect().top < window.innerHeight) current = last.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <nav aria-label="On this page" className="!block col-span-3 sticky top-[170px] max-[1024px]:!hidden">
      <p className="m-0 mb-4 text-dt-xs font-semibold uppercase tracking-[0.12em] text-dt-muted">On this page</p>
      <ul className="m-0 p-0 list-none flex flex-col gap-1 border-l border-dt-rule">
        {items.map((item) => {
          const on = active === item.id;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={on ? "location" : undefined}
                className={cx(
                  "block -ml-px pl-4 py-1.5 border-l-2 text-dt-sm transition-colors duration-200 ease-dt motion-reduce:transition-none",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2 rounded-r-sm",
                  on ? "border-dt-orange text-dt-ink font-semibold" : "border-transparent text-dt-ink2 hover:text-dt-ink hover:border-dt-rule"
                )}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
