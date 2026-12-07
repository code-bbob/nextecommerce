import { Albert_Sans, Fraunces } from "next/font/google";

// The redesign's two faces, shared by the homepage and the product listing pages.
// Body face. Exposed as --font-albert; Tailwind's font-albert reads it.
export const albert = Albert_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "600"],
  variable: "--font-albert",
});

// Heading face: a variable serif, so optical size follows the font size. Tailwind's font-heading reads it.
export const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
  variable: "--font-fraunces",
});

export const fontVars = `${albert.variable} ${fraunces.variable}`;
