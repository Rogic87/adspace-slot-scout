import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AccountForm } from '@/components/AccountForm';
import { useAppUser } from '@/components/SessionContext';
import { enrollAccount } from '@/lib/account.functions';
import { CATEGORIES, PLATFORMS, type Platform } from '@/lib/listings';
import { clearDraft, draftProblems, emptyDraft, loadDraft, saveDraft, type StoreDraft } from '@/lib/store-draft';
import { publishDraft } from '@/lib/publish-store';
import { pageHead } from '@/lib/metadata';
export const Route = createFileRoute('/create-store')({head:()=>pageHead('Create your store','Publish your page, follower count and fixed advertising prices.'),ssr:false,component:CreateStore});
function CreateStore(){
 const user=useAppUser(),navigate=useNavigate(),enroll=useServerFn(enrollAccount);
 const [draft,setDraft]=useState<StoreDraft>(()=>loadDraft()??emptyDraft()),[photo,setPhoto]=useState<File|null>(null),[errors,setErrors]=useState<string[]>([]);
 useEffect(()=>saveDraft(draft),[draft]);
 const publish=useMutation({mutationFn:async()=>{const problems=draftProblems(draft);setErrors(problems);if(problems.length)throw new Error('Check the highlighted details.');if(!user)throw new Error('Sign in first.');await enroll({data:{role:'page_owner',name:''}});return publishDraft(draft,user.id,{profile:photo,cover:null});},onSuccess:async slug=>{clearDraft();await navigate({to:'/store/$slug',params:{slug},search:{published:true}});}});
 const set=<K extends keyof StoreDraft>(key:K,value:StoreDraft[K])=>setDraft(d=>({...d,[key]:value}));
 if(!user)return <div className="container-page max-w-md py-10"><h1 className="text-3xl font-bold">Open your advertising store</h1><div className="mt-6"><AccountForm role="page_owner" returnPath="/create-store" onSignedIn={()=>{}}/></div></div>;
 return <div className="container-page max-w-xl py-8"><h1 className="font-display text-3xl font-bold">Create your store</h1><form className="mt-6 space-y-5" onSubmit={e=>{e.preventDefault();publish.mutate();}}>
 <div><Label htmlFor="name">Page name</Label><Input id="name" required minLength={2} maxLength={80} value={draft.name} onChange={e=>set('name',e.target.value)} placeholder="Rogic Media"/></div>
 <div><Label htmlFor="cat">Category</Label><select id="cat" className="h-10 w-full rounded-md border border-input bg-background px-3" value={draft.category} onChange={e=>set('category',e.target.value)}><option value="">Choose category</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
 <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-2"><select aria-label="Platform" className="h-10 rounded-md border border-input bg-background px-2" value={draft.socials[0]?.platform??'Facebook'} onChange={e=>set('socials',[{platform:e.target.value as Platform,url:draft.socials[0]?.url??''}])}>{PLATFORMS.map(p=><option key={p}>{p}</option>)}</select><Input aria-label="Page link" type="url" required placeholder="https://facebook.com/rogicmedia" value={draft.socials[0]?.url??''} onChange={e=>set('socials',[{platform:draft.socials[0]?.platform??'Facebook',url:e.target.value}])}/></div>
 <div><Label htmlFor="followers">Followers</Label><Input id="followers" type="number" min="0" max="1000000000" step="1" placeholder="120000" value={draft.followers??''} onChange={e=>set('followers',e.target.value)}/></div>
 <div><Label htmlFor="profile">Profile photo</Label><Input id="profile" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files?.[0]??null)}/></div>
 <section><h2 className="text-xl font-semibold">Rate card</h2><div className="mt-3 divide-y divide-border">{draft.packages.map((p,i)=><div key={p.format} className="grid grid-cols-[minmax(0,1fr)_8rem] items-center gap-3 py-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={p.enabled} onChange={e=>set('packages',draft.packages.map((x,j)=>j===i?{...x,enabled:e.target.checked}:x))}/>{p.format}</label><Input aria-label={`${p.format} price (K)`} type="number" min="0.01" step="0.01" placeholder="K" disabled={!p.enabled} required={p.enabled} value={p.price} onChange={e=>set('packages',draft.packages.map((x,j)=>j===i?{...x,price:e.target.value}:x))}/></div>)}</div></section>
 {errors.map(e=><p key={e} role="alert" className="text-sm text-destructive">{e}</p>)}{publish.error&&<p role="alert" className="text-sm text-destructive">{publish.error.message}</p>}<Button className="w-full" size="lg" disabled={publish.isPending}>{publish.isPending?'Publishing…':'Publish store'}</Button></form></div>;
}
