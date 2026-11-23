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

The shared account client is in `src/lib/auth.ts`; seller-only and admin-only API methods are isolated in `src/lib/seller-api.ts` and `src/lib/admin-api.ts` so administrative actions do not enter ordinary page bundles. The Next.js proxy is in `src/app/api/auth/[...path]/route.ts`. It forwards to these backend endpoints:

| Backend endpoint | Method | Frontend integration |
| --- | --- | --- |
| `/api/auth/register/` | POST | Buyer or seller registration |
| `/api/auth/login/` | POST | Email/password sign-in; tokens are removed from the response and set as HttpOnly cookies |
| `/api/auth/refresh/` | POST | Refresh access token from the refresh cookie; also retried once after a protected request returns 401 |
| `/api/auth/me/` | GET, PATCH | Load canonical profile/role and update allowed profile fields |
| `/api/auth/admin/sellers/pending/` | GET | List pending sellers |
| `/api/auth/admin/sellers/{user_id}/approve/` | POST | Approve a seller (UUID-safe route value; no request body) |
| `/api/auth/admin/sellers/{user_id}/status/` | POST | Activate/deactivate with `{ "is_active": true }` or `{ "is_active": false }` |
| `/api/auth/deliverers/` | POST | Create a deliverer for the authenticated seller |

Registration only offers `BUYER` and `SELLER`. A seller registration displays the pending-approval state and does not send the user to the seller portal. After sign-in, `/api/auth/me/` determines the destination: `/admin`, `/seller`, `/buyer`, or `/deliverer`. `/dashboard` forwards to that role destination. Admin and seller portal routes check the returned role in the UI; backend permissions remain authoritative.

API validation and authorization errors are shown in the join form. Configure `API_BASE_URL` for each environment and keep it out of `NEXT_PUBLIC_*` variables.

## Design

The public landing page uses the color tokens in `src/styles/theme.css`. Product cards intentionally remain in an animated loading state until the products endpoint is integrated.
