import { describe, expect, it } from 'vitest';
import { facebookPageUrl } from '@/lib/facebook-page';
import { adCopyText, publicStoreUrl } from '@/lib/store-sharing';
import { estimatedShares, scopedBookings } from '@/lib/dashboard-rules';
import { initialBookingDeadline } from '@/lib/booking-contract';
import { draftProblems, emptyDraft } from '@/lib/store-draft';
describe('simple manual launch rules', () => {
  it('accepts a Facebook username without requiring a full URL', () => {
    expect(facebookPageUrl('@rogicmedia', 'Rogic Media')).toBe('https://www.facebook.com/rogicmedia');
    expect(facebookPageUrl('facebook.com/rogicmedia', '')).toBe('https://facebook.com/rogicmedia');
  });
  it('never invents a username from a page display name', () => {
    expect(facebookPageUrl('', 'Rogic Media')).toBe('https://www.facebook.com/search/pages/?q=Rogic%20Media');
  });
  it('rejects a deceptive external Facebook URL', () => {
    expect(() => facebookPageUrl('https://facebook.com.evil.test/a', '')).toThrow();
  });
  it('allows store creation without a Facebook link', () => {
    const d = emptyDraft(); d.name = 'Rogic Media'; d.packages = d.packages.map(p => ({ ...p, price: '100' }));
    expect(draftProblems(d)).toEqual([]);
  });
  it('copies caption, links and real store attribution in one string', () => {
    expect(adCopyText(' Shop today ', ['https://example.com', 'javascript:bad'], 'rogic-media')).toBe(`Shop today\nhttps://example.com\n\n---\nAd booked via AdSpace • Want to advertise on this Facebook page? Tap: ${publicStoreUrl('rogic-media')}`);
  });
  it('allocates 20 percent and preserves the exact total after rounding', () => {
    expect(estimatedShares(100000)).toEqual({ commission: 20000, partner: 80000 });
    const result = estimatedShares(101); expect(result.commission + result.partner).toBe(101);
  });
  it('keeps dual-role incoming jobs out of advertiser totals', () => {
    const rows = [{ owner_id: 'me', advertiser_id: 'other' }, { owner_id: 'other', advertiser_id: 'me' }];
    expect(scopedBookings(rows, 'me', 'advertiser')).toEqual([rows[1]]);
    expect(scopedBookings(rows, 'me', 'page_owner')).toEqual([rows[0]]);
  });
  it('sets the initial deadline to 48 hours without a date picker', () => {
    expect(initialBookingDeadline(Date.parse('2026-12-10T00:00:00Z'))).toBe('2026-12-12T00:00:00.000Z');
  });
});
