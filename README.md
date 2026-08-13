# Fly Kuber — Helicopter Pilgrimages

Full-stack booking platform: **React (TypeScript)** frontend + **Python FastAPI** backend + **PostgreSQL**.

## Screens

- Home, About, Packages, Contact
- Login, Register, Customer ID
- 4-step Booking wizard (Package → Travel → Traveller → Review) + Confirmation
- Dashboard, Track Bookings, Booking History, Profile

## Prerequisites

- Node.js 18+
- Python 3.11+
- Docker Desktop (for PostgreSQL)

## Quick start

### 1. Start PostgreSQL

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
copy .env.example .env
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

Seed data (packages, partners) runs automatically on first startup.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

- App: http://localhost:5173
- API docs: http://localhost:8000/docs

### 4. Admin stack (private — not for public domain)

Separate project folders share the same database as the public backend.

```bash
cd admin-backend
copy .env.example .env
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

```bash
cd admin-frontend
npm install
npm run dev
```

- Admin UI: http://localhost:5174
- Admin API docs: http://localhost:8001/docs
- Admin login comes from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in local `admin-backend/.env` (never commit `.env`)

Deploy admin behind VPN / private network / IP allowlist. Do not publish it on the marketing domain. See [admin-backend/README.md](admin-backend/README.md).

## Account access

Register with your real email — a verification OTP is sent to that inbox. After verifying, sign in with the same email and password.

SMTP must be configured in `backend/.env` for registration OTP delivery.

## API overview

| Endpoint | Description |
|----------|-------------|
| POST `/api/auth/register` | Register + get Customer ID |
| POST `/api/auth/login` | Login |
| GET `/api/packages` | List published packages |
| GET `/api/partners` | Partner logos |
| POST `/api/contact` | Contact form |
| POST `/api/bookings` | Create booking |
| GET `/api/bookings` | List/filter bookings |
| GET `/api/bookings/by-code/{code}` | Get booking by BK- code |
| PATCH `/api/bookings/by-code/{code}/status` | Customer cancel only (`cancelled`) |
| GET `/api/profile` | User profile |
| PUT `/api/profile` | Update profile |
