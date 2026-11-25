# AdSpace: guest access, store creation before sign-up, and phone-verified checkout

This replaces the earlier rule that advertisers sign up at checkout. Fixed prices stay (no counter-offers); "request changes" means requesting revisions to materials or details only.

## What changes for people using AdSpace

**Visitors** browse the home page, marketplace, stores and rate cards without any sign-in (already true; kept).

**Page owners**
- A visible **Create a Store** button in the header, home page and marketplace.
- The full store form works without an account: name, description, logo, social platforms and links, six fixed-price packages with descriptions, formats/requirements, available slots and audience details.
- The store link is generated from the name as they type (e.g. `/store/rogic-media`), checked for uniqueness, with a number added if taken. Shown with a preview; never typed by hand.
- The draft is kept on their device so nothing is lost.
- Clicking **Publish Store** asks them to sign in with Google, Apple or Facebook. After sign-in the store publishes automatically; the link is then permanent, even if the name changes later.
- Confirmation screen with the link, Copy Link, and Share (WhatsApp, Facebook, others).
- Owner dashboard: edit store and packages, prices, slots, see booking requests, accept/reject, approve materials or request revisions, completed bookings, earnings records, copy/share link.

**Advertisers (no account, no email, no social login)**
- Pick a package and send a **Request Booking** form: campaign/business name, campaign description, preferred date, caption, image/video uploads, links, instructions, notes. Materials can be added now or "submit later".
- After sending, they get a booking reference and a private tracking link.
- Owner accepts or rejects; advertiser adds outstanding materials or revisions through the private link; owner approves the current materials.
- Checkout opens only when the booking is accepted and current materials are approved. There they enter a phone number, receive a text code, verify it, then see the amount and manual payment instructions (Airtel Money, MTN MoMo, Zamtel Kwacha, bank). Payment is confirmed manually by AdSpace as today; no automatic collection claimed.
- **Track my bookings** page: enter phone, verify by text code, see reference, store, package, booking/payment/material status, scheduled date and proof of publication.

**Kept from before**: 15% AdSpace / 85% partner record, publishing proof (screenshot + live link) required to complete, full history of every submission and decision.

## Things you need to provide or confirm
1. **Text-message codes** need an SMS service (e.g. Twilio or Africa's Talking) with an account that can send to Zambian numbers. Until connected, the phone step is built but cannot send real codes.
2. **Facebook sign-in** needs your own Facebook developer app. Google and Apple can be switched on directly.
3. **Store photos** are stored privately (public storage is blocked by your workspace); images are served through short-lived links.

## Build order
1. Store creation flow, slug generation, draft saving, Google/Apple(/Facebook) sign-in on publish, public `/store/$slug` page, owner dashboard.
2. Guest booking request with uploads and private tracking link; owner review actions; revisions and history.
3. Phone verification at checkout and for booking tracking; gated manual checkout; payment verification, commission record, publishing proof.
4. Demo listings stay clearly marked; published stores appear alongside them in the marketplace.

## Technical details
- Tables: stores (unique permanent slug), packages, bookings (with secret access token, hashed), booking versions/materials, append-only events, phone verifications (hashed codes, expiry, attempt limits), payments (one per booking). Grants + RLS on all; guests never get direct table access.
- Guest actions go through public server functions that check the booking token; uploads use signed upload URLs scoped to that booking. Owner actions use authenticated server functions with ownership checks.
- Checkout eligibility reuses `src/lib/booking-rules.ts`, extended with "phone verified"; inputs are always read from saved records server-side.
- Slug function is pure and tested; uniqueness enforced by a database constraint.
- Tests: slug rules, checkout gating (acceptance alone fails, unapproved/revised materials fail, unverified phone fails), duplicate payment prevention, 15%/85% split.
