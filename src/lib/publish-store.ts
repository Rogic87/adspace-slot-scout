import { supabase } from "@/integrations/supabase/client";
import { findFreeSlug } from "@/lib/slug";
import type { StoreDraft } from "@/lib/store-draft";

export async function isSlugTaken(slug: string) {
  const { data, error } = await supabase.rpc("store_slug_taken", { _slug: slug });
  if (error) throw error;
  return Boolean(data);
}

/** Publishes a draft for the signed-in user; retries with the next free link if another store grabs it first. */
export async function publishDraft(draft: StoreDraft, userId: string): Promise<string> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const slug = await findFreeSlug(draft.name, isSlugTaken);
    const { data: store, error } = await supabase.from("stores").insert({
      owner_id: userId, slug, name: draft.name.trim(), description: draft.description.trim(), category: draft.category,
      market: draft.market, audience: draft.audience.trim(),
      socials: draft.socials.filter((s) => s.url.trim()).map((s) => ({ platform: s.platform, url: s.url.trim() })),
      published: true,
    }).select("id, slug").single();
    if (error) { if (error.code === "23505") continue; throw error; }
    const rows = draft.packages.filter((p) => p.enabled).map((p, i) => ({
      store_id: store.id, format: p.format, price: Math.round(Number(p.price) * 100) / 100,
      description: p.description.trim(), requirements: p.requirements.trim(), slots: Math.max(0, Math.floor(Number(p.slots) || 0)), sort: i,
    }));
    const { error: pErr } = await supabase.from("store_packages").insert(rows);
    if (pErr) { await supabase.from("stores").delete().eq("id", store.id); throw pErr; }
    return store.slug;
  }
  throw new Error("Could not reserve a store link. Please try again.");
}
