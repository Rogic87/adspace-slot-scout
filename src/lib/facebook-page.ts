/** A display name is not a Facebook username. Fall back to search, never a guessed page URL. */
export function facebookPageUrl(value: string, pageName: string): string {
  const input = value.trim();
  if (!input) return `https://www.facebook.com/search/pages/?q=${encodeURIComponent(pageName.trim())}`;
  if (/^(https?:\/\/|(?:www\.|m\.)?facebook\.com\/|fb\.com\/)/i.test(input)) {
    const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
    if (!['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.com'].includes(url.hostname.toLowerCase()) || url.username || url.password) throw new Error('Use a Facebook page link or username.');
    url.protocol = 'https:';
    return url.toString();
  }
  const handle = input.replace(/^@/, '');
  if (/^[a-zA-Z0-9.]+$/.test(handle)) return `https://www.facebook.com/${handle}`;
  return `https://www.facebook.com/search/pages/?q=${encodeURIComponent(input)}`;
}