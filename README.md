# 🚌 Bus Ticket Management System

A full-stack bus ticket management platform built with **Laravel 11 + React 18**.

## 🚀 Quick Start

### Prerequisites
- PHP 8.2+, Composer
- Node.js 18+, npm
- MySQL 8 (via XAMPP or standalone)

---

### Step 1 — Start MySQL
Open **XAMPP Control Panel** → Start **MySQL**.

Then create the database:
```sql
-- In phpMyAdmin or MySQL client:
CREATE DATABASE bus_ticket_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

### Step 2 — Backend Setup
```bash
cd backend

# Run migrations + seed demo data
php artisan migrate --force
php artisan db:seed

# Start Laravel API server
php artisan serve
```
API will be at: http://localhost:8000

---

### Step 3 — Frontend Setup
```bash
cd frontend
npm run dev
```
Frontend will be at: http://localhost:5173

---

## 🔑 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| **Super Admin** | superadmin@busticket.com | password |
| **Admin** | admin@busticket.com | password |
| **Receptionist** | receptionist@busticket.com | password |
| **Passenger** | passenger@busticket.com | password |

---

## 🏗️ Architecture

```
bus-ticket-system/
├── backend/          # Laravel 11 REST API
│   ├── app/Models/          # 8 Eloquent models
│   ├── app/Http/Controllers/Api/  # 10 controllers
│   ├── database/migrations/ # 9 migrations
│   └── routes/api.php       # All API routes
└── frontend/         # React 18 + Vite SPA
    └── src/
        ├── pages/    # 15 page components
        ├── components/  # Sidebar, AppLayout, RoleGuard
        ├── contexts/    # AuthContext
        └── services/    # Axios API layer
```

## ✨ Features

- **Multi-role auth** — Super Admin, Admin, Receptionist, Passenger
- **Visual Seat Map** — Color-coded interactive grid with real-time availability
- **QR Code Boarding** — Unique single-use QR per ticket, webcam scanner
- **bKash & Card Payments** — Sandbox payment flows
- **Live GPS Tracking** — Leaflet.js map with simulated bus movement
- **Revenue Reports** — Line/bar charts with Chart.js
- **Trip P&L** — Per-trip expense tracking + profit/loss calculation
- **Cancellation Workflow** — Request → Admin Approve → Auto seat release
- **Email Notifications** — Ticket confirmation emails via Mailtrap

## 💳 Payment Testing

- **Card**: Use card number ending in `4242` (e.g., `4242424242424242`)
- **bKash**: Any phone number in sandbox mode

## 📧 Email Setup (Mailtrap)

1. Sign up at [mailtrap.io](https://mailtrap.io)
2. Get SMTP credentials from Inbox → Settings
3. Update `backend/.env`:
   ```
   MAIL_USERNAME=your_mailtrap_user
   MAIL_PASSWORD=your_mailtrap_password
   ```
