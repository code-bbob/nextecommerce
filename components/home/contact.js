import { SiInstagram, SiFacebook, SiTiktok, SiYoutube, SiX, SiLinkedin } from "react-icons/si";

// One list of stores and social accounts, read by the navbar and the footer so they can't drift apart.

export const STORES = [
  { label: "Kathmandu", href: "https://maps.google.com/?q=Digitech+Enterprises+Kathmandu+Nepal" },
  { label: "Pokhara", href: "https://maps.google.com/?q=Digitech+Enterprises+Pokhara+Nepal" },
];

// `primary` accounts appear in the navbar too; the footer shows all of them.
export const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/digitech_nepal", Icon: SiInstagram, primary: true },
  { label: "Facebook", href: "https://www.facebook.com/digitech.nepal", Icon: SiFacebook, primary: true },
  { label: "TikTok", href: "https://www.tiktok.com/@digitech_nepal", Icon: SiTiktok, primary: true },
  { label: "YouTube", href: process.env.NEXT_PUBLIC_YOUTUBE_URL || "https://www.youtube.com/@digitech_nepal", Icon: SiYoutube },
  { label: "X", href: process.env.NEXT_PUBLIC_X_URL || "https://x.com/digitech_nepal", Icon: SiX },
  { label: "LinkedIn", href: process.env.NEXT_PUBLIC_LINKEDIN_URL || "https://www.linkedin.com/company/digitech-enterprises", Icon: SiLinkedin },
];
