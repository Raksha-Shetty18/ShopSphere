# ShopSphere E-Commerce Application

ShopSphere is a simple, premium, and fully-featured full-stack E-Commerce Web Application built with **Next.js (App Router)** and **Prisma ORM**. The project is designed with a small, clean, and non-overengineered codebase, making it easy to run, modify, and deploy, while maintaining a stunning and highly polished modern UI.

---

## 🚀 Live Demo & Deployment
*   **Live Web Application**: [https://jrdy42z8dk18882mhsjrkblq.ewr.prisma.build](https://jrdy42z8dk18882mhsjrkblq.ewr.prisma.build)
*   **Hosting Platform**: **Prisma Compute** (Serverless Next.js container environment)
*   **Database**: **Prisma Postgres** (Serverless PostgreSQL database instance)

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

## ☁️ Production Deployment (Prisma Compute & Prisma Postgres)

The application is deployed in production using the **Prisma Platform (Compute & Postgres)**. Below are the steps to redeploy or configure:

### 1. Authenticate with Prisma CLI
Run the login command in your terminal to authenticate with the platform:
```bash
npx @prisma/cli@latest auth login
```

### 2. Configure Database & Project
Create a serverless database instance on the platform:
```bash
npx @prisma/cli@latest database create main --branch main
```

Add your environment variables to the project scope:
```bash
npx @prisma/cli@latest project env add DATABASE_URL="postgres://..." --role production
npx @prisma/cli@latest project env add JWT_SECRET="your_jwt_secret" --role production
```

### 3. Deploy App Code
Next.js projects must compile in standalone output mode for serverless hosting. Ensure `output: "standalone"` is enabled in your `next.config.ts`.
Then deploy the code:
```bash
npx @prisma/cli@latest app deploy --prod --yes
```

---

## 📈 Future Improvements

*   **Real Payments**: Integrate Stripe or Razorpay API checkout webhooks.
*   **Admin File Uploads**: Support direct drag-and-drop image uploads via Cloudinary or Vercel Blob instead of requiring raw URLs.
*   **Interactive Reviews**: Support customer product reviews and star rating submissions stored in the database.
*   **Search Pagination**: Implement infinite scroll or paginated grid pages for catalogs containing hundreds of items.
