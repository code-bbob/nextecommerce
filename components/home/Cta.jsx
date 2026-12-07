import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cx, btn, btnDark, btnQuiet, btnNight, link as linkCls, ctaChip } from "@/components/home/tw";

const VARIANTS = { orange: btn, dark: btnDark, quiet: btnQuiet, night: btnNight, link: linkCls };
const CHIP = {
  orange: "bg-dt-black text-dt-orange",
  dark: "bg-dt-orange text-dt-ink group-hover/cta:bg-dt-black group-hover/cta:text-dt-orange",
  quiet: "bg-dt-black text-dt-onblack group-hover/cta:bg-dt-orange group-hover/cta:text-dt-ink",
  night: "bg-dt-orange text-dt-ink",
  link: "!w-8 !h-8 !mr-0 bg-dt-orange text-dt-ink",
};

// A call to action: a pill label with an arrow chip that nudges forward on hover.
export default function Cta({ href, children, variant = "orange", className, ...rest }) {
  return (
    <Link href={href} className={cx(VARIANTS[variant], variant !== "link" && "pr-4", className)} {...rest}>
      {children}
      <span aria-hidden="true" className={cx(ctaChip, CHIP[variant], "transition-[transform,background-color,color]")}>
        <ArrowRight size={16} strokeWidth={2.25} />
      </span>
    </Link>
  );
}
