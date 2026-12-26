import localFont from "next/font/local";

// The redesign's two faces, shared by the homepage and the product listing pages.
// Body face. Exposed as --font-albert; Tailwind's font-albert reads it.
export const albert = localFont({
  src: "../../app/fonts/albert-sans-300-600.woff2",
  display: "swap",
  weight: "300 600",
  variable: "--font-albert",
});

// Heading face: a variable serif, so optical size follows the font size. Tailwind's font-heading reads it.
export const fraunces = localFont({
  src: "../../app/fonts/fraunces-opsz-100-900.woff2",
  display: "swap",
  weight: "100 900",
  adjustFontFallback: "Times New Roman",
  variable: "--font-fraunces",
});

export const fontVars = `${albert.variable} ${fraunces.variable}`;
