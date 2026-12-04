<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
- Public marketplace data lives in src/lib/listings.ts as clearly-marked demo data until partner listings move to the database; filters are pure functions so they can run on DB rows later.
- Keep checkout eligibility in a shared pure rules module using current terms/material version approvals; server handlers must derive its inputs from persisted records to prevent stale or forged approvals.
- Guest bookings use hashed capability tokens kept out of owner-visible tables and URL queries; browser tracking carries the token in the fragment so it is not sent as an HTTP referrer.
- Booking transitions, slot reservations, payment claims and confirmations use service-only transactional database functions; row locks and a unique active-payment index prevent stale approvals and duplicate charges.
- Ontech calls use the linked connector gateway server-side; webhook verification accepts the provider's documented signed Python and JavaScript representations and records nonces durably before acknowledging an event.
- Phone verification fails closed when SMS delivery is not authorized; never issue fake codes or create advertiser auth accounts as a workaround.
