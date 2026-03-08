# E-Commerce Frontend

Production Next.js 14 App Router frontend for the ShopHub e-commerce platform.

## 🚀 Quick Start

```bash
npm install
cp .env.local.example .env.local
# Edit .env.local with your values
npm run dev
# Opens at http://localhost:3000
```

## 📁 Structure

```
src/
├── app/
│   ├── (auth)/          # Login, Register, Forgot Password
│   ├── (customer)/      # Home, Products, Cart, Checkout, Orders, Account
│   ├── (seller)/        # Seller Dashboard, Products, Orders
│   └── (admin)/         # Admin Dashboard, Users, Categories, Products, Orders, Disputes
├── components/
│   ├── ui/              # Button, Input, Card, Badge, Dialog, Dropdown, Toaster...
│   ├── layout/          # Navbar, Footer
│   ├── product/         # ProductCard, ProductGrid, ProductDetail, ProductFilters, ReviewList
│   ├── cart/            # CartDrawer
│   ├── dashboard/       # StatCard, RevenueChart
│   └── shared/          # HeroSection
├── store/               # auth.store.ts, cart.store.ts (Zustand)
├── lib/                 # api.ts (Axios), seller-api.ts, utils.ts
├── hooks/               # use-auth.ts, use-toast.ts
└── types/               # index.ts
```

## 🔐 User Flows

| Role | Entry | Features |
|------|-------|---------|
| Customer | `/login` → `/` | Browse, search, cart, checkout, orders, wishlist |
| Seller | `/login` → `/seller/dashboard` | Products CRUD, order management, analytics |
| Admin | `/login` → `/admin/dashboard` | Platform KPIs, user management, moderation, disputes |

## 🧩 Key Pages

- `/` — Hero, category grid, featured products
- `/products` — Filterable product catalog with sidebar
- `/products/[slug]` — Product detail with variant selection
- `/cart` — Full cart page
- `/checkout` — Multi-step address → review → place order
- `/orders` — Order history list
- `/orders/[id]` — Order detail with status tracker
- `/account` — Customer profile
- `/seller/dashboard` — KPI stats + revenue chart
- `/seller/products` — Product management table
- `/seller/orders` — Order fulfillment with ship dialog
- `/admin/dashboard` — Platform metrics
- `/admin/users` — User management with ban/activate
- `/admin/products` — Product approval queue
- `/admin/categories` — Category tree management
- `/admin/orders` — All platform orders
- `/admin/disputes` — Dispute resolution

## 📦 Tech Stack

- **Next.js 14** App Router (SSR/SSG/Client Components)
- **TypeScript** strict mode
- **Tailwind CSS** + custom design system
- **Zustand** — auth + cart state
- **React Query** — server state & caching
- **React Hook Form + Zod** — form validation
- **Recharts** — revenue charts
- **Radix UI** — accessible primitives
- **Axios** — API client with token refresh interceptor
