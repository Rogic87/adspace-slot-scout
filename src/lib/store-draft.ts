import { FORMATS, PLATFORMS, type AdFormat, type Platform } from "@/lib/listings";

export interface DraftPackage { format: AdFormat; price: string; description: string; requirements: string; slots: string; enabled: boolean; duration?: string; conditions?: string }
export interface DraftSocial { platform: Platform; url: string }
export interface StoreDraft {
  name: string; description: string; category: string; market: string; audience: string;
  followers?: string; socials: DraftSocial[]; packages: DraftPackage[]; terms?: string; public_contact?: string;
}

const KEY = "adspace.storeDraft.v1";

export function emptyDraft(): StoreDraft {
  return {
    name: "", description: "", category: "", market: "Nationwide", audience: "",
    socials: [{ platform: PLATFORMS[0] ?? "Facebook", url: "" }],
    packages: FORMATS.map((f) => ({ format: f, price: "", description: "", requirements: "", slots: "5", enabled: true })),
  };
}

export function loadDraft(): StoreDraft | null {
  try { const raw = localStorage.getItem(KEY); return raw ? (JSON.parse(raw) as StoreDraft) : null; } catch { return null; }
}
export function saveDraft(d: StoreDraft) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage full or blocked */ } }
export function clearDraft() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }

/** Returns a list of problems; empty means ready to publish. */
export function draftProblems(d: StoreDraft): string[] {
  const p: string[] = [];
  if (d.name.trim().length < 2) p.push("Add a store name.");
  if (d.followers && (!/^\d+$/.test(d.followers) || Number(d.followers) > 1000000000)) p.push("Enter a valid follower count.");
  if (!d.socials.some((s) => /^https?:\/\/\S+\.\S+/.test(s.url.trim()))) p.push("Add at least one social page link (starting with https://).");
  const on = d.packages.filter((x) => x.enabled);
  if (on.length === 0) p.push("Offer at least one ad package.");
  if (on.some((x) => !(Number(x.price) > 0))) p.push("Every offered package needs a price above K0.");
  return p;
}
