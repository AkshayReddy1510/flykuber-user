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

### 3. Variable reference

| Variable | Required | Example / default | Description |
|----------|----------|-------------------|-------------|
| `DATABASE_URL` | Yes | `postgresql://flykuber:flykuber@localhost:5432/flykuber` | Postgres connection string (matches `docker-compose.yml`) |
| `SECRET_KEY` | Yes | `dev-secret-key-change-in-production` | JWT / app secret. **Change for any shared or production use** |
| `CORS_ORIGINS` | Yes | `http://localhost:5173` | Allowed frontend origin(s), comma-separated if multiple |
| `SMTP_HOST` | Yes (for OTP/email) | `smtp.gmail.com` | SMTP server host |
| `SMTP_PORT` | Yes | `587` | SMTP port |
| `SMTP_USERNAME` | Yes | `info@flykuber.com` | SMTP login user |
| `SMTP_PASSWORD` | Yes (for real email) | *(empty in example)* | App password / SMTP secret — **must be filled by the team** |
| `SMTP_FROM_EMAIL` | Yes | `info@flykuber.com` | From address on outgoing mail |
| `SMTP_FROM_NAME` | Yes | `Fly Kuber` | From display name |
| `SMTP_USE_TLS` | Yes | `true` | Use STARTTLS |
| `SALES_EMAIL` | Yes | `sales@flykuber.com` | SOP / booking notification target |
| `RESERVATION_EMAIL` | Yes | `reservation@flykuber.com` | SOP / booking notification target |
| `ADMIN_EMAIL` | Yes | `admin@flykuber.com` | Admin notification target |
| `OTP_EXPIRE_MINUTES` | Yes | `10` | Registration OTP lifetime |
| `OTP_MAX_ATTEMPTS` | Yes | `5` | Max OTP verify attempts |
| `OTP_RESEND_COOLDOWN_SECONDS` | Yes | `60` | Wait time before OTP resend |
| `DEV_EXPOSE_OTP` | Dev only | `true` | If `true`, OTP may appear in API responses for local testing. Set `false` outside local dev |

### What the team must supply

- `SMTP_PASSWORD` — without this, registration OTP email will not send
- A strong `SECRET_KEY` for staging/production
- Correct notification addresses if different from the examples

### Sample `.env` (placeholders only)

```env
DATABASE_URL=postgresql://flykuber:flykuber@localhost:5432/flykuber
SECRET_KEY=dev-secret-key-change-in-production
CORS_ORIGINS=http://localhost:5173

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=info@flykuber.com
SMTP_PASSWORD=
SMTP_FROM_EMAIL=info@flykuber.com
SMTP_FROM_NAME=Fly Kuber
SMTP_USE_TLS=true

SALES_EMAIL=sales@flykuber.com
RESERVATION_EMAIL=reservation@flykuber.com
ADMIN_EMAIL=admin@flykuber.com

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
