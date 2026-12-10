export const PUBLIC_ORIGIN = 'https://adspace-slot-scout.lovable.app';
export function publicStoreUrl(slug:string){return `${PUBLIC_ORIGIN}/store/${encodeURIComponent(slug)}`;}
export function storeShareText(name:string,slug:string){return `Book Advertising on ${name} on ADSPACE: ${publicStoreUrl(slug)}`;}
export function adCopyText(caption:string,links:string[],slug:string|null){const text=[caption.trim(),...links.map(u=>u.trim()).filter(u=>/^https:\/\//.test(u))].filter(Boolean).join('\n');return `${text}${text?'\n\n':''}---\nAd booked via AdSpace • Want to advertise on this Facebook page? Tap: ${slug?publicStoreUrl(slug):`${PUBLIC_ORIGIN}/browse`}`;}
