import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
const role=z.enum(['advertiser','page_owner']);
const totals=z.object({total:z.number(),pending:z.number(),active:z.number(),published:z.number(),completed:z.number(),bookedNgwee:z.number(),completedNgwee:z.number()});
export const getDashboard=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(z.object({role,filter:z.string().max(40).default('all'),page:z.number().int().min(1).max(100000).default(1)})).handler(async({data,context})=>{
 const {data:allowed,error:roleError}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:data.role});if(roleError||!allowed)throw new Error('This account does not have that dashboard role.');
 let q=context.supabase.from('bookings').select('id,reference,campaign_name,package_name,amount_ngwee,lifecycle,deadline_at,owner_id,advertiser_id',{count:'exact'}).eq(data.role==='page_owner'?'owner_id':'advertiser_id',context.userId);
 const groups:Record<string,string[]>={pending:['pending'],active:['accepted','awaiting_materials','scheduled','overdue'],published:['published'],completed:['completed']};if(groups[data.filter])q=q.in('lifecycle',groups[data.filter]!);
 const [bookings,stats,stores]=await Promise.all([q.order('created_at',{ascending:false}).range((data.page-1)*20,data.page*20-1),context.supabase.rpc('dashboard_totals',{_role:data.role}),data.role==='page_owner'?context.supabase.from('stores').select('id,slug,name,published').eq('owner_id',context.userId).order('created_at',{ascending:false}).limit(50):Promise.resolve({data:[],error:null})]);
 if(bookings.error||stats.error||stores.error)throw new Error('Could not load your dashboard.');return {items:bookings.data??[],count:bookings.count??0,totals:totals.parse(stats.data),stores:stores.data??[]};
});
export const setStorePublished=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid(),published:z.boolean()})).handler(async({data,context})=>{const {data:updated,error}=await context.supabase.from('stores').update({published:data.published}).eq('id',data.id).eq('owner_id',context.userId).select('id').single();if(error||!updated)throw new Error('Could not update your store.');return {ok:true};});
