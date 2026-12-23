# KrishiHaat — Backend

Express + MongoDB + TypeScript API for KrishiHaat. Organized in four simple layers per feature: **Routes → Controllers → Services → Models** inside `src/modules/`.

## Modules

| Module | Folder | Responsibility |
| --- | --- | --- |
| Auth | `src/modules/auth`, `src/lib/auth.ts` | BetterAuth email/password + Google, JWT exchange endpoint |
| User | `src/modules/user` | Profile (`/api/me`), demo seed data (`POST /api/seed`) |
| Crop | `src/modules/crop` | Master crop CRUD |
| Batch | `src/modules/batch` | Harvest batch CRUD, server-side search/filter/sort/pagination, operator stats |
| Order | `src/modules/order` | Pre-order creation + order stats |
| Payment | `src/modules/payment` | SSLCommerz init/validation/callbacks, atomic no-oversell reservation, revenue aggregation |
| AI | `src/modules/ai` | Gemini harvest assistant and batch description generator |

## Collections

Exactly five MongoDB collections are used: `user` (BetterAuth with role/phone/district/address/farmName/isVerified additional fields), `crops`, `batches`, `orders`, `payments`.

## Setup

```bash
npm install
cp .env.example .env
# fill in MONGODB_URI, JWT_SECRET, BETTER_AUTH_SECRET, STORE_ID, STORE_PASSWORD, GEMINI_API_KEY
npm run dev
```

Seed demo data with `POST http://localhost:5000/api/seed` (add `?force=true` to reset).

Demo logins: `admin@krishihaat.com` / `Admin@123`, `operator@krishihaat.com` / `Operator@123`, `buyer@krishihaat.com` / `Buyer@123`. Operators must be verified by an admin before posting batches.

## Security & deployment

- `verifyToken` reads the short-lived JWT from `Authorization: Bearer <token>`, then loads the current role and `isVerified` from MongoDB. `verifyUser`, `verifyOperator`, `verifyVerifiedOperator`, and `verifyAdmin` guard role-specific routes.
- Gemini key and SSLCommerz credentials are server-only in `.env`; add deployed frontend origin to `CLIENT_URL` and BetterAuth `trustedOrigins`, and set `SERVER_URL` to the deployed backend for payment callback URLs.
- Payment callbacks validate `val_id`, amount, and `tran_id` with SSLCommerz, and reserve kg with a conditional atomic `Batch.findOneAndUpdate` so batches cannot be oversold.
