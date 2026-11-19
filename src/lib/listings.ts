// DEMO DATA — sample listings for the public marketplace until partner listings are live.
export type Platform = "Facebook" | "Instagram" | "TikTok" | "WhatsApp Channel";
export type AdFormat = "Sponsored post" | "Image ad" | "Video ad" | "Story ad" | "Page mention";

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
export const FORMATS: AdFormat[] = ["Sponsored post", "Image ad", "Video ad", "Story ad", "Page mention"];
export const MARKETS = ["Nationwide", "Lusaka", "Copperbelt", "Southern", "Eastern"];

const pkg = (id: string, name: string, format: AdFormat, price: number, deliveryHours: number, slotsLeft: number, description: string): AdPackage =>
  ({ id, name, format, price, deliveryHours, slotsLeft, description });

export const LISTINGS: Listing[] = [
  { id: "lusaka-times-daily", pageName: "Lusaka Times Daily", platform: "Facebook", category: "News", followers: 412000, market: "Nationwide", audience: "Adults 25–44, 54% male", verified: true, about: "Breaking news and daily updates from across Zambia.", addedDaysAgo: 40, featured: true,
    packages: [pkg("ltd-1", "Single sponsored post", "Sponsored post", 1200, 24, 6, "One image post with caption and link, pinned for 6 hours."), pkg("ltd-2", "Video feature", "Video ad", 2500, 48, 3, "Your video (up to 60s) posted with a short intro."), pkg("ltd-3", "Shout-out mention", "Page mention", 450, 12, 10, "A brief mention in our evening roundup.")] },
  { id: "copperbelt-hustle", pageName: "Copperbelt Hustle", platform: "Facebook", category: "Business", followers: 156000, market: "Copperbelt", audience: "Entrepreneurs 22–40", verified: true, about: "Deals, business tips and opportunities for Kitwe, Ndola and beyond.", addedDaysAgo: 12, featured: true,
    packages: [pkg("ch-1", "Image ad", "Image ad", 600, 24, 8, "One image ad with call-to-action."), pkg("ch-2", "Weekly promo bundle", "Sponsored post", 1800, 72, 2, "Three posts across one week.")] },
  { id: "zed-vibes", pageName: "Zed Vibes", platform: "TikTok", category: "Entertainment", followers: 289000, market: "Nationwide", audience: "Youth 18–30", verified: true, about: "Music, comedy and trends from Zambia's young creators.", addedDaysAgo: 5, featured: true,
    packages: [pkg("zv-1", "Short video ad", "Video ad", 1500, 48, 4, "A 30s video made with your product."), pkg("zv-2", "Story promo", "Story ad", 500, 12, 12, "24-hour story placement.")] },
  { id: "lusaka-eats", pageName: "Lusaka Eats", platform: "Instagram", category: "Food", followers: 64000, market: "Lusaka", audience: "Food lovers 20–40, 61% female", verified: false, about: "Best restaurants, takeaways and recipes in Lusaka.", addedDaysAgo: 3, featured: false,
    packages: [pkg("le-1", "Feed post", "Image ad", 400, 24, 5, "One carousel or image post."), pkg("le-2", "Story set", "Story ad", 250, 12, 9, "Three story frames with link.")] },
  { id: "zambia-jobs-hub", pageName: "Zambia Jobs Hub", platform: "Facebook", category: "Jobs", followers: 233000, market: "Nationwide", audience: "Job seekers 20–35", verified: true, about: "Vacancies, internships and career advice.", addedDaysAgo: 22, featured: false,
    packages: [pkg("zj-1", "Vacancy post", "Sponsored post", 350, 12, 15, "Your job advert posted with apply link."), pkg("zj-2", "Featured employer", "Image ad", 900, 24, 3, "Branded post plus pinned for 24 hours.")] },
  { id: "chipolopolo-fans", pageName: "Chipolopolo Fans", platform: "Facebook", category: "Sports", followers: 318000, market: "Nationwide", audience: "Football fans 18–45, 72% male", verified: true, about: "Everything Zambian football — matches, transfers and banter.", addedDaysAgo: 60, featured: true,
    packages: [pkg("cf-1", "Matchday post", "Sponsored post", 1100, 24, 4, "Branded post on matchday."), pkg("cf-2", "Halftime mention", "Page mention", 400, 6, 7, "Mention during live match updates.")] },
  { id: "livingstone-life", pageName: "Livingstone Life", platform: "Instagram", category: "Lifestyle", followers: 41000, market: "Southern", audience: "Travel & lifestyle 22–45", verified: false, about: "Tourism, events and lifestyle in Livingstone.", addedDaysAgo: 2, featured: false,
    packages: [pkg("ll-1", "Feed post", "Image ad", 300, 24, 6, "One image post with tag and caption.")] },
  { id: "grace-daily", pageName: "Grace Daily Devotions", platform: "WhatsApp Channel", category: "Faith", followers: 98000, market: "Nationwide", audience: "Adults 25–55", verified: true, about: "Daily devotions and community events.", addedDaysAgo: 8, featured: false,
    packages: [pkg("gd-1", "Channel message", "Sponsored post", 450, 12, 10, "One message with image and link.")] },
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
