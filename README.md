# مول البنات — Mol El-banat

Next.js 16 e-commerce platform recreated from the original HTML design, with Supabase backend.

## Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS** + original design CSS
- **Supabase** (Database + Auth)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Supabase

Copy the example env file and add your credentials:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Enable Anonymous Sign-In

In Supabase Dashboard → **Authentication** → **Providers** → enable **Anonymous Sign-Ins**.

This allows cart and wishlist to work automatically for each visitor.

### 4. Run database migration

Open the Supabase SQL Editor and run:

```
supabase/migrations/001_initial_schema.sql
```

This creates all tables, RLS policies, and seed data matching the original HTML content.

Also run `supabase/migrations/002_fix_cart_wishlist_rls.sql` if you already applied migration 001.

### 5. Start development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Note:** The app works with fallback data before Supabase is configured. Once connected, all catalog data loads from your database.

## Pages

| Route | Description |
|-------|-------------|
| `/` | Home |
| `/categories` | All categories |
| `/shop?type=fashion` | Shop (fashion / cosmetics) |
| `/products/[slug]` | Product details |
| `/cart` | Shopping cart |
| `/checkout` | Checkout |
| `/wishlist` | Wishlist |
| `/profile` | User account |
| `/design-system` | Design system reference |

## Project Structure

```
src/
├── app/                  # App Router pages & server actions
├── components/
│   ├── layout/           # Navbar, Footer, MobileDrawer
│   ├── home/             # Hero, Newsletter
│   ├── products/         # ProductCard, ProductDetails
│   ├── categories/       # Category cards
│   ├── shop/             # Shop filters & layout
│   ├── cart/             # Cart client logic
│   ├── checkout/         # Checkout form
│   └── profile/          # Profile tabs
├── lib/
│   ├── supabase/         # Supabase clients
│   ├── data/             # Queries & fallback data
│   └── types/            # TypeScript types
supabase/
└── migrations/           # SQL migrations
```

## Database Schema

- `categories`, `subcategories` — product taxonomy
- `stores` — partner stores
- `products` — catalog with badges, ratings, flags
- `testimonials`, `hero_stats`, `promo_banners` — homepage content
- `newsletter_subscriptions` — email signups
- `profiles`, `addresses`, `orders`, `order_items` — user data
- `wishlist_items`, `cart_items` — per-user shopping state

## Original Design

The original HTML prototype is preserved at `mol-el-banat.html` for reference. All CSS, layout, spacing, colors, typography, and animations are carried over to `src/app/globals.css`.
