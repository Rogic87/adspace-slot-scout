// DEMO DATA — sample listings for the public marketplace until partner listings are live.
export type Platform = "Facebook" | "Instagram" | "TikTok" | "WhatsApp Channel";
export type AdFormat = "24hrs story" | "Reel" | "Post" | "Video post" | "Shared page" | "Pinned post";

export interface AdPackage {
  id: string;
  name: string;
  format: AdFormat;
  price: number; // ZMW
  description: string;
  deliveryHours: number;
  slotsLeft: number;
}

export interface Listing {
  id: string;
  pageName: string;
  platform: Platform;
  category: string;
  followers: number;
  market: string;
  audience: string;
  verified: boolean;
  about: string;
  addedDaysAgo: number;
  featured: boolean;
  packages: AdPackage[];
}

export const CATEGORIES = ["News", "Entertainment", "Business", "Lifestyle", "Sports", "Jobs", "Faith", "Food"];
export const PLATFORMS: Platform[] = ["Facebook", "Instagram", "TikTok", "WhatsApp Channel"];
export const FORMATS: AdFormat[] = ["24hrs story", "Reel", "Post", "Video post", "Shared page", "Pinned post"];
export const MARKETS = ["Nationwide", "Lusaka", "Copperbelt", "Southern", "Eastern"];

// Standard rate card: every page offers the same six ad types, priced from its base "Post" price.
const RATE_CARD: { format: AdFormat; factor: number; deliveryHours: number; description: string }[] = [
  { format: "24hrs story", factor: 0.5, deliveryHours: 12, description: "Your ad shown on the page's story for 24 hours." },
  { format: "Reel", factor: 1.8, deliveryHours: 48, description: "A short vertical video reel featuring your ad." },
  { format: "Post", factor: 1, deliveryHours: 24, description: "One image post with your caption and link." },
  { format: "Video post", factor: 1.6, deliveryHours: 48, description: "Your video posted on the page feed." },
  { format: "Shared page", factor: 0.6, deliveryHours: 12, description: "The page shares your business page or post." },
  { format: "Pinned post", factor: 2, deliveryHours: 24, description: "Your post pinned to the top of the page for 24 hours." },
];
const roundTo = (n: number) => Math.round(n / 50) * 50;
function rateCard(id: string, postPrice: number, slots = 5): AdPackage[] {
  return RATE_CARD.map((r, i) => ({ id: `${id}-${i}`, name: r.format, format: r.format, price: Math.max(50, roundTo(postPrice * r.factor)),
    description: r.description, deliveryHours: r.deliveryHours, slotsLeft: slots }));
}

export const LISTINGS: Listing[] = [
  { id: "lusaka-times-daily", pageName: "Lusaka Times Daily", platform: "Facebook", category: "News", followers: 412000, market: "Nationwide", audience: "Adults 25–44, 54% male", verified: true, about: "Breaking news and daily updates from across Zambia.", addedDaysAgo: 40, featured: true,
    packages: rateCard("lusaka-times-daily", 1200) },
  { id: "copperbelt-hustle", pageName: "Copperbelt Hustle", platform: "Facebook", category: "Business", followers: 156000, market: "Copperbelt", audience: "Entrepreneurs 22–40", verified: true, about: "Deals, business tips and opportunities for Kitwe, Ndola and beyond.", addedDaysAgo: 12, featured: true,
    packages: rateCard("copperbelt-hustle", 600) },
  { id: "zed-vibes", pageName: "Zed Vibes", platform: "TikTok", category: "Entertainment", followers: 289000, market: "Nationwide", audience: "Youth 18–30", verified: true, about: "Music, comedy and trends from Zambia's young creators.", addedDaysAgo: 5, featured: true,
    packages: rateCard("zed-vibes", 900) },
  { id: "lusaka-eats", pageName: "Lusaka Eats", platform: "Instagram", category: "Food", followers: 64000, market: "Lusaka", audience: "Food lovers 20–40, 61% female", verified: false, about: "Best restaurants, takeaways and recipes in Lusaka.", addedDaysAgo: 3, featured: false,
    packages: rateCard("lusaka-eats", 400) },
  { id: "zambia-jobs-hub", pageName: "Zambia Jobs Hub", platform: "Facebook", category: "Jobs", followers: 233000, market: "Nationwide", audience: "Job seekers 20–35", verified: true, about: "Vacancies, internships and career advice.", addedDaysAgo: 22, featured: false,
    packages: rateCard("zambia-jobs-hub", 350) },
  { id: "chipolopolo-fans", pageName: "Chipolopolo Fans", platform: "Facebook", category: "Sports", followers: 318000, market: "Nationwide", audience: "Football fans 18–45, 72% male", verified: true, about: "Everything Zambian football — matches, transfers and banter.", addedDaysAgo: 60, featured: true,
    packages: rateCard("chipolopolo-fans", 1100) },
  { id: "livingstone-life", pageName: "Livingstone Life", platform: "Instagram", category: "Lifestyle", followers: 41000, market: "Southern", audience: "Travel & lifestyle 22–45", verified: false, about: "Tourism, events and lifestyle in Livingstone.", addedDaysAgo: 2, featured: false,
    packages: rateCard("livingstone-life", 300) },
  { id: "grace-daily", pageName: "Grace Daily Devotions", platform: "WhatsApp Channel", category: "Faith", followers: 98000, market: "Nationwide", audience: "Adults 25–55", verified: true, about: "Daily devotions and community events.", addedDaysAgo: 8, featured: false,
    packages: rateCard("grace-daily", 450) },
];

export const getListing = (id: string) => LISTINGS.find((l) => l.id === id);
export const minPrice = (l: Listing) => Math.min(...l.packages.map((p) => p.price));
export const formatKwacha = (n: number) => `K${n.toLocaleString("en-ZM")}`;
export const formatFollowers = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}K` : `${n}`);
export const formatDelivery = (h: number) => (h < 24 ? `Within ${h} hrs` : `Within ${Math.round(h / 24)} day${h >= 48 ? "s" : ""}`);

export interface ListingFilters {
  q?: string | undefined; platform?: string | undefined; category?: string | undefined; format?: string | undefined; market?: string | undefined;
  maxPrice?: number | undefined; minFollowers?: number | undefined; available?: boolean | undefined;
}

export function filterListings(list: Listing[], f: ListingFilters): Listing[] {
  const q = f.q?.trim().toLowerCase();
  return list.filter((l) => {
    if (q && !`${l.pageName} ${l.category} ${l.about}`.toLowerCase().includes(q)) return false;
    if (f.platform && l.platform !== f.platform) return false;
    if (f.category && l.category !== f.category) return false;
    if (f.market && l.market !== f.market) return false;
    if (f.format && !l.packages.some((p) => p.format === f.format)) return false;
    if (f.maxPrice && minPrice(l) > f.maxPrice) return false;
    if (f.minFollowers && l.followers < f.minFollowers) return false;
    if (f.available && !l.packages.some((p) => p.slotsLeft > 0)) return false;
    return true;
  });
}

export const STEPS = [
  { title: "Browse pages", text: "Compare audiences and prices — no account needed." },
  { title: "Book a package", text: "Pick an ad, choose a date and upload your artwork." },
  { title: "Pay by mobile money", text: "Airtel Money, MTN MoMo, Zamtel Kwacha or bank transfer." },
  { title: "Get proof", text: "The page publishes your ad and sends a screenshot and link." },
];
