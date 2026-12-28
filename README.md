# Kotw online shop (core build, not yet run or tested)

## Architecture
    Customer -> Next.js storefront -> POST /api/orders -> PostgreSQL (PENDING_REVIEW)
                                                              |
    Admin /admin/orders -- Approve --> SourceAdapter.forwardOrder
                                         |-- success -> FORWARDED
                                         '-- failure -> ACTION_REQUIRED -> copy, submit by hand
    JSON import -> importProducts -> PostgreSQL

## Folders
    prisma/schema.prisma   src/lib (db, pricing, shopbase)   src/components
    src/app (home, products/[slug], admin/orders, api)   src/middleware.ts

## Setup
    cp .env.example .env
    npm install
    npx prisma db push
    npm run dev

Products import as hidden. Set `active` to true in `npx prisma studio`.
Vercel: connect the repo, use a hosted PostgreSQL, add the env variables, run `npx prisma db push` once.

## Before going live
- Get written permission from ShopBase BD for automation and image reuse; ask for an API.
- Never bypass a CAPTCHA.
- Strong ADMIN_PASSWORD, HTTPS only, .env never committed.
- Rate-limit /api/orders and /admin logins.
- Phone-confirm COD orders before forwarding.
- Set up database backups, privacy and return policy pages.
- Test one full order, including a failed forward.

## Not built yet
Listing search/filters, checkout page, order tracking, dashboard totals, product manager,
settings page, import/sync screen, cron, queue worker, Playwright automation, NextAuth
(browser login is used for now), bKash/Nagad, Docker.
