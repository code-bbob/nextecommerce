"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCDNImageUrl } from "@/utils/imageUtils";
import { cx, wrap, section, head, h2, link, heading, frame } from "@/components/home/tw";
import Cta from "@/components/home/Cta";

// Plain-text excerpt from the post's HTML, cut at a word boundary.
function excerpt(html = "", words = 32, title = "") {
  let text = String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  // Many posts open by repeating their title; skip it so the excerpt adds something.
  if (title && text.toLowerCase().startsWith(title.toLowerCase())) text = text.slice(title.length).trim();
  const parts = text.split(" ");
  return parts.length > words ? `${parts.slice(0, words).join(" ")}…` : text;
}

function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export default function BlogSlider() {
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    async function fetchBlogs() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}blog/api/`);
        if (!res.ok) {
          throw new Error("Failed to fetch blogs");
        }
        const data = await res.json();
        setBlogs(data || []);
      } catch (error) {
        console.error(error);
      }
    }

    fetchBlogs();
  }, []);

  const [lead, ...rest] = blogs.slice(0, 5);

  const end = "pb-36 max-[960px]:pb-24 max-[640px]:pb-[72px]";
  const hoverTitle = "group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[0.18em]";
  const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-4";

  if (!lead) return <div className={end} />;

  return (
    <section className={cx(section, end)} aria-labelledby="dt-journal-title">
      <div className={wrap}>
        <div className={head}>
          <h2 id="dt-journal-title" className={h2}>Latest blogs</h2>
          <Cta href="/blog" variant="link">See all posts</Cta>
        </div>

        <div className="grid grid-cols-12 gap-x-8 items-start max-[640px]:gap-x-4 max-[960px]:!flex max-[960px]:flex-col max-[960px]:gap-10">
          <Link href={`/blog/${lead.id}`} className={cx("group col-span-7 flex flex-col gap-6", frame, focus)}>
            {lead.image && (
              <div className={cx("relative aspect-[16/10] overflow-hidden bg-dt-paper2", frame)}>
                <Image
                  src={getCDNImageUrl(lead.image)}
                  alt=""
                  fill
                  sizes="(min-width: 1536px) 820px, (min-width: 960px) 55vw, 100vw"
                  className="object-cover object-[center_top]"
                />
              </div>
            )}
            <h3 className={cx(heading, "text-dt-title max-w-[30ch]", hoverTitle)}>{lead.title}</h3>
            <p className="m-0 text-dt-ink2 max-w-[60ch] text-pretty">{excerpt(lead.content, 32, lead.title)}</p>
            <span className="flex items-center gap-5">
              <span className="group/cta inline-flex items-center gap-2 min-h-12 pl-6 pr-1.5 rounded-full bg-dt-black text-dt-onblack text-dt-sm font-semibold transition-colors duration-200 ease-dt group-hover:bg-dt-orange group-hover:text-dt-ink motion-reduce:transition-none">
                Read the story
                <span aria-hidden="true" className="inline-grid place-items-center w-9 h-9 rounded-full bg-dt-orange text-dt-ink transition-[transform,background-color,color] duration-200 ease-dt group-hover:translate-x-0.5 group-hover:bg-dt-black group-hover:text-dt-orange motion-reduce:transition-none">
                  <ArrowRight size={16} strokeWidth={2.25} />
                </span>
              </span>
              {lead.date && <time dateTime={lead.date} className="text-dt-muted text-dt-sm">{formatDate(lead.date)}</time>}
            </span>
          </Link>

          <ul className="col-start-8 col-span-5 m-0 p-0 list-none border-t border-dt-ink max-[960px]:w-full">
            {rest.map((item) => (
              <li key={item.id} className="border-b border-dt-rule">
                <Link href={`/blog/${item.id}`} className={cx("group grid grid-cols-[112px_minmax(0,1fr)] gap-4 items-start py-6", focus)}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-dt-paper2">
                    {item.image && (
                      <Image
                        src={getCDNImageUrl(item.image)}
                        alt=""
                        fill
                        loading="lazy"
                        sizes="128px"
                        className="object-cover object-[center_top] transition-transform [transition-duration:420ms] ease-dt group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    )}
                  </div>
                  <div className="flex flex-col gap-2 min-w-0">
                    <h3 className={cx(heading, "text-dt-lg tracking-[-0.012em] leading-tight", hoverTitle)}>{item.title}</h3>
                    {item.date && <time dateTime={item.date} className="text-dt-muted text-dt-sm">{formatDate(item.date)}</time>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
