import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { adCopyText } from '@/lib/store-sharing';

type Media = { url: string; name: string; type: string };
export function CreatorAdTools({ caption, links, slug, files }: { caption: string; links: string[]; slug: string | null; files: Media[] }) {
  const [media, setMedia] = useState<File[]>([]), [busy, setBusy] = useState(false), [error, setError] = useState('');
  // File objects stay in memory only. Never write them to the gallery or device storage.
  useEffect(() => { setMedia([]); }, [files]);
  const text = adCopyText(caption, links, slug);
  async function copy() {
    try { await navigator.clipboard.writeText(text); toast.success('Ad copied · caption and links'); }
    catch { setError('Could not copy. Select the caption and links below.'); }
  }
  async function prepare() {
    setBusy(true); setError('');
    try {
      const result = await Promise.all(files.map(async f => {
        if (!f.url) throw new Error('Media link expired. Refresh this booking.');
        const response = await fetch(f.url);
        if (!response.ok) throw new Error('Could not load media. Refresh and try again.');
        return new File([await response.blob()], f.name, { type: f.type });
      }));
      if (!navigator.canShare?.({ files: result })) throw new Error('This phone cannot share these files directly. Your materials remain saved in AdSpace.');
      setMedia(result);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not prepare media.'); }
    finally { setBusy(false); }
  }
  async function share() {
    try { await navigator.share({ files: media, text }); }
    catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) setError('Sharing did not finish. Try again or open Facebook.'); }
  }
  return <section className="mt-5 border-y border-border py-4"><div className="flex flex-wrap gap-2">
    <Button onClick={copy}>Copy Ad</Button>
    {files.length > 0 && (media.length ? <Button variant="outline" onClick={share}>Share media</Button> : <Button variant="outline" disabled={busy} onClick={prepare}>{busy ? 'Preparing…' : 'Prepare media'}</Button>)}
    <Button variant="ghost" asChild><a href="https://www.facebook.com/" target="_blank" rel="noreferrer">Open Facebook</a></Button>
  </div><p className="mt-2 text-xs text-muted-foreground">Caption and links copy together. Choose Facebook when sharing media, if available, then paste your caption. No gallery download.</p>
  {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}</section>;
}