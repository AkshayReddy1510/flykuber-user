# Fly Kuber User App — Environment Setup

Share this guide with anyone who needs to run the **public user application** (`frontend` + `backend`).

Repo: [flykuber-user](https://github.com/AkshayReddy1510/flykuber-user)

## Prerequisites

- Node.js 18+
- Python 3.11+
- Docker Desktop (for PostgreSQL)

## Frontend `.env`

The user frontend does **not** require a `.env` file for local development.

API calls use `baseURL: '/api'`, and Vite proxies `/api` to the backend (`http://localhost:8000`).

## Backend `.env`

### 1. Create the file

```bash
cd backend
copy .env.example .env
```

On macOS/Linux:

```bash
cd backend
cp .env.example .env
```

### 2. Edit values

Open `backend/.env` and fill in secrets. **Never commit `.env`.** Only `.env.example` belongs in git.

Set real SMTP credentials and notification addresses **only** in your local `.env`.

### 3. Variable reference

| Variable | Required | Example / default | Description |
|----------|----------|-------------------|-------------|
| `DATABASE_URL` | Yes | `postgresql://USER:PASSWORD@localhost:5432/flykuber` | Postgres connection string (match your local `docker-compose.yml`) |
| `SECRET_KEY` | Yes | `CHANGE_ME` | JWT / app secret. **Change for any shared or production use** |
| `CORS_ORIGINS` | Yes | `http://localhost:5173` | Allowed frontend origin(s), comma-separated if multiple |
| `SMTP_HOST` | Yes (for OTP/email) | `smtp.example.com` | SMTP server host |
| `SMTP_PORT` | Yes | `587` | SMTP port |
| `SMTP_USERNAME` | Yes | *(empty in example)* | SMTP login user — set in local `.env` |
| `SMTP_PASSWORD` | Yes (for real email) | *(empty in example)* | SMTP secret — set in local `.env` |
| `SMTP_FROM_EMAIL` | Yes | *(empty in example)* | From address — set in local `.env` |
| `SMTP_FROM_NAME` | Yes | `Fly Kuber` | From display name |
| `SMTP_USE_TLS` | Yes | `true` | Use STARTTLS |
| `SALES_EMAIL` | Yes | *(empty in example)* | Sales notification target — set in local `.env` |
| `RESERVATION_EMAIL` | Yes | *(empty in example)* | Reservations notification target — set in local `.env` |
| `ADMIN_EMAIL` | Yes | *(empty in example)* | Admin notification target — set in local `.env` |
| `OTP_EXPIRE_MINUTES` | Yes | `10` | Registration OTP lifetime |
| `OTP_MAX_ATTEMPTS` | Yes | `5` | Max OTP verify attempts |
| `OTP_RESEND_COOLDOWN_SECONDS` | Yes | `60` | Wait time before OTP resend |
| `DEV_EXPOSE_OTP` | Dev only | `true` | If `true`, OTP may appear in API responses for local testing. Set `false` outside local dev |

### What the team must supply

- `SMTP_PASSWORD` and mailbox fields — without these, registration OTP email will not send
- A strong `SECRET_KEY` for staging/production
- Notification addresses in local `.env` (never commit them)

### Sample `.env` (placeholders only)

```env
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/flykuber
SECRET_KEY=CHANGE_ME
CORS_ORIGINS=http://localhost:5173

SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USERNAME=
SMTP_PASSWORD=
SMTP_FROM_EMAIL=
SMTP_FROM_NAME=Fly Kuber
SMTP_USE_TLS=true

SALES_EMAIL=
RESERVATION_EMAIL=
ADMIN_EMAIL=

OTP_EXPIRE_MINUTES=10
OTP_MAX_ATTEMPTS=5
OTP_RESEND_COOLDOWN_SECONDS=60
DEV_EXPOSE_OTP=true
```

## Quick start (after `.env` is ready)

### 1. PostgreSQL

From the repo root:

```bash
docker compose up -d
```

### 2. Backend (port 8000)

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

- App: http://localhost:5173  
- API docs: http://localhost:8000/docs  

## Security checklist

- Do not commit `backend/.env`
- Do not share real SMTP passwords in chat/email without a secure channel
- Set `DEV_EXPOSE_OTP=false` outside local development
- Change `SECRET_KEY` before any shared environment
