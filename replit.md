# LUNOTTE Crochet Boutique

A Kuwait-facing preview storefront for LUNOTTE’s handmade crochet bags and blankets, with a product catalogue, persistent shopping bag and server-validated checkout.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/lunotte-store run dev` — run the boutique web preview
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required server env: `DATABASE_URL` — Postgres connection string
- Optional message delivery env: `RESEND_API_KEY` — set through Replit Secrets, never committed

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/lunotte-store` — customer-facing shop preview.
- `artifacts/api-server/src/routes/lunotte.ts` and `src/lib/lunotte-store.ts` — shop API and checkout safeguards.
- `artifacts/api-server/src/data/lunotte-catalog.json` — catalogue, gallery URLs and editable draft prices.
- `artifacts/api-server/src/data/lunotte-settings.json` — explicit owner-controlled store, delivery, contact, COD and social settings.
- `lib/api-spec/openapi.yaml` — API contracts; regenerate clients and validation after changing it.
- `lib/db/src/schema/lunotte-orders.ts` — persistent COD order schema.
- `artifacts/mockup-sandbox` — earlier design preview; keep it intact unless the user requests a change there.

## Architecture decisions

- The storefront reads catalogue and availability from the API; the API validates prices, quantities and ordering eligibility.
- Bag prices are draft values in KWD fils until the owner approves them; blanket prices remain unset. Do not publish drafts as approved prices.
- Checkout and COD are opt-in. Keep ordering disabled until prices, delivery terms, service areas and payment choices are explicitly configured.
- Contact email delivery is opt-in. It requires the Resend secret, a verified sender and configured recipient; do not report a message as sent when delivery is unavailable.
- Online card/KNET checkout requires a real supported merchant gateway. Never imitate a successful payment.

## Product

The preview has nine crochet-bag designs and three crochet-blanket designs, product-specific colour galleries, a persistent bag, saved pieces, care information, FAQ, contact form and a responsive checkout preview. It distinguishes generated concepts and draft prices from confirmed stock and policies.

## User preferences

- Preserve the original four bag IDs, names, product photographs and colour choices when refining the catalogue.
- Keep the LUNOTTE visual identity and the earlier canvas/store preview; add the functional storefront without replacing that design artifact.
- Use the same reference model in bag lifestyle photos, cropped torso-level, with the whole bag prominent against soft warm-neutral studio lighting. Keep the six-view product gallery order consistent and never change bag construction between colours.
- The current approved campaign slogan is “Where Every Detail Matters.” The user-provided model photos are identity references, not product-gallery imagery.
- Do not invent final prices, blanket specifications, shipping/return promises or reviews.

## Gotchas

- Catalogue/settings are loaded from JSON when the API process starts. Restart the API after editing them.
- Store money values are integer fils (`KD 1.000` = `1000` fils); never use floating point for order totals.
- Unconfigured contact delivery, prices, shipping, store-open and payment settings intentionally disable live customer actions.
- Keep generated source images and contact sheets out of Git; `generated-artifacts/` is for temporary build/review outputs.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
