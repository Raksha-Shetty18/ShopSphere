# ShopSphere E-Commerce Application

ShopSphere is a simple, premium, and fully-featured full-stack E-Commerce Web Application built with **Next.js (App Router)** and **Prisma ORM**. The project is designed with a small, clean, and non-overengineered codebase, making it easy to run, modify, and deploy, while maintaining a stunning and highly polished modern UI.

---

## 🚀 Live Demo & Deployment Readiness

ShopSphere is structured to be deployed instantly on platforms like **Vercel** or **Render**, using **SQLite** for zero-configuration local development and seamlessly connecting to a serverless **PostgreSQL** database (like Supabase or Neon) in production.

---

## 🛠️ Technology Stack

1.  **Frontend & Backend**: **Next.js (App Router with TypeScript)**.
    *   Unified routes for both pages and Server-side API endpoints (`app/api/*`).
2.  **Database**: **Prisma ORM with SQLite (Local) & PostgreSQL (Production)**.
    *   No local database server installation required to get started. Swaps to PostgreSQL on production with one string replacement.
3.  **Styling**: **Vanilla CSS Modules** (`*.module.css`).
    *   Fast, scoped modular styles without bulky CSS dependencies. Includes custom scrollbars, skeletons, and native on-hover overlays.
4.  **Authentication**: **JWT stored in HTTP-Only, Secure Cookies**.
    *   Self-contained cookie-based session verification (uses `jose` for Serverless/Edge function compatibility).
5.  **Animations**: **Modern CSS `@starting-style` & `transition-behavior`**.
    *   Lightweight, native entry/exit animations on modals, toasts, and dropdowns.

---

## ✨ Features

### Customer Experience (USER Role)
*   **Modern Home Page**: Hero banner, value features, interactive category selector.
*   **Unified Product Catalog**: Real-time searching, category selection, price range filtering, stock availability filter, and price/date sorting.
*   **Product Detail View (Modal)**: View details, verify real-time stock levels, adjust quantity counters, and browse related items.
*   **Wishlist System**: Save products for later, highlight cards, and move wishlisted items directly to the shopping cart.
*   **Interactive Shopping Cart**: Adjust quantities, see live subtotal and shipping calculators, and proceed to checkout.
*   **Smooth Checkout Form**: Collect delivery details and select Cash on Delivery (COD) or Demo Payment method.
*   **Transaction-Safe Checkout**: Server-side transaction checks stock levels, locks prices, deducts inventory, records items, and clears the cart.
*   **Interactive Order Tracking Timeline**: Visual timeline tracing stages: `Placed` → `Confirmed` → `Processing` → `Shipped` → `Out for Delivery` → `Delivered`.

### Administrator Experience (ADMIN Role)
*   **Dashboard Stats**: Metric cards displaying Total Revenue, Total Orders, Pending Orders, Total Users, and Total Products.
*   **Sales Bar Chart**: A custom, CSS-only responsive bar chart visualizing daily sales and order volumes.
*   **Products Database CRUD**: Add, edit, or delete listings, and update stock directly via an overlay form.
*   **Orders Log & Status Controls**: View all system transactions and update order tracking stages via inline drop-downs.

---

## 🔐 Demo Credentials

Use the following pre-seeded credentials to test the application locally or in production:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator (ADMIN)** | `admin@shopsphere.com` | `admin123` |
| **Customer (USER)** | `user@shopsphere.com` | `user123` |

---

## 📂 Project Structure

```text
shopsphere/
├── app/
│   ├── layout.tsx            # Global Layout, Font loading (Outfit), Toasts
│   ├── globals.css           # CSS design system variables & animations
│   ├── page.tsx              # Storefront Home Page (Filters & grids)
│   ├── auth/                 # Sign-in/Sign-up unified page
│   ├── cart/                 # Cart listing and summary calculations
│   ├── wishlist/             # Bookmarked items page
│   ├── checkout/             # Address forms & payment methods
│   ├── orders/               # Customer order history & tracking timeline
│   ├── admin/                # Admin Panel (Stats, CRUD products, Orders log)
│   └── api/                  # Unified server API route handlers
│       ├── auth/             # Login, Register, Logout, Me APIs
│       ├── products/         # Main catalog CRUD APIs (admin-guarded)
│       ├── cart/             # Cart session CRUD endpoints
│       ├── wishlist/         # Wishlist toggling APIs
│       └── admin/            # Admin stats & overall order logs
├── components/               # Reusable UI widgets
│   ├── Navbar.tsx            # Header menu, cart badges, & session toggles
│   ├── Toast.tsx             # Floating notification alert system
│   └── ProductModal.tsx      # Detailed product view & related items
├── lib/
│   ├── db.ts                 # Prisma Client singleton with dynamic database adapter
│   └── auth.ts               # Password hashing & JWT helper utilities
├── prisma/
│   ├── schema.prisma         # Database models
│   ├── seed.ts               # 15+ realistic items across 5 categories
│   └── dev.db                # Auto-generated local SQLite file
├── .env.example              # Template environment file
├── prisma.config.ts          # Prisma 7 configuration file
├── package.json
└── README.md
```

---

## 💻 Local Setup & Installation

Follow these steps to run ShopSphere locally:

### 1. Clone & Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Keep the default variables. `DATABASE_URL` is pre-configured to point to a local SQLite file:
`DATABASE_URL="file:./dev.db"`

### 3. Initialize & Seed Database
This command synchronizes the Prisma schema with the local SQLite file and runs the database seed script to populate products and default users:
```bash
npx prisma db push
npx prisma db seed
```

### 4. Run Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## ☁️ Deployment Instructions (SQLite to PostgreSQL)

When deploying to production, follow these steps to connect a cloud PostgreSQL database:

### 1. Get a Cloud PostgreSQL Database
Get a free database connection string from **Supabase** or **Neon**.

### 2. Update the Prisma Schema Provider
Open `prisma/schema.prisma` and change the database provider from `sqlite` to `postgresql`:
```prisma
datasource db {
  provider = "postgresql"
}
```

### 3. Deploy to Vercel
1. Push your repository to GitHub.
2. Link the repository in the **Vercel Dashboard**.
3. Add the following **Environment Variables** in Vercel:
   *   `DATABASE_URL`: `postgresql://your-username:your-password@your-host:5432/your-db?sslmode=require`
   *   `JWT_SECRET`: `your_custom_long_jwt_secret_string`
   *   `PORT`: `3000`
   *   `NODE_ENV`: `production`
4. Set the **Build Command** override to run database migrations and compile client classes before building:
   `npx prisma db push && npm run build`
5. Click **Deploy**. Vercel will build the Next.js pages and launch the app online!

---

## 📈 Future Improvements

*   **Real Payments**: Integrate Stripe or Razorpay API checkout webhooks.
*   **Admin File Uploads**: Support direct drag-and-drop image uploads via Cloudinary or Vercel Blob instead of requiring raw URLs.
*   **Interactive Reviews**: Support customer product reviews and star rating submissions stored in the database.
*   **Search Pagination**: Implement infinite scroll or paginated grid pages for catalogs containing hundreds of items.
