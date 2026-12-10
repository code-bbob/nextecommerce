// Facts about the store, in one place. Pages, the footer and the structured data for search engines read these.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://dgtech.com.np").replace(/\/$/, "");
export const SITE_NAME = "Digitech Enterprises";
export const SHORT_NAME = "Digitech";

export const PHONE = "9843148727";
export const PHONE_INTL = "+977-9843148727";
export const EMAIL = "contact@dgtech.com.np";

export const ADDRESS = {
  street: "Basundhara Pul",
  landmark: "Opposite Chirayu Hospital",
  city: "Kathmandu",
  region: "Bagmati",
  country: "NP",
  mapUrl: "https://maps.google.com/?q=Basundhara+Pul+Chirayu+Hospital+Kathmandu",
};
// "Opposite Chirayu Hospital" → "opposite Chirayu Hospital": only the first letter changes, names keep their capitals
export const LANDMARK_INLINE = ADDRESS.landmark.charAt(0).toLowerCase() + ADDRESS.landmark.slice(1);
export const ADDRESS_LINE = `${ADDRESS.street}, ${ADDRESS.city} (${LANDMARK_INLINE})`;

export const tel = (n = PHONE) => `tel:${n.startsWith("+") ? n.replace(/[^+\d]/g, "") : `+977${n}`}`;

// Returns: only items faulty on arrival, reported within this many days of delivery
export const DOA_DAYS = 7;

// The date the policy pages were last changed; shown on each and sent to search engines
export const POLICY_UPDATED = "2026-12-08";

export const abs = (path = "/") => `${SITE_URL}${path === "/" ? "" : path}`;

// "smart-phone" → "Smart Phone"; plural adds an "s" where the word doesn't already end in one
export const humanize = (slug = "") =>
  decodeURIComponent(String(slug)).replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).trim();
export const plural = (word) => (/s$/i.test(word) ? word : `${word}s`);
