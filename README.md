# Kiln · Two storefronts, one inventory service

A Next.js and Turborepo example with a storefront, an inventory editor and a shared fixture service. Follow a stock change across two apps and see how a checkout handles an out-of-date basket.

![Kiln storefront](docs/storefront.png)

## Run locally

Use Node 24 and pnpm 10.26.2. From the workspace root run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [Ember](http://127.0.0.1:3100/ember) and [Juniper](http://127.0.0.1:3100/juniper). Both sell the Arc vessel at different prices. The fixture service runs on port 3102.

## Try a stale checkout

Add the [Ember vessel](http://127.0.0.1:3100/ember/products/arc) to the bag. Open the [inventory editor](http://127.0.0.1:3101/inventory/arc?studio=ember) in another tab, set quantity to zero and save. Place the demo order from the original tab. Expect a stock warning, then refresh to see Sold out. Juniper retains its own inventory. Use `pnpm reset` while the service is running, clear the basket and refresh.

## Code tour

- [Inventory service](apps/fixture/src/store.ts) scopes items and cached views by studio and product.
- [Contracts](packages/contracts/src/index.ts) define validation, request handling and query keys.
- [Editor hooks](apps/admin/app/inventory/_common/hooks.ts) update the detail cache and invalidate affected queries after a successful mutation.
- [Shared UI](packages/ui/src/elements.tsx) supplies the dialog, price formatter and controls for both apps.

See the [inventory decision](docs/adr/001-inventory.md). Run `pnpm storybook` for component examples on port 6006.

## Verify

```sh
pnpm check
pnpm build:storybook
pnpm exec playwright install --with-deps chromium webkit
pnpm test:e2e
```

The check runs formatting, lint, type checks, Vitest and the production build. Stop development servers before the browser tests. Playwright starts the built apps, resets inventory and exercises server HTML with JavaScript disabled, stale checkout and a keyboard-controlled mobile sheet.

All data lives in a local process. The sample has no real authentication, persistent orders or payment service. No open-source license has been assigned.
