# PGConnect — Production PG & Room Rental Platform

Full-stack platform for public launch: seeker/owner subscriptions, Razorpay payments, contact unlock monetization, bookings, reviews, Socket.IO chat, Cloudinary uploads, Google Maps, and admin panel.

## Stack

| Layer | Technology |
|-------|------------|
| API | Node.js, Express, TypeScript, Mongoose |
| Frontend | Next.js 14, React, Tailwind CSS |
| Database | MongoDB |
| Payments | Razorpay (orders, subscriptions, webhooks, refunds) |
| Realtime | Socket.IO |
| Media | Cloudinary |
| Maps | Google Maps JavaScript API |

## Project structure

```
pg-platform/
├── backend/          # REST API + Socket.IO
├── frontend/         # Next.js web app (includes /admin)
├── package.json      # npm workspaces
└── README.md
```

## Quick start

### 1. Prerequisites

- Node.js 20+
- MongoDB 6+
- [Razorpay](https://dashboard.razorpay.com/) account (live or test)
- [Cloudinary](https://cloudinary.com/) account
- Google Maps API key (Maps JavaScript API enabled)

### 2. Install

```bash
cd pg-platform
npm install
```

### 3. Environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Edit `backend/.env` and `frontend/.env.local` with your credentials.

### 4. Razorpay plans (required for subscriptions)

In Razorpay Dashboard → **Subscriptions → Plans**, create monthly plans:

| Plan ID (notes) | Amount | Billing |
|-----------------|--------|---------|
| Seeker Starter | ₹99 | Monthly |
| Seeker Pro | ₹299 | Monthly |
| Seeker Premium Plus | ₹499 | Monthly |
| Owner Silver | ₹199 | Monthly |
| Owner Gold | ₹499 | Monthly |
| Owner Platinum | ₹999 | Monthly |

Copy each `plan_xxxxx` ID into `backend/.env`:

```
RAZORPAY_PLAN_SEEKER_STARTER=plan_...
RAZORPAY_PLAN_SEEKER_PRO=plan_...
...
```

### 5. Razorpay webhook

Point webhook URL to:

```
https://your-api-domain.com/api/payments/webhook
```

Events: `payment.captured`, `subscription.activated`, `subscription.charged`, `subscription.cancelled`.

Set `RAZORPAY_WEBHOOK_SECRET` from the dashboard.

### 6. Run

```bash
# Terminal 1 — API
npm run dev -w backend

# Terminal 2 — Web
npm run dev -w frontend
```

- Web: http://localhost:3000  
- API: http://localhost:5000  

### 7. Admin

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`. On first boot, an admin user is created automatically.

## Monetization

### Free trial (seekers)

- **3 free contact unlocks** on registration  
- Tracked in `Users.freeTrial` (used, remaining, expiry)  
- Default expiry: 90 days (`FREE_TRIAL_DAYS`)

### Seeker subscriptions

| Plan | Price | Unlocks |
|------|-------|---------|
| Starter | ₹99/mo | 15/month |
| Pro | ₹299/mo | Unlimited |
| Premium Plus | ₹499/mo | Unlimited + AI match badge, priority support |

### Owner subscriptions

| Plan | Price | Listings |
|------|-------|----------|
| Free | ₹0 | 1 |
| Silver | ₹199/mo | 10 |
| Gold | ₹499/mo | Unlimited + featured |
| Platinum | ₹999/mo | Unlimited + analytics dashboard |

### Contact unlock

Owner phone/WhatsApp are masked (`+91 XXXXXXX123`) until unlock. Flow: free trial → subscription quota → one-time Razorpay order (`CONTACT_UNLOCK_FEE_PAISE`, default ₹49).

### Bookings

Seekers schedule visits or reserve rooms; optional advance payment via Razorpay. Owners accept/reject. Commission: `BOOKING_COMMISSION_PERCENT` (default 5%).

### Revenue streams

Subscriptions, contact unlock fees, booking commission, featured listings, owner plans, advertisement slots (`Advertisement` collection + admin).

## Remote Search & Relocation Mode

Core feature for users moving cities before they arrive.

| URL | Feature |
|-----|---------|
| `/relocate` | Relocation hub |
| `/relocate/search` | Search rooms in any city + remote filters |
| `/relocate/assistant` | AI relocation assistant |
| `/relocate/map` | Map explorer (listings + landmarks) |
| `/relocate/compare` | Compare rent & livability across cities |
| `/relocate/checklist` | Documents, deposits, transport guide |
| `/relocate/cities/[city]` | City insights (rent, safety, areas) |

**API:** `GET /api/remote/search`, `POST /api/remote/smart-search`, `POST /api/remote/assistant`, `GET /api/remote/map`, `POST /api/remote/compare`, `GET /api/remote/checklist`

Smart search examples: *"Rooms in Noida under ₹8000"*, *"PG near Sector 62 Noida"*, *"PG near Infosys Pune"*.

Optional `OPENAI_API_KEY` enhances AI assistant responses.

## AI Room Match & Roommate Engine

| URL | Feature |
|-----|---------|
| `/ai-match` | Natural-language room search with % match scores + reasons |
| `/roommate` | Roommate profile + compatibility matching |

**API:** `POST /api/ai/match-rooms`, `GET /api/ai/recommendations`, `POST /api/ai/roommate-profile`, `GET /api/ai/roommate-matches`

Scores are **computed dynamically** from weighted factors (budget, location, semantic similarity, metro, food, safety, user behavior) — not hardcoded.

**Embeddings:** Set `EMBEDDING_PROVIDER=gemini` + `GEMINI_API_KEY` for Gemini embeddings, or `openai` + `OPENAI_API_KEY`. Default `local` uses deterministic hashing (works offline).

## API overview

| Route | Description |
|-------|-------------|
| `POST /api/auth/register` | Register (+ free trial) |
| `POST /api/contact-unlocks/unlock/:listingId` | Unlock or create order |
| `POST /api/payments/verify` | Verify Razorpay signature |
| `POST /api/payments/webhook` | Razorpay webhooks |
| `POST /api/payments/subscriptions/seeker` | Create seeker subscription |
| `GET /api/listings` | Search listings |
| `POST /api/bookings` | Create booking |
| `GET /api/admin/dashboard` | Admin stats |

## Database collections

Users, Listings, Subscriptions, Payments, Transactions, Bookings, Messages, Notifications, Reviews, Reports, ContactUnlocks, OwnerAnalytics, Advertisements.

## Production deployment

1. Set `NODE_ENV=production`  
2. Use HTTPS for API and webhook URL  
3. Set strong `JWT_SECRET` and Razorpay **live** keys  
4. Build: `npm run build`  
5. Start: `npm run start -w backend` and `npm run start -w frontend` (or deploy frontend to Vercel, API to Railway/Render/AWS)

## License

Proprietary — configure and deploy for your product.
