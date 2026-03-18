# ⚡ AssetHub — Cyberpunk Digital Marketplace

> A full-stack digital asset marketplace with neon cyberpunk aesthetics. Buy, sell, upload, and trade digital assets including images, game assets, templates, and files.

![AssetHub Banner](https://placeholder.com/1200x400)

---

## 🌐 Live Stack

| Layer       | Tech                          |
|-------------|-------------------------------|
| Frontend    | React 18 + Vite               |
| Styling     | Tailwind CSS (custom neon theme) + Framer Motion |
| Backend/DB  | Supabase (PostgreSQL + RLS)   |
| Storage     | Supabase Storage              |
| Auth        | Supabase Auth (Email + Google OAuth) |
| Charts      | Recharts                      |
| File Upload | react-dropzone                |
| Deployment  | Vercel / Netlify              |

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd assethub
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In **SQL Editor**, run the entire contents of `supabase-schema.sql`
3. In **Authentication → Providers**, enable **Google** OAuth:
   - Add your Google Client ID and Secret from [console.cloud.google.com](https://console.cloud.google.com)
   - Set Redirect URL: `https://your-project.supabase.co/auth/v1/callback`
4. In **Storage**, verify the `assets` and `thumbnails` buckets were created (or create them manually as public buckets)

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_APP_URL=http://localhost:5173
```

Find your keys in: **Supabase Dashboard → Settings → API**

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 📁 Project Structure

```
assethub/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Layout.jsx       # Root layout wrapper
│   │   │   ├── Navbar.jsx       # Top navigation with auth state
│   │   │   └── Footer.jsx       # Site footer
│   │   ├── marketplace/
│   │   │   └── AssetCard.jsx    # Asset grid card with hover actions
│   │   └── ui/
│   │       ├── StarRating.jsx   # Interactive star rating
│   │       └── Skeleton.jsx     # Loading skeleton components
│   ├── hooks/
│   │   └── useAuth.jsx          # Auth context & provider
│   ├── lib/
│   │   └── supabase.js          # All DB/storage/auth helpers
│   ├── pages/
│   │   ├── HomePage.jsx         # Landing with hero, categories, featured
│   │   ├── MarketplacePage.jsx  # Browse with filters, search, infinite scroll
│   │   ├── AssetPage.jsx        # Asset detail, buy/download, reviews, trades
│   │   ├── AuthPage.jsx         # Login/Signup + Google OAuth
│   │   ├── AuthCallback.jsx     # OAuth redirect handler
│   │   ├── UploadPage.jsx       # Drag & drop asset upload form
│   │   ├── DashboardPage.jsx    # User dashboard (stats, assets, purchases, trades)
│   │   ├── ProfilePage.jsx      # Public profile + user's asset listing
│   │   └── CartPage.jsx         # Shopping cart & checkout
│   ├── styles/
│   │   └── globals.css          # Tailwind + custom cyberpunk CSS
│   ├── App.jsx                  # Router setup + toaster
│   └── main.jsx                 # React root
├── supabase-schema.sql          # Full DB schema with RLS policies
├── tailwind.config.js           # Neon color palette + animations
├── vite.config.js
├── .env.example
└── package.json
```

---

## 🎨 Design System

### Color Palette

| Name   | Hex       | Usage                    |
|--------|-----------|--------------------------|
| BG     | `#04040d` | Main background          |
| Panel  | `#0a0a1a` | Cards, panels            |
| Purple | `#b44fff` | Primary accent, CTA      |
| Cyan   | `#00f5ff` | Secondary, info          |
| Pink   | `#ff2d8a` | Danger, wishlist         |
| Blue   | `#2563ff` | Gradient middle          |
| Yellow | `#ffd700` | Prices, ratings          |

### CSS Classes

```css
/* Glow text effects */
.glow-purple   .glow-cyan   .glow-pink

/* Glass panels */
.glass         .glass-card

/* Neon buttons */
.btn-neon .btn-purple     /* outlined purple */
.btn-neon .btn-cyan       /* outlined cyan   */
.btn-neon .btn-pink       /* outlined pink   */
.btn-neon .btn-solid-purple /* filled purple */

/* Gradient text */
.gradient-text            /* purple→blue→cyan */
.gradient-text-pink       /* pink→purple→cyan */

/* Cyberpunk background */
.cyber-bg                 /* dark + grid lines */

/* Animated gradient border */
.animated-border
```

### Fonts

- **Display**: `Orbitron` — headings, logos, labels
- **Body**: `Rajdhani` — paragraphs, UI text
- **Mono**: `Share Tech Mono` — code, badges, stats

---

## 🗄️ Database Schema

### Tables

- **profiles** — user accounts (linked to `auth.users`)
- **assets** — uploaded digital assets
- **purchases** — transaction records
- **trades** — peer-to-peer trade requests
- **reviews** — ratings + comments per asset
- **wishlists** — user asset favorites
- **cart_items** — shopping cart

All tables use **Row Level Security (RLS)** — users can only read/modify their own records where appropriate.

---

## 🔐 Authentication

**Email/Password** — standard Supabase auth with email verification

**Google OAuth** — requires setup in:
1. [Google Cloud Console](https://console.cloud.google.com) → Create OAuth credentials
2. Supabase Dashboard → Auth → Providers → Google

The `AuthCallback` page (`/auth/callback`) handles the OAuth redirect.

A database trigger (`on_auth_user_created`) automatically creates a `profiles` row for every new user, including OAuth signups.

---

## 📦 Features

| Feature               | Status |
|-----------------------|--------|
| Email auth            | ✅     |
| Google OAuth          | ✅     |
| Asset upload (drag & drop) | ✅ |
| Image thumbnail       | ✅     |
| Marketplace browse    | ✅     |
| Search & filter       | ✅     |
| Infinite scroll       | ✅     |
| Asset detail page     | ✅     |
| Free asset download   | ✅     |
| Cart system           | ✅     |
| Purchase tracking     | ✅     |
| Trade system          | ✅     |
| Reviews & ratings     | ✅     |
| Seller dashboard      | ✅     |
| Wishlist              | ✅     |
| Profile page          | ✅     |
| Dark mode             | ✅ (default) |
| Mobile responsive     | ✅     |
| Skeleton loaders      | ✅     |
| Toast notifications   | ✅     |
| Stripe payments       | 🔧 (test mode setup required) |

---

## 💳 Stripe Integration (Optional)

To enable paid asset purchases:

1. Install Stripe: `npm install @stripe/stripe-js`
2. Add `VITE_STRIPE_PUBLISHABLE_KEY` to `.env`
3. Set up a backend (Supabase Edge Function or separate server) for `POST /create-checkout-session`
4. Replace the checkout handler in `CartPage.jsx`

Example Supabase Edge Function for Stripe is available in `/supabase/functions/` (add manually).

---

## 🚢 Deployment

### Vercel (Recommended)

```bash
npm run build
# Push to GitHub, connect repo in Vercel dashboard
# Add env vars in Vercel project settings
```

### Netlify

```bash
npm run build
# Drag /dist folder to Netlify dashboard
# Or connect GitHub repo
```

Make sure to set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your deployment environment variables.

---

## 🛡️ Security Notes

- All Supabase tables use RLS — no data is exposed without explicit policies
- File uploads are validated for size limits (50MB assets, 5MB thumbnails)
- Auth-protected routes redirect to `/auth` if unauthenticated
- OAuth tokens are handled entirely by Supabase — no manual token storage
- File downloads go through Supabase public storage URLs

---

## 📝 License

MIT — free to use and modify for personal and commercial projects.
