import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: { fetch: (input, init) => {
      const h = new Headers(init?.headers);
      if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
      h.set("apikey", key);
      return fetch(input, { ...init, headers: h });
    } },
  });
}

export const getPublicStore = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => ({ slug: String(d.slug).slice(0, 80) }))
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { data: store, error } = await sb.from("stores")
      .select("id, slug, name, description, category, market, audience, followers, profile_path, socials, created_at, store_packages(id, format, price, description, requirements, slots, sort)")
      .eq("slug", data.slug).eq("published", true).maybeSingle();
    if (error) { console.error(error); return null; }
    if (!store) return null;
    return {
      ...store,
      profileUrl: store.profile_path ? `${import.meta.env['VITE_SUPABASE_URL']}/storage/v1/object/public/store-images/${store.profile_path}` : null,
      socials: (store.socials ?? []) as { platform: string; url: string }[],
      store_packages: [...store.store_packages].sort((a, b) => a.sort - b.sort).map((p) => ({ ...p, price: Number(p.price) })),
    };
  });

export const listPublicStores = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient().from("stores")
    .select("slug, name, description, category, market, store_packages(price)")
    .eq("published", true).order("created_at", { ascending: false }).limit(24);
  if (error) { console.error(error); return []; }
  return data.map((s) => ({ slug: s.slug, name: s.name, description: s.description, category: s.category, market: s.market,
    fromPrice: s.store_packages.length ? Math.min(...s.store_packages.map((p) => Number(p.price))) : null }));
});
