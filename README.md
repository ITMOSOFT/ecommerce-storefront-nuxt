# ITMOSOFT Nuxt Storefront — Phase 1

A headless Nuxt 3 storefront for the ITMOSOFT Laravel commerce backend. The storefront is a separate application and communicates with Laravel only through JSON APIs. It does not connect to the database, Redis or Laravel package internals.

## Included customer experience

- Responsive, animated landing page and product collection.
- Product detail with image gallery, active variants, price and stock availability.
- Persistent guest cart in browser local storage.
- Server-authoritative checkout quote for coupon, tax and shipping calculations.
- Guest checkout with COD and configured manual bank transfer.
- Order confirmation with snapshotted bank account instructions.
- Customer registration, sign-in, sign-out and order history.
- Customer order detail and shipment tracking links when available.
- Customer wishlists with add/remove controls on product cards and product details.
- Cart activity synchronization to Laravel for active/abandoned cart reporting.
- Product reviews gated by a delivered order and submitted for administrator moderation.
- Privacy-conscious analytics consent, page views and 30-second active visitor heartbeat.
- Session-scoped bearer token storage for customer API authentication.

## Stack

- Nuxt 3 / Vue 3 / TypeScript (`vue-tsc` and Node.js type definitions included)
- Tailwind CSS
- VueUse Motion
- Laravel 13 JSON API
- Laravel Sanctum personal access tokens for customer API authentication
- Existing ITMOSOFT checkout pricing, inventory and payment gateway services

## Start the Laravel API

Apply the backend patch to your current `ecommerce-admin-livewire` project. Back up the application first and preserve `.env`, `storage/`, database files and local-only uploads/configuration.

From the Laravel project root:

```bash
composer update laravel/sanctum --with-dependencies
php artisan optimize:clear
php artisan migrate
php artisan route:list --path=api/v1
```

Configure CORS in `.env`:

```dotenv
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

Start Laravel as usual, for example:

```bash
php artisan serve --host=0.0.0.0 --port=8000
```

The API endpoints are:

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/v1/storefront/config` | Public |
| GET | `/api/v1/products` | Public |
| GET | `/api/v1/products/{slug}` | Public |
| GET | `/api/v1/shipping-methods` | Public |
| GET | `/api/v1/payment-methods` | Public |
| POST | `/api/v1/checkout/quote` | Public, rate-limited |
| POST | `/api/v1/orders` | Guest or authenticated customer, rate-limited |
| POST | `/api/v1/auth/register` | Public, rate-limited |
| POST | `/api/v1/auth/login` | Public, rate-limited |
| GET | `/api/v1/auth/me` | Customer token |
| POST | `/api/v1/auth/logout` | Customer token |
| GET | `/api/v1/orders` | Customer token |
| GET | `/api/v1/orders/{orderNumber}` | Customer token, owner only |
| POST | `/api/v1/cart/signal` | Guest or customer, cart activity snapshot |
| GET | `/api/v1/wishlist` | Customer token |
| POST | `/api/v1/wishlist/items` | Customer token |
| DELETE | `/api/v1/wishlist/items/{productId}` | Customer token |
| GET | `/api/v1/reviews/eligibility/{productId}` | Customer token |
| POST | `/api/v1/reviews` | Customer token, delivered product only |

Checkout accepts product/variant IDs and quantities, then recalculates prices, discounts, tax, shipping, stock and payment availability on the Laravel server. The browser never submits authoritative totals. Order creation uses an `Idempotency-Key` UUID to prevent duplicate submissions. The browser generates the UUID with `crypto.randomUUID()` when available and falls back to `crypto.getRandomValues()` for local HTTP/LAN development origins where `randomUUID()` may be unavailable.

The API reuses the shared `StorefrontOrderService` for the API and legacy Livewire checkout so the two customer experiences do not maintain separate order-creation logic.

## Start Nuxt

From this directory:

```bash
cp .env.example .env
npm install
npm run typecheck
npm run dev
```

Open `http://localhost:3000`.

The default API URL is `http://127.0.0.1:8000/api/v1`. Change it in `.env` if Laravel is hosted elsewhere:

```dotenv
NUXT_PUBLIC_API_BASE=https://api.example.com/api/v1
NUXT_PUBLIC_ANALYTICS_BASE=https://api.example.com
```

For production, set `CORS_ALLOWED_ORIGINS` on Laravel to the exact Nuxt storefront origin. Do not use `*` for production origins.

## Analytics and live presence

The browser asks for optional analytics consent. Only after consent does it send page views and presence heartbeats to the existing first-party endpoints:

- `POST /analytics/page-view`
- `POST /analytics/engagement`
- `POST /analytics/presence/heartbeat`

The heartbeat runs every 30 seconds while the tab is visible. Laravel's analytics package applies its configured 120-second expiry. No raw IP address or payment details are sent by this storefront analytics client.

## Important implementation boundaries

- Guest cart contents are stored in the browser; the backend validates every product and variant again at quote/order time.
- Checkout totals are always calculated by Laravel's existing `CheckoutPricingService`.
- The store must have at least one active shipping method and a matching shipping zone/rate for the customer's destination.
- Bank transfer appears only when the store has configured an active bank account; account instructions are snapshotted onto the order payment and returned with the confirmation response.
- Customer API tokens expire after 12 hours and are stored in `sessionStorage` in this first iteration. This is a pragmatic cross-origin setup; a production deployment should enforce a strong CSP, keep dependencies patched, and consider a same-site HttpOnly cookie/BFF design if the storefront and API share a parent domain.
- Email verification, password reset, phone OTP, OAuth, address-book management, advanced search and multi-store domain resolution remain later phases. Wishlist, cart signals and delivered-order review submission are included in this integration increment.
- The current product API provides basic name/description search only. The dedicated search-engine integration is a later phase.

## Build and verification

```bash
npm run typecheck
npm run build
```

For Laravel:

```bash
php artisan test
```

The build environment used to assemble this package does not have Composer dependencies or Nuxt node modules installed, so Composer resolution, PHPUnit and Nuxt production build must be run in your local environment. PHP syntax checks and archive integrity are performed before delivery.


Checkout quote and order requests send the same stable `cart_session_key` UUID. The API uses it to isolate guest checkout rate limits per cart rather than per shared public IP.
