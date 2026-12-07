import Link from "next/link";
import { cx, cardLink } from "@/components/home/tw";

// Long catalogue names (laptop spec strings) are cut at a word boundary for the visible line,
// while assistive tech still reads the full name.
export function shortName(name = "", max = 64) {
  const text = String(name).replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s|,(–-]+$/, "")}…`;
}

// With href, the name is the card's link; its ::after stretches over the whole card.
export default function ProductName({ name, max = 64, as: Tag = "h3", className, href }) {
  const short = shortName(name, max);
  // Without href the name anchors its own screen-reader copy; with href the card does.
  const cls = cx("m-0 min-w-0 !font-albert font-normal [overflow-wrap:break-word]", href ? "" : "relative", className);
  const text =
    short === name ? (
      name
    ) : (
      <>
        <span aria-hidden="true">{short}</span>
        <span className="sr-only top-0 left-0">{name}</span>
      </>
    );
  return <Tag className={cls}>{href ? <Link href={href} className={cardLink}>{text}</Link> : text}</Tag>;
}
