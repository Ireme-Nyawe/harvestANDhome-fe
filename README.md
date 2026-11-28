# Harvest & Home

Harvest & Home is a farm-produce marketplace that connects local growers with buyers. This academic project was initially assigned in class as **Farm Produce Marketplace**. Visitors can explore the catalog, sellers can manage their produce and orders, and buyers can shop and track purchases. Admin and delivery workflows support marketplace operations.

> **Live demo:** [https://harvest-home.vercel.app](https://harvest-home.vercel.app)

## Demo accounts

- **Seller demo:** `seller1@example.com` / `seller123`
- **Buyer:** Please create a buyer account through the app to try the buyer shopping and order flow.
- **Admin:** Contact the project maintainer for admin credentials to explore the full admin experience.

Use the seller credentials for the demo only. Do not use demo credentials for real or sensitive accounts.

## Features

- Public storefront with home, about, browse, and contact pages.
- Product catalog with product details, categories, seller information, pricing, stock, and images.
- Persistent cart that is available before sign-in; checkout requires an account.
- Buyer, seller, deliverer, and admin portals with role-specific dashboards.
- Seller tools for products, harvests, orders, deliverers, and sales.
- Admin tools for products, categories, sellers, and buyers.
- Order and delivery status tracking, including delivery and buyer receipt confirmation.
- Responsive layouts, theme toggle, and in-app notifications.

## Architecture

This repository contains the web frontend. It is built with **Next.js 16 App Router**, **React 19**, **TypeScript**, and **Tailwind CSS 4**. Marketplace data, account management, authorization, order validation, and persistence are provided by a separate backend service in the [harvestANDhome-be repository](https://github.com/Ireme-Nyawe/harvestANDhome-be).

### Request and account flow

1. The browser calls same-origin Next.js API routes under `/api/auth/*` or `/api/backend/*`.
2. The Next.js route handlers proxy requests to the configured backend. The browser does not call the backend directly.
3. Authentication tokens are stored in `HttpOnly`, `SameSite=Lax` cookies; production cookies are marked `Secure`.
4. The frontend loads the signed-in profile from `/api/auth/me/` and routes users to the appropriate portal. Backend permissions remain authoritative.

Key frontend areas:

| Path | Purpose |
| --- | --- |
| `src/app/` | App Router pages, route groups, and API proxy handlers |
| `src/components/features/` | Storefront, marketplace, checkout, and portal features |
| `src/components/layout/` | Shared site and dashboard layouts, theme, and notifications |
| `src/components/ui/` | Reusable interface components |
| `src/context/` | Authentication and cart state |
| `src/services/` | Typed authentication, marketplace, seller, and admin API clients |
| `src/lib/` | Shared API, product, currency, and utility helpers |
| `src/types/` | TypeScript models for authentication and marketplace data |

### Main routes

| Route | Description |
| --- | --- |
| `/` | Redirects to `/home` |
| `/home`, `/about`, `/browse`, `/contact` | Public storefront pages |
| `/product/{id}` | Product details |
| `/cart` | Shopping cart and checkout |
| `/join` | Sign in or create a buyer/seller account |
| `/dashboard` | Redirects to the signed-in user's role portal |
| `/admin` | Admin overview and management sections |
| `/seller` | Seller overview and management sections |
| `/buyer` | Buyer overview, browsing, cart, and orders |
| `/deliverer` | Deliverer overview and delivery tasks |

Route groups in `src/app/` organize pages by experience without changing their public URLs.

## Getting started

### Prerequisites

- Node.js and npm
- Access to a compatible backend service for account and marketplace features

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Create a root-level `.env.local` file and configure the backend origin:

```env
API_BASE_URL=http://localhost:8000
```

Set `API_BASE_URL` to the backend origin only (do not append `/api/auth`). It is server-only and must not be exposed through a `NEXT_PUBLIC_*` variable. The backend must be reachable from the Next.js server.

For production, configure `API_BASE_URL` in the frontend deployment environment. The backend also needs server-side Supabase storage settings for product image uploads:

```env
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_STORAGE_BUCKET=...
```

These `SUPABASE_*` values belong in the **backend's** environment, not this frontend's `.env.local`. Use a secret/service-role key only on the server. The configured storage bucket must exist and be public because the storefront displays public image URLs.

## Using the application

1. Browse the public catalog at `/browse` or start from `/home`; open a product to see its details.
2. Add items to the cart. The cart is saved in browser local storage and can be used before signing in.
3. Sign in or create an account at `/join`. Registration supports buyer and seller accounts.
4. Buyers can complete checkout after signing in. The cart supports products from one seller at a time; checkout checks current prices and stock.
5. Sellers can manage their catalog, harvests, orders, deliverers, and sales from the seller portal. New seller accounts may require admin approval before seller access is enabled.
6. Deliverers can review assigned deliveries and update their delivery workflow. Orders are completed after delivery and buyer receipt are both confirmed.
7. Admins can manage marketplace products and categories, review sellers, and view users. Contact the project maintainer for admin access.

Sellers and deliverers can also shop. The backend handles authorization and validates marketplace and order operations.

## Backend integration

The frontend uses same-origin proxy routes to forward requests to the backend:

- `/api/auth/*` handles account requests.
- `/api/backend/*` handles marketplace requests.

The account client is in `src/lib/api.ts` and `src/services/auth.service.ts`; role-specific clients are in `src/services/seller.service.ts` and `src/services/admin.service.ts`. Marketplace requests use `src/services/marketplace.service.ts`.

The integration includes registration and login, profile lookup and updates, token refresh, seller approval/status operations, user and deliverer management, and marketplace APIs. Login responses do not expose tokens to browser JavaScript. Protected requests may retry once after refreshing an expired access token.

The browser communicates with the same-origin frontend proxy, so the backend does not need to enable browser CORS for this setup. If the frontend is changed to call the backend directly, configure CORS for the specific local and deployed frontend origins; do not use wildcard origins with credentials.

The cart can be restored after sign-in. Checkout sends the buyer's registered phone number. Stock is deducted when delivery is assigned and restored if delivery is rejected. The backend remains responsible for enforcing these rules.

## Development commands

```bash
npm run dev    # Start the development server
npm run lint   # Run ESLint
npm run build  # Build for production
npm run start  # Serve the production build
```

## Design and shared UI

Theme color tokens are defined in `src/styles/theme.css`. Public storefront pages use the shared site header and footer; signed-in portals use a collapsible dashboard shell with role-specific navigation. Shared layout and UI elements live in `src/components/layout/` and `src/components/ui/`.

## Author

**By:** [Jean Pierre AKIMANA(InOnO)]
