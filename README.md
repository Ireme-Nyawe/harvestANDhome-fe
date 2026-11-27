This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Account integration

Set the backend origin in the repository-root `.env.local` before using account features:

```env
API_BASE_URL=http://localhost:8000
```

`API_BASE_URL` is server-only and should contain the backend origin, not `/api/auth`. The Next.js app forwards account requests through its same-origin `/api/auth/*` routes. This keeps JWTs in `HttpOnly`, `SameSite=Lax` cookies instead of exposing them to browser JavaScript. Production cookies are marked `Secure`.

The backend must be reachable by the Next.js server. Because the browser talks to the same-origin Next.js proxy, Django CORS does not need to allow the browser for this setup. If frontend code is later changed to call Django directly, allow the deployed frontend origin and local development origin in Django CORS settings; never use wildcard origins with credentials.

The shared account client is in `src/lib/api.ts` and `src/services/auth.service.ts`; seller-only and admin-only methods are isolated in `src/services/seller.service.ts` and `src/services/admin.service.ts`. The account proxy is `src/app/api/auth/[...path]/route.ts`. Marketplace requests use the same HttpOnly session through `src/app/api/backend/[...path]/route.ts` and the typed `src/services/marketplace.service.ts`. Models are in `src/types/`.

| Backend endpoint | Method | Frontend integration |
| --- | --- | --- |
| `/api/auth/register/` | POST | Buyer or seller registration |
| `/api/auth/login/` | POST | Email/password sign-in; tokens are removed from the response and set as HttpOnly cookies |
| `/api/auth/refresh/` | POST | Refresh access token from the refresh cookie; also retried once after a protected request returns 401 |
| `/api/auth/me/` | GET, PATCH | Load canonical profile/role and update allowed profile fields |
| `/api/auth/admin/sellers/pending/` | GET | List pending sellers |
| `/api/auth/admin/sellers/{user_id}/approve/` | POST | Approve a seller (UUID-safe route value; no request body) |
| `/api/auth/admin/sellers/{user_id}/status/` | POST | Toggle active/inactive; no request body |
| `/api/auth/admin/users/` | GET | List buyers and sellers with deliverers nested under sellers |
| `/api/auth/deliverers/` | GET, POST | List the signed-in seller's deliverers or create one |

Registration only offers `BUYER` and `SELLER`. A seller registration displays the pending-approval state and does not send the user to the seller portal. After sign-in, `/api/auth/me/` determines the destination: `/admin`, `/seller`, `/buyer`, or `/deliverer`. `/dashboard` forwards to that role destination. Role-specific routes are organized in Next.js route groups under `src/app/`; groups do not change the URLs. Admin and seller portal routes check the returned role in the UI; backend permissions remain authoritative.

The public catalog uses product/category APIs. Sellers manage their own products, harvests, orders, deliverers, and sales. Admins can manage products and select an active seller as the owner. Product images are uploaded individually and appended to the product image list; dashboard thumbnails can be removed by image index. Configure `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET` in the backend environment for image storage. The key must be a server-side Supabase secret/service-role key, not a publishable key. The configured bucket must exist and be public because the storefront displays its public object URLs.

The storefront product cards link to `/product/{id}`, which presents the product gallery, description, seller, price, and stock. The cart at `/cart` is available before sign-in and is stored in browser local storage. It accepts items from one seller at a time; sign-in is required to place an order, and returning from sign-in restores the cart. Buyers, sellers, and deliverers can shop. Checkout verifies current product prices and stock, and the backend records the buyer's registered phone number. Each order belongs to one seller; stock is deducted when delivery is assigned and restored if delivery is rejected. Orders become completed after delivery and buyer receipt are both confirmed. All authorization and order validation remain enforced by the backend.

Configure `API_BASE_URL` for each environment and keep it out of `NEXT_PUBLIC_*` variables.

## Design

The public pages are available at `/home`, `/about`, `/browse`, and `/contact`; `/` redirects to `/home`. The pages use the color tokens in `src/styles/theme.css`. Shared layout and UI components are in `src/components/layout/` and `src/components/ui/`; domain-specific pieces are in `src/components/features/`. Signed-in portals use a separate collapsible sidebar shell with a theme toggle; public pages retain their navigation and offer a dashboard link for signed-in users. Dashboard sidebar entries navigate to their own routes: admin overview/products/categories/sellers/buyers; seller overview/products/harvests/orders/deliverers/sales; buyer overview/browse/cart/orders; deliverer overview/deliveries. Sellers and deliverers also have dashboard routes for browsing, cart, and purchase history. Overview charts are derived from role-scoped order/delivery data without a separate charting dependency. The browse and home product cards load catalog data and support adding items to the persistent cart.
