import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getManagedStore, saveManagedStore } from '@/lib/store-management.functions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CATEGORIES } from '@/lib/listings';
import { facebookPageUrl } from '@/lib/facebook-page';
import { pageHead } from '@/lib/metadata';
export const Route = createFileRoute('/_authenticated/stores/$id/edit')({
  loader: ({ params }) => getManagedStore({ data: { id: params.id } }),
  head: () => pageHead('Edit your store', 'Update your Facebook page, followers, profile photo and fixed ad prices.'),
  errorComponent: () => <div className="container-page py-10">Could not load store. Refresh and try again.</div>,
  notFoundComponent: () => <div className="container-page py-10">Store not found.</div>,
  component: StoreEditor,
});
function StoreEditor() {
  const s = Route.useLoaderData(), navigate = useNavigate(), qc = useQueryClient(), saveStore = useServerFn(saveManagedStore);
  const [packages, setPackages] = useState(s.store_packages);
  const socials = Array.isArray(s.socials) ? s.socials : [];
  const facebook = socials.find(v => v && typeof v === 'object' && !Array.isArray(v) && v['platform'] === 'Facebook');
  const facebookUrl = facebook && typeof facebook === 'object' && !Array.isArray(facebook) && typeof facebook['url'] === 'string' ? facebook['url'] : '';
  const save = useMutation({ mutationFn: saveStore, onSuccess: async () => {
    await qc.invalidateQueries({ queryKey: ['dashboard'] }); await qc.invalidateQueries({ queryKey: ['public-store'] }); await qc.invalidateQueries({ queryKey: ['public-stores'] });
    await navigate({ to: '/dashboard', search: { role: 'page_owner' } });
  } });
  const [error, setError] = useState('');
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(''); const form = new FormData(e.currentTarget);
    try {
      form.set('store', JSON.stringify({ id: s.id, slug: s.slug, name: form.get('name'), description: s.description, category: form.get('category'), market: s.market, audience: s.audience, terms: s.terms, public_contact: s.public_contact,
        followers: form.get('followers') ? Number(form.get('followers')) : null,
        socials: [{ platform: 'Facebook', url: facebookPageUrl(String(form.get('facebook') ?? ''), String(form.get('name'))) }, ...socials.filter(v => v && typeof v === 'object' && !Array.isArray(v) && v['platform'] !== 'Facebook')],
        published: form.get('published') === 'on', packages: packages.map(p => ({ id: p.id, format: p.format, price: Number(p.price), description: p.description, requirements: p.requirements, slots: p.slots, sort: p.sort, duration: p.duration, conditions: p.conditions })) }));
      save.mutate({ data: form });
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save.'); }
  }
  return <div className="container-page max-w-xl py-8"><Link to="/dashboard" search={{ role: 'page_owner' }} className="text-primary">← Dashboard</Link><h1 className="mt-4 text-3xl font-bold">Edit your store</h1>
    <form onSubmit={submit} className="mt-6 space-y-5">
      <label className="block text-sm">Page name<Input name="name" required minLength={2} maxLength={80} defaultValue={s.name} /></label>
      <label className="block text-sm">Category<select name="category" defaultValue={s.category} className="h-10 w-full rounded-md border border-input bg-background px-3"><option value="">Choose category</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
      <label className="block text-sm">Facebook username or link (optional)<Input name="facebook" defaultValue={facebookUrl} placeholder="@rogicmedia" /></label>
      <label className="block text-sm">Followers<Input name="followers" type="number" min="0" max="1000000000" step="1" defaultValue={s.followers ?? ''} /></label>
      <label className="block text-sm">Profile photo<Input type="file" name="profile" accept="image/jpeg,image/png,image/webp" /></label>
      <section><h2 className="text-xl font-semibold">Rate card</h2><div className="mt-3 divide-y divide-border">{packages.map((p, i) => <label key={p.id} className="grid grid-cols-[minmax(0,1fr)_8rem] items-center gap-3 py-3 text-sm">{p.format}<Input aria-label={`${p.format} price (K)`} type="number" min="0.01" step="0.01" required value={p.price} onChange={e => setPackages(prev => prev.map((x, j) => j === i ? { ...x, price: Number(e.target.value) } : x))} /></label>)}</div></section>
      <label className="flex items-center gap-2 text-sm"><input name="published" type="checkbox" defaultChecked={s.published} />Published</label>
      {(error || save.error) && <p role="alert" className="text-sm text-destructive">{error || save.error?.message}</p>}
      <Button className="w-full" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save store'}</Button>
    </form></div>;
}
