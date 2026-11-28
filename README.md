# Placement Tracker – Smart College Placement Management System

A full-stack MERN (MongoDB, Express.js, React, Node.js) campus recruitment and placement management platform built for students, Placement Officers (TPO), and Super Administrators.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React Icons, Recharts
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Express Validator, Helmet, CORS, Express Rate Limit
- **Database:** MongoDB & Mongoose ODM
- **Deployment Ready:** Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

---

## Key Features

### 1. Role-Based Access Control (`student`, `officer`, `super_admin`)
- **Student Portal:** Personalized dashboard, academic & technical profile management, private PDF resume upload/download, automatic drive eligibility checker with exact rejection reasons, one-click drive applications, timestamped visual application status timeline, placement announcements, in-app notifications, password change.
- **Placement Officer (TPO) Portal:** Dynamic analytics dashboard (6 live KPIs + 5 Recharts charts), Company Directory CRUD, Placement Drive CRUD, Student Directory with branch/CGPA/placed filters & CSV export, Application Management with status updates & remarks, Announcement broadcasting, secure student resume access.
- **Super Admin Portal:** System-wide analytics, Placement Officer & user management, College Department/Branch management, System Settings control, and Administrative Activity Audit Logs.

### 2. Security & Integrity
- Passwords hashed with `bcryptjs` (salt rounds: 12) and never returned in API responses.
- Authoritative backend eligibility re-verification on every `POST /api/applications/:driveId` request (blocks below-cutoff CGPA, ineligible branches, excess backlogs, expired deadlines, and duplicate applications).
- Private PDF resume storage (`backend/uploads/resumes/`) validated by MIME type, `.pdf` extension, file size limit, and `%PDF-` magic-byte header—never exposed over unauthenticated public URLs.
- Rate-limited `/api/auth/*` endpoints, `helmet` security headers, strict `cors`, and centralized error handling.

---

## Project Structure

```text
placement-tracker/
├── frontend/
│   ├── src/
│   │   ├── components/      # common/, charts/
│   │   ├── context/         # AuthContext, ToastContext, ThemeContext
│   │   ├── hooks/           # useDebounce
│   │   ├── layouts/         # PublicLayout, DashboardLayout
│   │   ├── pages/           # public/, student/, admin/, superadmin/
│   │   ├── services/        # Axios API client & domain modules
│   │   ├── utils/           # constants, formatters, validators
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vercel.json
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/              # env.js, db.js
│   ├── controllers/
│   ├── middleware/          # auth, validate, rateLimit, upload, error
│   ├── models/              # User, StudentProfile, Company, PlacementDrive, Application, Notification, Announcement, Department, ActivityLog, SystemSetting
│   ├── routes/
│   ├── services/            # eligibility, notification, audit, storage, csv
│   ├── tests/               # api.test.js (Node test runner)
│   ├── uploads/             # resumes/ (private), logos/
│   ├── utils/               # ApiError, asyncHandler, seed.js
│   ├── app.js
│   ├── server.js
│   ├── render.yaml
│   ├── .env.example
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## Local Development Setup

### 1. Configure Environment Variables

**Backend (`backend/.env`):**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/placement-tracker
USE_IN_MEMORY_DB=false
JWT_SECRET=replace_with_a_long_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
MAX_RESUME_SIZE_MB=5
```
> **Quick Local Demo Mode (No MongoDB Installed):** Set `USE_IN_MEMORY_DB=true` in `backend/.env` to boot an in-memory MongoDB instance pre-seeded with realistic demo data.

**Frontend (`frontend/.env`):**
```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Install Dependencies & Seed Database

*(On Windows PowerShell, use `npm.cmd` if script execution policy restricts `npm.ps1`.)*

```bash
# Backend
cd backend
npm install
npm run seed
npm run dev

# Frontend (in a new terminal)
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and Backend API at `http://localhost:5000/api`.

---

## Demo Accounts (Local Development Only)

After running `npm run seed` (or starting with `USE_IN_MEMORY_DB=true`):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@placementtracker.demo` | `Student@1234` |
| **Placement Officer (TPO)** | `officer@placementtracker.demo` | `Officer@1234` |
| **Super Admin** | `superadmin@placementtracker.demo` | `Admin@1234` |

*(Change or remove seeded accounts before deploying to production.)*

---

## API Documentation Summary

- **Auth (`/api/auth`)**
  - `POST /register` — Register a student account
  - `POST /login` — Authenticate and receive JWT
  - `GET /me` — Current user & profile *(Authenticated)*
  - `POST /logout` — Logout acknowledgement *(Authenticated)*
  - `PATCH /change-password` — Update password *(Authenticated)*
- **Students (`/api/students`)**
  - `GET /profile`, `PUT /profile` — View/update student profile *(Student)*
  - `POST /resume` — Upload/replace PDF resume *(Student)*
  - `GET /resume/:studentId` — Authorized PDF stream *(Owner Student / Officer / Super Admin)*
  - `GET /dashboard` — Student KPIs & eligible drives *(Student)*
  - `GET /`, `GET /export/csv`, `PATCH /:studentId/status` — Directory, CSV export, account status *(Officer / Super Admin)*
- **Companies (`/api/companies`)**
  - `GET /`, `GET /:id` — Directory & company details *(Authenticated)*
  - `POST /`, `PUT /:id`, `DELETE /:id` — Company CRUD *(Officer / Super Admin)*
- **Placement Drives (`/api/drives`)**
  - `GET /`, `GET /:id` — Drives list & details *(Authenticated)*
  - `GET /:id/eligibility` — Server-side eligibility evaluation *(Student)*
  - `POST /`, `PUT /:id`, `DELETE /:id` — Drive CRUD *(Officer / Super Admin)*
- **Applications (`/api/applications`)**
  - `POST /:driveId` — Apply to drive after backend eligibility check *(Student)*
  - `GET /my-applications` — Student application history & timeline *(Student)*
  - `GET /`, `PATCH /:id/status` — Manage applications & update status *(Officer / Super Admin)*
- **Notifications & Announcements**
  - `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
  - `GET /api/announcements`, `POST /api/announcements`, `DELETE /api/announcements/:id`
- **Analytics (`/api/analytics`)** *(Officer / Super Admin)*
  - `GET /overview`, `GET /department-wise`, `GET /company-wise`
- **Super Admin (`/api/admin`)** *(Super Admin)*
  - `GET /users`, `POST /users/officer`, `PATCH /users/:id/status`, `DELETE /users/:id`
  - `GET/POST /departments`, `PUT/DELETE /departments/:id`
  - `GET/PUT /settings`, `GET /activity-logs`

---

## Automated Testing

```bash
# Backend end-to-end REST API integration tests (7 suites)
cd backend
npm test

# Frontend production build verification
cd frontend
npm run build
```

---

## Deployment Guide

### 1. MongoDB Atlas Setup
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write access and whitelist Render's outbound IPs (or `0.0.0.0/0` with strong credentials).
3. Copy the connection string (`mongodb+srv://<user>:<password>@cluster.mongodb.net/placement-tracker`).

### 2. Backend Deployment on Render
1. Push this repository to GitHub.
2. Create a new **Web Service** on Render pointing to the `backend/` root directory (or use `backend/render.yaml`).
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Set environment variables in Render:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-atlas-connection-string>`
   - `JWT_SECRET=<strong-random-64-char-secret>`
   - `CLIENT_URL=<your-vercel-frontend-url>`
   - `USE_IN_MEMORY_DB=false`
4. Verify `GET https://<your-render-url>/api/health` returns `{"success":true,"status":"ok"}`.

### 3. Frontend Deployment on Vercel
1. Import the GitHub repository in Vercel and set the **Root Directory** to `frontend`.
2. Vercel auto-detects Vite (`npm run build`, output `dist/`), and `frontend/vercel.json` handles SPA client-side routing.
3. Add environment variable:
   - `VITE_API_URL=https://<your-render-url>/api`
4. Deploy and update Render's `CLIENT_URL` to your live Vercel domain.
