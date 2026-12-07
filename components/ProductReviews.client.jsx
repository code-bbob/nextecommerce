"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSelector } from "react-redux";
import { Star, PenLine, LogIn, Check } from "lucide-react";
import toast from "react-hot-toast";
import fetchResult from "@/utils/fetchResult";
import { cx, heading, btn, btnDark, btnQuiet } from "@/components/home/tw";

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";
const MAX = 100; // the store keeps up to 100 characters per review

function Stars({ value, size = 16, className }) {
  return (
    <span className={cx("flex gap-0.5", className)} aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={size} className={i < Math.round(value) ? "fill-dt-orange text-dt-orange" : "fill-dt-paper3 text-dt-paper3"} />
      ))}
    </span>
  );
}

// The store sometimes hands back http:// links, which a secure page won't load
const secure = (url) => (typeof url === "string" ? url.replace(/^http:\/\//, "https://") : url);

function Avatar({ name, src }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) {
    return <Image unoptimized src={secure(src)} onError={() => setBroken(true)} alt="" width={44} height={44} className="w-11 h-11 rounded-full object-cover flex-none" />;
  }
  return (
    <span aria-hidden="true" className="inline-grid place-items-center w-11 h-11 rounded-full bg-dt-black text-dt-onblack font-semibold flex-none">
      {(name || "?").trim().charAt(0).toUpperCase()}
    </span>
  );
}

export default function ProductReviews({ product }) {
  const isLoggedIn = useSelector((state) => state.access.isAuthenticated);
  const [reviews, setReviews] = useState(() => (Array.isArray(product?.ratings?.data) ? product.ratings.data : []));
  const [writing, setWriting] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [posted, setPosted] = useState(false);

  // Counts come from the store's stats, plus anything posted on this visit
  const stats = useMemo(() => {
    const base = product?.ratings?.stats || {};
    const dict = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    Object.entries(base.rating_dict || {}).forEach(([k, v]) => (dict[k] = Number(v) || 0));
    let total = Number(base.total_ratings) || 0;
    let sum = (Number(base.avg_rating) || 0) * total;
    const known = Array.isArray(product?.ratings?.data) ? product.ratings.data.length : 0;
    reviews.slice(known).forEach((r) => {
      dict[r.rating] = (dict[r.rating] || 0) + 1;
      total += 1;
      sum += Number(r.rating) || 0;
    });
    return { dict, total, avg: total ? sum / total : 0 };
  }, [product?.ratings, reviews]);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) {
      toast.error("Choose a star rating first");
      return;
    }
    setSending(true);
    try {
      const res = await fetchResult(`shop/api/rating/${product.product_id}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment: comment.trim() }),
      });
      if (!res.ok) {
        // The store allows one review per person per product
        const body = await res.json().catch(() => null);
        const already = body && JSON.stringify(body).toLowerCase().includes("unique");
        // The store allows one review per person and currently answers a second one with a server error
        throw new Error(
          already || res.status === 500
            ? "Your review couldn't be posted. Each product can be reviewed once per account, so you may have reviewed it already."
            : "Your review couldn't be posted. Please try again."
        );
      }
      const saved = await res.json();
      setReviews((list) => [...list, saved]);
      setPosted(true);
      setWriting(false);
      setRating(0);
      setComment("");
      toast.success("Thanks, your review is posted");
    } catch (err) {
      toast.error(err.message || "Your review couldn't be posted. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const shown = hover || rating;
  const labels = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

  return (
    <section id="reviews" aria-labelledby="reviews-h" className="scroll-mt-[180px]">
      <div className="flex items-baseline justify-between gap-4 mb-8 max-[640px]:mb-6">
        <h2 id="reviews-h" className={cx(heading, "text-dt-section")}>Reviews</h2>
        <p className="m-0 text-dt-sm text-dt-muted tabular-nums">{stats.total} {stats.total === 1 ? "review" : "reviews"}</p>
      </div>

      <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-6 items-start max-[960px]:!flex max-[960px]:flex-col">
        {/* Summary and the way in to writing one */}
        <div className="w-full p-8 rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] max-[640px]:p-5 max-[640px]:rounded-[20px]">
          {stats.total > 0 ? (
            <>
              <p className="m-0 flex items-end gap-3">
                <span className="font-albert font-light text-dt-figure leading-none tracking-[-0.03em] tabular-nums">{stats.avg.toFixed(1)}</span>
                <span className="pb-1 text-dt-sm text-dt-muted">out of 5</span>
              </p>
              <Stars value={stats.avg} size={20} className="mt-3" />
              <ul className="m-0 mt-6 p-0 list-none flex flex-col gap-2" aria-label="Rating breakdown">
                {[5, 4, 3, 2, 1].map((n) => {
                  const count = stats.dict[n] || 0;
                  const pct = stats.total ? Math.round((count / stats.total) * 100) : 0;
                  return (
                    <li key={n} className="grid grid-cols-[3.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-dt-sm">
                      <span className="inline-flex items-center gap-1 text-dt-ink2 tabular-nums">
                        {n} <Star size={13} aria-hidden="true" className="fill-dt-orange text-dt-orange" />
                        <span className="sr-only">stars</span>
                      </span>
                      <span className="h-2 rounded-full bg-dt-paper2 overflow-hidden" aria-hidden="true">
                        <span className="block h-full rounded-full bg-dt-orange" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="text-right text-dt-muted tabular-nums">{count}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <>
              <Stars value={0} size={20} />
              <p className="mt-4 mb-0 text-dt-lg font-semibold text-dt-ink">No reviews yet</p>
              <p className="mt-1 mb-0 text-dt-sm text-dt-ink2">Bought this from Digitech? Tell other shoppers what you think.</p>
            </>
          )}

          <div className="mt-8 pt-6 border-t border-dt-rule">
            {posted ? (
              <p className="m-0 inline-flex items-center gap-2 text-dt-sm font-medium text-dt-ink">
                <Check size={16} aria-hidden="true" /> Thanks, your review is posted
              </p>
            ) : !isLoggedIn ? (
              <Link href="/auth/login" className={cx(btnDark, "w-full")}>
                <LogIn size={16} aria-hidden="true" />
                Log in to write a review
              </Link>
            ) : !writing ? (
              <button type="button" onClick={() => setWriting(true)} className={cx(btn, "w-full")}>
                <PenLine size={16} aria-hidden="true" />
                Write a review
              </button>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-5">
                <fieldset className="m-0 p-0 border-0">
                  <legend className="p-0 mb-2 text-dt-sm font-semibold text-dt-ink">Your rating</legend>
                  <div className="flex items-center gap-3">
                    <div className="flex" onMouseLeave={() => setHover(0)}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <label key={n} className="cursor-pointer p-1 -m-0.5 rounded-md has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-dt-focus" onMouseEnter={() => setHover(n)}>
                          <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
                          <span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span>
                          <Star
                            size={28}
                            aria-hidden="true"
                            className={cx("transition-colors duration-150", n <= shown ? "fill-dt-orange text-dt-orange" : "fill-dt-paper2 text-dt-paper3")}
                          />
                        </label>
                      ))}
                    </div>
                    <span className="text-dt-sm text-dt-ink2 min-w-[6rem]" aria-live="polite">{labels[shown]}</span>
                  </div>
                </fieldset>

                <label className="flex flex-col gap-2">
                  <span className="text-dt-sm font-semibold text-dt-ink">Your review <span className="font-normal text-dt-muted">(optional)</span></span>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value.slice(0, MAX))}
                    maxLength={MAX}
                    rows={3}
                    placeholder="What stood out, good or bad?"
                    className="w-full px-4 py-3 rounded-2xl bg-dt-paper border-0 ring-1 ring-dt-rule text-base text-dt-ink placeholder:text-dt-muted resize-none focus:outline-none focus:ring-2 focus:ring-dt-ink"
                  />
                  <span className="self-end text-dt-xs text-dt-muted tabular-nums">{comment.length} / {MAX}</span>
                </label>

                <div className="flex gap-3">
                  <button type="submit" disabled={sending} className={cx(btn, "flex-1")}>
                    {sending ? "Posting…" : "Post review"}
                  </button>
                  <button type="button" onClick={() => { setWriting(false); setRating(0); setComment(""); }} className={btnQuiet}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* What people said */}
        <div className="w-full min-w-0">
          {reviews.length > 0 ? (
            <ul className="m-0 p-0 list-none flex flex-col gap-3">
              {reviews.map((r, i) => (
                <li key={r.id ?? i} className="p-6 rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] max-[640px]:p-5 max-[640px]:rounded-[20px]">
                  <div className="flex items-center gap-3">
                    <Avatar name={r.user} src={r.user_dp} />
                    <div className="min-w-0">
                      <p className="m-0 font-semibold text-dt-ink truncate">{r.user || "Customer"}</p>
                      <p className="m-0 mt-1 flex items-center gap-2">
                        <Stars value={r.rating} size={14} />
                        <span className="sr-only">{r.rating} out of 5</span>
                      </p>
                    </div>
                  </div>
                  {r.comment && <p className="mt-4 mb-0 text-dt-md leading-[1.6] text-dt-ink2 [overflow-wrap:anywhere]">{r.comment}</p>}
                  {r.image && (
                    <a href={secure(r.image)} target="_blank" rel="noreferrer" className={cx("mt-4 inline-block rounded-2xl overflow-hidden", focus)}>
                      <Image unoptimized src={secure(r.image)} alt={`Photo from ${r.user || "a customer"}'s review`} width={240} height={180} className="w-[240px] h-[180px] object-cover" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center justify-center text-center px-6 py-16 rounded-3xl border border-dashed border-dt-rule max-[640px]:py-12">
              <span className="inline-grid place-items-center w-14 h-14 rounded-full bg-dt-white ring-1 ring-dt-rule text-dt-muted">
                <PenLine size={22} aria-hidden="true" />
              </span>
              <p className="mt-4 mb-0 text-dt-md font-semibold text-dt-ink">Be the first to review this</p>
              <p className="mt-1 mb-0 max-w-[36ch] text-dt-sm text-dt-ink2">Reviews from customers will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
