// Tailwind class strings for the pieces the homepage repeats. Everything else is written inline.
// Breakpoints: max-[960px] is the tablet/phone layout, max-[640px] the narrow phone.

const cx = (...parts) => parts.filter(Boolean).join(" ");
export { cx };

// Layout
export const wrap = "w-full max-w-[1536px] mx-auto px-12 max-[960px]:px-6 max-[640px]:px-4";
export const gapCols = "gap-x-8 max-[640px]:gap-x-4";
export const section = "pt-3 max-[960px]:pt-24 max-[640px]:pt-[72px]";
export const sectionS = "pt-[12px] max-[96px]:pt-20 max-[640px]:pt-16";
export const sectionL = "pt-44 max-[960px]:pt-28 max-[640px]:pt-[88px]";
export const frame = "rounded-2xl max-[640px]:rounded-xl";

// Type
export const heading =
  "m-0 !font-heading font-normal tracking-[-0.022em] leading-[1.08] [overflow-wrap:break-word] min-w-0 text-balance";
export const h2 = cx(heading, "text-dt-section max-w-[18ch]");
export const lede = "mt-4 max-w-[40ch] text-dt-ink2 text-dt-md text-pretty";
export const head =
  "flex items-end justify-between gap-6 mb-10 max-[960px]:flex-col max-[960px]:items-start max-[960px]:gap-2 max-[960px]:mb-6";
export const meta = "text-dt-muted text-dt-sm";
export const price = "font-semibold tabular-nums whitespace-nowrap";
export const was = "text-dt-muted text-dt-sm line-through tabular-nums whitespace-nowrap";
export const nameText = "!font-albert font-normal tracking-normal text-dt-md";

// Controls
const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-[3px]";
const motion = "transition-[background-color,color,border-color,transform] duration-200 ease-dt motion-reduce:transition-none";
// Buttons share the navbar's language: black pills and Digitech orange, an arrow chip that slides on hover.
const pillBase = cx(
  "group/cta relative inline-flex items-center justify-center gap-2 min-h-12 rounded-full border font-albert text-dt-sm font-semibold leading-none whitespace-nowrap cursor-pointer select-none",
  "active:translate-y-px disabled:cursor-not-allowed disabled:translate-y-0 disabled:shadow-none",
  focusRing,
  motion,
  "[transition-property:background-color,color,border-color,box-shadow,transform]"
);
// Primary: orange, the one colour on the page that means "go"
export const btn = cx(
  pillBase,
  "pl-6 pr-6 bg-dt-orange border-dt-orange text-dt-ink shadow-[0_10px_24px_-12px_oklch(71%_0.17_55/0.9)]",
  "hover:bg-dt-orange2 hover:border-dt-orange2 hover:shadow-[0_14px_28px_-12px_oklch(71%_0.17_55/1)] hover:-translate-y-px",
  "disabled:bg-dt-paper3 disabled:border-dt-paper3 disabled:text-dt-muted"
);
// Secondary: black, turns orange on hover
export const btnDark = cx(
  pillBase,
  "px-6 bg-dt-black border-dt-black text-dt-onblack shadow-[0_10px_24px_-14px_oklch(15%_0.006_255/0.8)]",
  "hover:bg-dt-orange hover:border-dt-orange hover:text-dt-ink hover:-translate-y-px",
  "disabled:bg-dt-paper3 disabled:border-dt-paper3 disabled:text-dt-muted"
);
// Tertiary: outlined, fills black on hover
export const btnQuiet = cx(
  pillBase,
  "px-6 bg-dt-white border-[oklch(17.5%_0.01_255/0.8)] text-dt-ink",
  "hover:bg-dt-black hover:border-dt-black hover:text-dt-onblack",
  "disabled:bg-transparent disabled:border-dt-rule disabled:text-dt-muted"
);
// On the night band
export const btnNight = cx(
  pillBase,
  "px-6 bg-transparent border-dt-nightrule text-dt-nightink hover:bg-dt-nightink hover:text-dt-night hover:border-dt-nightink focus-visible:outline-dt-focusnight",
  "disabled:text-dt-nightmuted disabled:border-dt-nightrule disabled:bg-transparent"
);
export const btnNightPrimary = cx(
  btn,
  "focus-visible:outline-dt-focusnight disabled:!bg-transparent disabled:!border-dt-nightrule disabled:!text-dt-nightmuted"
);
export const btnCard = "!min-h-11 !px-4";
// A plain underlined text link (the category section keeps this quieter style)
export const textLink = cx(
  "inline-flex items-center min-h-11 text-dt-sm font-semibold whitespace-nowrap underline decoration-dt-rule decoration-1 underline-offset-[0.35em]",
  "hover:decoration-current transition-[text-decoration-color] duration-200 ease-dt motion-reduce:transition-none",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2 focus-visible:rounded-sm"
);
// The arrow chip inside a CTA
export const ctaChip = cx(
  "inline-grid place-items-center w-8 h-8 -mr-3 rounded-full flex-none",
  "transition-transform duration-200 ease-dt group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
);
// Section links ("Shop all products"): a small outlined pill with an orange chip
export const link = cx(
  "group/cta inline-flex items-center gap-2 min-h-11 pl-4 pr-1.5 rounded-full border border-dt-rule bg-dt-white text-dt-ink text-dt-sm font-semibold whitespace-nowrap",
  "hover:border-dt-black hover:bg-dt-black hover:text-dt-onblack",
  "transition-[background-color,color,border-color] duration-200 ease-dt motion-reduce:transition-none",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2"
);
export const iconBtn = cx(
  "inline-grid place-items-center w-11 h-11 rounded-full border border-dt-rule bg-dt-paper text-dt-ink cursor-pointer",
  "hover:bg-dt-paper2 hover:border-dt-ink2 active:translate-y-px disabled:opacity-[0.55] disabled:cursor-not-allowed",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2",
  motion
);

// The product stage: a pale blue-grey well, the photo multiplied onto it
export const stage = cx(
  "relative overflow-hidden isolate bg-dt-paper2 transition-colors duration-200 ease-dt motion-reduce:transition-none",
  "[&_img]:object-contain [&_img]:p-[12%] [&_img]:mix-blend-multiply",
  frame
);
export const stageThumb = "!rounded-[10px] [&_img]:!p-[10%]";
export const skel = "bg-dt-paper2 rounded-[10px]";
export const skelLine = "h-[1em] mt-2";

// Catalogue cards: the product name is the card's link and stretches over the whole card
export const card = "group relative";
export const cardLink = cx(
  "after:absolute after:inset-0 after:z-0 after:rounded-2xl after:content-['']",
  "focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-dt-focus focus-visible:after:outline-offset-4",
  "group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[0.2em]"
);
export const cardHoverStage = "group-hover:bg-dt-paper3";
export const cardActions = "relative z-[1]";

// Campaign frame (both banners)
export const campaignFrame = cx(
  "relative block overflow-hidden bg-dt-paper2 aspect-[2048/768] [&_img]:w-full [&_img]:h-full [&_img]:object-contain",
  "after:absolute after:inset-0 after:rounded-[inherit] after:shadow-dt-frame after:pointer-events-none after:content-['']",
  "transition-transform [transition-duration:420ms] ease-dt hover:-translate-y-[3px] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-4",
  frame
);

// Promotion banners (laptop promos and deal strips)
export const promo = cx(
  "relative block overflow-hidden bg-dt-paper2 [&_img]:object-cover",
  "transition-transform [transition-duration:420ms] ease-dt hover:-translate-y-[3px] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-4",
  frame
);
