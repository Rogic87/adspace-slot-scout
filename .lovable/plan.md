# AdSpace: stores and complete booking requests

## Current application
- The homepage, marketplace filters, listing rate cards and How it works page are implemented using eight clearly marked demo listings.
- Each listing has six priced packages and Book buttons. These currently select a package and show a coming-next message; checkout is not implemented.
- There is no connected Lovable Cloud service, sign-in, partner dashboard, store management, durable booking history, file storage or payment processing yet.
- Preserve the existing marketplace, public browsing, design, rate cards and URLs. Keep demo listings clearly separate from published partner stores.

## Decisions before implementation
- **Campaign materials belong in the initial request.** This latest instruction replaces the attachment's separate, later material-submission step. Allow caption text, multiple image/graphic files, multiple videos and external links in any combination, with publishing instructions and additional notes. Advertisers may submit available materials first; incomplete materials never unlock checkout.
- **Term changes require clarification.** The existing fixed-price/no-negotiation rule conflicts with the new proposal actions. Until the user chooses, retain fixed terms and do not implement counter-offers. If changes are allowed, preserve each proposal and the advertiser's accept/decline response; invalidate prior approvals whenever relevant terms or materials change.
- **Profiles require an answer** before authentication implementation. Store authorization roles separately from profiles regardless of the profile choice.
- No payment gateway will be integrated. Retain manual mobile-money/bank payment verification and the 15% AdSpace / 85% partner split.

## Stage 1 — Accounts and secure storage
- After plan approval, enable Lovable Cloud for accounts, persistent records and uploads; obtain any required service approval.
- Keep browsing and public stores available without login. Require sign-in when submitting a request or creating a store, not when viewing a package or filling the request form.
- Add sign-in/sign-out and the approved profile setup. Enforce advertiser, partner and administrator permissions independently of the visible controls.
- Create private campaign storage accessible only to the advertiser, relevant page owner and authorized administrators. Public store images use separate storage.

## Stage 2 — Partner stores
- Add a prominent Create Store entry in the main navigation, marketplace and partner dashboard.
- Build store creation/editing for name, description, profile image, cover image, social pages, six package formats and prices.
- Provide preview, publish/unpublish, unique public store URL, copy link and social sharing.
- Ensure partners can access their unpublished stores while the public sees only published stores.

## Stage 3 — Initial booking and campaign submission
- Replace the current coming-next booking action with **Request Booking**, opening one comprehensive form.
- Include selected package and price, preferred publishing date, caption editor, image/graphic uploads, video uploads, repeatable external URLs, campaign/publishing instructions and additional notes.
- Allow one or multiple submission methods. Show selected files, upload progress, removal and validation errors; do not silently lose form input during sign-in or a failed upload.
- Submit package details and all available campaign materials as one durable request. Snapshot the requested package and price so later store edits do not silently alter it.
- Show a confirmation and request detail page. Deliver the same complete request, uploaded files, links and instructions to the page owner's dashboard.

## Stage 4 — Review, revisions and history
- Provide owner actions to accept/reject booking terms, approve submitted materials and request additional materials or revisions. Term-proposal controls depend on the pending rule choice.
- Keep booking acceptance and material approval separate: accepting a booking alone never enables payment.
- Let the advertiser edit and resubmit the original request when revisions are requested, keeping every previous version and review intact.
- Show a chronological history of requests, term decisions, any permitted proposals, uploads, resubmissions, material approvals and payment events with actor and timestamp.
- Use explicit workflow states: request submitted/pending owner response, terms agreed, awaiting materials, materials submitted, revision requested, materials approved, awaiting payment, paid, in progress, completed, rejected and cancelled. Add proposed-changes/awaiting-advertiser-response states only if permitted.
- Present outstanding requirements clearly rather than a misleading checkout action.

## Stage 5 — Gated manual checkout and publishing proof
- Unlock advertiser-only checkout only when both parties agree to the current terms, required materials are complete and the owner approves the current material version.
- Enforce the same eligibility checks when creating a payment record; disabled buttons alone are not protection.
- Do not create a payment transaction on booking acceptance or material approval. Prevent duplicate transactions for the same booking.
- Display the existing manual payment methods without claiming automated collection, escrow or payout splitting.
- Only authorized verification of successful payment marks a booking paid. Record the final agreed amount, 15% commission and 85% partner share using monetary-safe rounding.
- Notify the owner when the booking is paid and ready for fulfilment. Require screenshot and live URL publishing proof before completion; let the advertiser view that proof and status.

## Technical approach
- Keep TanStack Start and the existing demo-listing module/pure filters. Add persistent partner stores and bookings without rebuilding the application.
- Use authenticated server functions for private actions and protected dashboard routes. Enforce ownership, role permissions, approval transitions and payment eligibility server-side as well as in the interface.
- Use database tables for stores/pages/packages, bookings, material versions, review decisions, append-only history and payment records. Add explicit access grants and row-level security to every new table.
- Use atomic transitions and uniqueness constraints to prevent stale approvals, concurrent review overwrites and duplicate payment records.
- Each new content page receives its own title and sharing metadata. Update existing workflow wording to match request → review → materials approval → payment → publishing proof.

## Verification and delivery
- Test every checkout prerequisite independently: acceptance alone fails; missing materials fail; unapproved or revised materials fail; all current approvals succeed only for the advertiser.
- Test ownership boundaries, unpublished store access, permitted transitions, resubmission history, duplicate payment prevention, verified-payment-only paid status and the 15%/85% split.
- Exercise the full flow with separate signed-in advertiser and owner accounts: create/publish store → submit caption, files and links → request revision → resubmit → approve terms/materials → unlock manual checkout → verify payment → publish proof.
- Check mobile and desktop screens and rerun existing marketplace tests so current functionality remains intact.
- Deliver stages in order; update the task list after each verified stage. No application changes or service activation occur before plan approval.