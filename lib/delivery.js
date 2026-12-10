// Delivery zones and charges, as shown to customers. The server applies the same table to every order
// (backend/cart/delivery.py): change both together.

export const ZONES = [
  {
    key: "valley",
    label: "Kathmandu valley",
    areas: "Kathmandu, Lalitpur and Bhaktapur",
    cost: 100,
    eta: "1 to 2 business days",
    places: [
      "kathmandu", "ktm", "lalitpur", "patan", "bhaktapur", "kirtipur", "thimi", "madhyapur",
      "budhanilkantha", "tokha", "tarakeshwar", "kageshwori", "manohara", "gokarneshwar", "chandragiri",
      "nagarjun", "dakshinkali", "shankharapur", "godawari", "mahalaxmi", "changunarayan", "suryabinayak",
    ],
  },
  {
    key: "major",
    label: "Pokhara, Butwal and Narayanghat",
    areas: "Pokhara, Butwal and Narayanghat (Bharatpur)",
    cost: 170,
    eta: null,
    places: ["pokhara", "butwal", "narayanghat", "narayangarh", "bharatpur"],
  },
];

export const OTHER_ZONE = {
  key: "other",
  label: "Other cities",
  areas: "Every other city we reach, including Nepalgunj, Syangja, Itahari and Dharan",
  cost: 200,
  eta: null,
  places: [],
};

export const ALL_ZONES = [...ZONES, OTHER_ZONE];

export function zoneFor(...parts) {
  const words = new Set(parts.filter(Boolean).join(" ").toLowerCase().match(/[a-z]+/g) || []);
  return ZONES.find((z) => z.places.some((p) => words.has(p))) || OTHER_ZONE;
}

