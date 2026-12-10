import { supabase } from "@/integrations/supabase/client";
import { findFreeSlug } from "@/lib/slug";
import { saveManagedStore } from "./store-management.functions";
import type { StoreDraft } from "@/lib/store-draft";
import { facebookPageUrl } from './facebook-page';

export async function isSlugTaken(slug: string) {
  const { data, error } = await supabase.rpc("store_slug_taken", { _slug: slug });
  if (error) throw error;
  return Boolean(data);
}

export async function publishDraft(draft: StoreDraft, _userId: string, images?: { profile: File | null; cover: File | null }): Promise<string> {

 const slug = await findFreeSlug(draft.name,isSlugTaken);
 const form = new FormData();
 form.set('store',JSON.stringify({slug,name:draft.name.trim(),description:draft.description.trim(),category:draft.category,market:draft.market,audience:draft.audience,socials:[{platform:'Facebook',url:facebookPageUrl(draft.socials[0]?.url??'',draft.name)}],published:true,followers:draft.followers ? Number(draft.followers) : null,terms:draft.terms??'',public_contact:draft.public_contact??'',packages:draft.packages.filter(p=>p.enabled).map((p,i)=>({format:p.format,price:Number(p.price),description:p.description,requirements:p.requirements,slots:Number(p.slots),sort:i,duration:p.duration??'',conditions:p.conditions??''}))}));
 if(images?.profile)form.set('profile',images.profile);if(images?.cover)form.set('cover',images.cover);
 return (await saveManagedStore({data:form})).slug;
}
