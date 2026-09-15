# Arman Storefront Operations and Deployment

## Operating modes

The storefront keeps two independent commerce sources. **Shopify mode** reads products and carts through the Shopify Storefront API and sends the customer to Shopify-hosted checkout. **Personal mode** reads the separate local catalog and categories from the application database, stores personal orders in `personal_orders`, and never changes Shopify products or orders. The owner chooses the public mode from `/admin`.

## Owner dashboard

Open `/admin` and sign in with the owner account. The protected dashboard supports selecting Shopify or Personal mode, creating and removing personal categories, creating and editing personal products, controlling visibility and inventory, and updating personal-order status. Regular visitors cannot access owner mutations. Shopify catalog administration remains separate and is intentionally not coupled to the local dashboard because no Shopify Admin credential is required for the personal workflow.

## Manus hosting

The project is already configured for the managed full-stack runtime. The published domain is `armanstore-kvqzhkrj.manus.space`. Keep the server environment variables injected by the project settings, including the existing Shopify Storefront variables, database connection, OAuth values, and session secret. Claim the connected Shopify store in project settings before using Shopify mode for a live business.

## Vercel or Netlify

This project uses an Express server, tRPC procedures, OAuth callbacks, database access, and Shopify server-side calls. Vercel and Netlify do not run this full server entry point unchanged as a static upload. To use either provider, add a provider-specific serverless adapter for `server/_core/index.ts`, configure every required environment variable in that provider, and ensure the OAuth callback URL points to the deployed domain. Do not expose `SHOPIFY_STOREFRONT_API_ACCESS_TOKEN`, `DATABASE_URL`, `JWT_SECRET`, or other server secrets as client-side variables. The current Manus deployment is the ready-to-use option; an external deployment should be treated as a separate adapter project rather than a replacement for this working deployment.

## GitHub workflow

The private source repository is `https://github.com/mdarman018/arman-shopify-storefront`. The hosted project is configured with the versioned `.githooks/post-commit` hook and `scripts/sync-to-github.sh`: after a hosted project commit, the tracked source is mirrored to the canonical clone, committed as `sync: hosted WebDev checkpoint <commit>`, and pushed to `main`. The sync excludes `.project-config.json`, `.manus-logs`, build output, dependencies, and environment files, and it can be bypassed for maintenance commits with `GITHUB_SYNC_SKIP=1`. Do not commit `.env` files or injected credentials.
