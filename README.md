# RentManager — Rent & Utility Management System

A full-stack **Rent & Electricity Management** web application (with PWA support) built using **React + TypeScript (Vite)**, **NestJS**, and **MongoDB (Mongoose)**.

---

## Features

### Admin Portal
- **Authentication**: One-time initial admin setup and JWT-protected admin dashboard.
- **Rooms Management**: Track room numbers, floors, base monthly rent, electricity rate per unit, and occupancy status (`VACANT` / `OCCUPIED`).
- **Tenants Management**: Assign tenants to rooms, set custom billing cycle dates (`1–31`), record opening meter reading & photo, upload KYC documents, and handle move-outs.
- **Billing & Balance Carry-Forward**:
  - Auto-prefills base rent, unit rate, previous meter reading & photo, and previous month's remaining balance or advance credit.
  - Supports extra charges/deductions line items, meter reset handling, and live payable calculation.
  - Filter bills by **Bill #**, **Tenant**, **Room**, **Status** (`UNPAID`, `PARTIAL`, `PAID`), **Billing Month**, or **Date Range**.
- **Payments Ledger**: Record partial, full, or advance payments (`UPI`, `CASH`, `BANK_TRANSFER`) with reference notes and automatic balance carry-forward.
- **PDF Receipts & Sharing**:
  - Generate A4 PDF receipts (`pdfkit`) with property address, calculation formula, embedded previous/current meter photos, and global payment QR code.
  - One-click **Copy Share Link** and **WhatsApp** share.
- **Automated Reminders**: Daily scheduled cron (`@Cron('0 9 * * *')`) via Nodemailer for meter reading reminders and overdue bill alerts, plus manual trigger from the Dashboard.
- **Property & Payment Settings**: Read-only view-first settings for house address, owner contact, global payment QR code, UPI ID, currency symbol, and reminder email.

### Tenant Portal & Public Receipts
- **Public Shareable Receipt (`/bill/:shareToken`)**: Read-only digital receipt with full calculation breakdown, clickable full-screen meter photos, PDF download, night/day mode toggle, and payment QR code (hidden once paid).
- **Tenant Portal (`/tenant`)**: 2-step OTP (2FA) login via registered email or phone number. Tenants can view only their own tenancy details and filterable billing history.
- **PWA Support**: Includes `manifest.webmanifest`, service worker (`sw.js`), and an in-app install prompt banner.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, React Router, TanStack Query, React Hook Form, Yup, Axios, Lucide Icons
- **Backend**: NestJS 11, Mongoose (MongoDB), Passport JWT, `@nestjs/schedule`, Nodemailer, PDFKit, Multer, `class-validator`

---

## Project Structure

```text
rentManagment/
├── backend/                # NestJS API, Mongoose schemas, PDF & cron jobs
│   ├── src/
│   │   ├── auth/           # Admin JWT auth & Tenant 2FA OTP auth
│   │   ├── rooms/          # Room CRUD & occupancy
│   │   ├── tenants/        # Tenant CRUD & move-out
│   │   ├── bills/          # Billing engine & balance carry-forward
│   │   ├── payments/       # Payment ledger
│   │   ├── pdf/            # A4 PDF receipt generator (pdfkit)
│   │   ├── public/         # Unauthenticated receipt & PDF endpoints
│   │   ├── tenant-portal/  # Tenant-scoped billing history API
│   │   ├── notifications/  # Daily email reminder cron & Nodemailer
│   │   ├── settings/       # Property & global QR settings
│   │   ├── uploads/        # Image upload & static serving
│   │   └── dashboard/      # Summary metrics & upcoming readings
│   └── .env.example
├── frontend/               # React + Vite + PWA
│   ├── public/             # favicon.svg, manifest.webmanifest, sw.js
│   ├── src/
│   │   ├── app/            # Router & providers
│   │   ├── pages/          # Lazy-loaded route pages
│   │   ├── features/       # Feature views & colocated styles
│   │   ├── widgets/        # AdminLayout sidebar & navigation
│   │   ├── entities/       # API clients, React Query hooks, models, schemas
│   │   └── shared/         # Common UI components, theme tokens, utils, locales
│   └── .env.example
└── .gitignore
```

---

## Local Setup

### Prerequisites
- Node.js 20+
- MongoDB (local or MongoDB Atlas)

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```
Configure `MONGODB_URI`, `JWT_SECRET`, and `SMTP_*` (optional, for Gmail SMTP reminders & OTP emails) in `backend/.env`.

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`:
- **Admin Portal**: `http://localhost:5173/`
- **Tenant Portal (OTP Login)**: `http://localhost:5173/tenant`
- **Public Receipt**: `http://localhost:5173/bill/<shareToken>`

---

## Verification Commands

```bash
# Backend
cd backend
npm run build
npm test

# Frontend
cd frontend
npx tsc --noEmit
npm run build
npm run lint
```

---

## Deployment (Free Tier)

1. **Database**: Create a free M0 cluster on **MongoDB Atlas**.
2. **Backend**: Deploy `backend/` on **Render.com** (`npm install && npm run build` → `node dist/main.js`).
3. **Frontend**: Deploy `frontend/` on **Vercel** (`npm run build`, output `dist`, with `VITE_API_BASE_URL` and `VITE_ASSET_BASE_URL` pointing to your Render backend URL).
