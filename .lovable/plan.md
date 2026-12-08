# Separate AdSpace dashboards

## Confirmed direction

Build separate Advertiser and Page Owner dashboards in the existing AdSpace application. Keep payments manual: no checkout, new payment requests, automatic payouts, wallet collection or payment-required booking restrictions. Preserve historical payment records and existing public store links.

Use the existing deep green and copper identity, warm off-white surfaces, Bricolage Grotesque and Manrope, with mobile-first navigation and minimal animation.

## Current foundation

The current dashboard is store-focused and displays bookings through one shared listing function. That function relies on participant access rules rather than explicitly separating advertiser and owner views. Account functions already read separate user roles and support enrollment as advertiser or page owner. Booking actions already cover proposals, material revisions, scheduling, evidence, advertiser confirmation and manual refund decisions.

The current payment-read policy permits owners to read their booking payments, but not advertisers. Historical transaction access needs an explicit participant policy if it is exposed directly in either dashboard.

## Implementation order

### 1. Role-aware access and navigation

- Keep `/dashboard` as the compatible account entry point, directing users to the appropriate dashboard.
- Add distinct advertiser and page-owner dashboard areas, each protected by authenticated role checks on both page loading and private data operations.
- Redirect registration and sign-in to the appropriate area while preserving pending booking submissions and store creation.
- Let accounts with both roles switch dashboards. Provide a deliberate onboarding action to add the other business role through the existing enrollment flow; never allow users to assign themselves administrator privileges.
- Preserve guest browsing and public stores without sign-in.

### 2. Shared dashboard structure

- Add desktop sidebar navigation and compact mobile navigation with clear active sections.
- Share notification counts, account settings, sign-out, and loading, empty and error states.
- Add editable name and bio settings using permitted profile fields; account-security changes use the existing authentication service, not profile writes.
- Keep search, status filters and pagination in the URL so views remain shareable and survive navigation.

### 3. Advertiser dashboard

- Overview: total, pending, accepted, active and completed bookings, plus clearly labeled booked campaign value—not a claim of money spent.
- My Bookings: advertiser-only records, searched by campaign, store or reference and filtered using actual lifecycle states.
- Show store/page, package, request date, agreed publication deadline, amount and status, with access to complete booking details and materials.
- My Campaigns: active and completed campaigns derived from the same booking records rather than a duplicate campaign table.
- Reuse booking details for accepting or declining proposals, revising materials, tracking evidence, confirming fulfilment and requesting manual refund review.
- Transactions: historical payment records only, with a clear explanation that current payments are arranged outside AdSpace. No Pay button or invented paid status.

### 4. Page Owner dashboard

- Overview: stores, incoming requests, accepted bookings, active jobs and completed jobs, plus gross booking value.
- My Stores: existing stores with Create, Edit, View, Copy Link and publication controls, preserving store URLs and existing editing capabilities for images, descriptions, social links and rate cards.
- Booking Requests: owner-only records, advertiser information, materials and instructions, with existing accept, reject, propose-change and material-request actions.
- Active Jobs: accepted/scheduled/overdue/published work as appropriate; progression depends on agreed terms and approved materials, never payment.
- Publication evidence requires the live post URL, screenshot and actual publication time. Completion remains advertiser confirmation or authorized administrator resolution, not unilateral owner completion.
- Completed Jobs: completed campaigns with evidence and history.
- Earnings: label 15% AdSpace / 85% partner calculations as estimated shares of booking value. Separate these estimates from any verified historical payments. Do not display available balance, completed payouts or payout settings without real supporting records and an enabled payout service.

### 5. Notifications and access protection

- Reuse native notifications for genuine booking, material, proposal, publication, completion and dispute events; no payment-required or payout notifications at launch.
- Connect notification links to the correct booking and refresh role-specific lists and summary totals after actions.
- Verify private notification delivery and unread controls with two accounts.
- Scope every dashboard query explicitly to the authenticated advertiser or owner, in addition to row-level security. Dual-role users must not see incoming bookings in their advertiser totals or outgoing bookings in their owner totals.
- Update historical payment read access only as needed for booking participants, with no new payment write access.
- Restrict profile editing to intended fields; verify users cannot change suspension or assign protected roles.

### 6. Verification and delivery

- Add tests for role routing, dual-role separation, lifecycle grouping, financial estimates and manual-payment invariants.
- Test guest browsing, advertiser submission with preserved drafts/files, owner notification and review, proposals, revisions, approved scheduling, publication evidence, advertiser confirmation and manual dispute requests.
- Test another account cannot read private bookings, attachments, notifications or financial history, or perform unauthorized actions.
- Verify desktop and mobile layouts, navigation, search/filter behaviour, empty states, errors, settings and sign-out in the running app.
- Resolve build errors and run the relevant tests. Report what was exercised, any external blockers and anything still unverified; do not claim real payments or payouts occurred.

## Technical details

- Use existing TanStack routes, authenticated server functions, Lovable Cloud data and storage, and existing transactional booking functions.
- Add shared dashboard layout/navigation and focused presentation modules. Keep business status grouping, summary calculations and dashboard destination rules in testable pure helpers.
- Use role-specific, user-keyed queries with bounded pagination and server-derived summary totals, avoiding totals calculated from a truncated list.
- Reuse bookings, stores, user roles, profiles, notifications and historical payment tables. No duplicate dashboard, campaign, wallet or payout tables.
- Verify grants, policies and function authorization before any narrowly scoped security migration. Keep schema changes additive and preserve historical data.
- Keep legacy `/dashboard` links functional and update booking return navigation to respect the current dashboard role.

## Scope boundaries

This plan covers the two dashboards and the shared account, booking, notification and store-management connections they need. It does not reintroduce Ontech checkout, collect-and-disburse, automatic refunds, Meta OAuth or an unrelated marketplace redesign. External manual payments cannot be confirmed by AdSpace without verified records and must not be presented as settled earnings.
