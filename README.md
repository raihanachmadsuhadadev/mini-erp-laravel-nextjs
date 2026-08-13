# OpsDesk — Inventory & Procurement Mini ERP

OpsDesk is an advanced fullstack portfolio Mini Project demonstrating a Laravel REST API integrated with a responsive Next.js operations dashboard. It focuses deliberately on inventory and procurement workflow rather than claiming to be a full enterprise ERP.

## Features

- Secure Admin Login with Laravel Sanctum SPA sessions
- Operational Dashboard
- Inventory and Supplier Management
- Purchase Order Workflow
- Transactional Purchase Receiving
- Manual Stock Adjustments
- Immutable Stock Movement History
- Search, Filtering, and Pagination
- Responsive Admin Dashboard
- Backend and Frontend Automated Tests

## Business Workflow

```text
Supplier → Draft Purchase Order → Ordered → Received
                                      ↓          ↓
                                  Cancelled   Inventory Stock Increased
                                                  ↓
                                       Stock Movement Recorded
                                                  ↓
                                         Dashboard Updated

Draft → Cancelled
```

Received and cancelled orders are terminal. Receiving is atomic: all item stocks and movement records succeed together or all changes roll back.

## Architecture

```text
Next.js Dashboard
       ↓
Laravel REST API
       ↓
Services / Business Rules
       ↓
PostgreSQL

Browser → Next.js → Sanctum CSRF + Session Cookie → Laravel Protected API
```

## Tech Stack

- Backend: PHP 8.4, Laravel 13, PostgreSQL, Sanctum 4
- Frontend: Next.js 16, React 19, TypeScript 5, Tailwind CSS 4, shadcn/ui
- Data/forms: TanStack Query 5, React Hook Form 7, Zod 3, Axios 1
- Testing: PHPUnit 12, Laravel Pint, Vitest 4, Testing Library

## Database Design

The six business tables are `suppliers`, `items`, `purchase_orders`, `purchase_order_items`, and `stock_movements`, plus Laravel's `users` table. Suppliers own purchase orders; purchase orders contain line items; item lines and immutable stock movements reference inventory items. Database restrictions protect referenced suppliers and items.

Low-stock state is computed from `current_stock <= minimum_stock`. Stock can change only through purchase receiving or controlled manual adjustment, with before/after quantities recorded in every movement.

## API Overview

All business routes use `/api/v1` and are protected by `auth:sanctum` except login.

- Auth: login, logout, me
- Dashboard: summary and recent operations
- Items: CRUD and stock adjustment
- Suppliers: CRUD
- Purchase Orders: CRUD, order, receive, cancel
- Stock Movements: read-only paginated ledger

Authentication uses first-party SPA session cookies. The browser first requests `/sanctum/csrf-cookie`; no bearer token is stored in the frontend. Frontend and backend must use matching stateful hostnames—use `localhost` consistently during local development.

## Purchase Order Lifecycle

```text
draft → ordered → received
   └→ cancelled
ordered → cancelled
```

Only drafts may be edited. The server calculates line totals, subtotal, and `PO-YYYY-0001` style numbers. Receiving locks rows in a database transaction, increases stock, and creates purchase receipt movements.

## Project Structure

```text
mini-erp-laravel-nextjs/
├── backend/       Laravel API, services, migrations, seeders, tests
├── frontend/      Next.js App Router dashboard and component tests
├── screenshots/   Portfolio screenshot targets
└── README.md
```

## Getting Started

Backend:

```powershell
cd backend
composer install
Copy-Item .env.example .env
php artisan key:generate
# Configure the opsdesk_erp PostgreSQL database in .env
php artisan migrate:fresh --seed
php artisan serve --host=localhost --port=8000
```

Frontend:

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Demo credentials are intended for local development only: `admin@example.com` / `password`.

## Testing

```powershell
cd backend
php artisan test
vendor/bin/pint --test

cd ../frontend
npm run lint
npm run typecheck
npm test
npm run build
```

Latest verified results: 32 backend tests with 94 assertions, and 12 frontend tests across three files. Backend tests use isolated SQLite in-memory; application runtime remains PostgreSQL. Frontend tests mock the API layer.

## Screenshots

### Login

![Login](./screenshots/login.png)

### Dashboard

![Dashboard](./screenshots/dashboard.png)

### Inventory

![Inventory](./screenshots/inventory.png)

### Purchase Order

![Purchase Order](./screenshots/purchase-order.png)

### Stock Movements

![Stock Movements](./screenshots/stock-movements.png)

Screenshots are intentionally pending until PostgreSQL is configured and the real seeded application can be reviewed.

## Limitations

This focused Mini ERP intentionally excludes multi-tenancy, complex roles, payments, accounting, sales, multi-warehouse operations, partial receiving, exports, notifications, and deployment automation.
