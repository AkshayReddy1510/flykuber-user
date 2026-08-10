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

Copy `backend/.env.example` to `backend/.env` and configure SMTP before registration OTP will work. Never commit `.env`.

The admin application lives in a separate private repository: [flykuber-admin](https://github.com/AkshayReddy1510/flykuber-admin).

## Account access

Register with your real email — a verification OTP is sent to that inbox. After verifying, sign in with the same email and password.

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
