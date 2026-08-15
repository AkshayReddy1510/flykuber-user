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
| `DEV_EXPOSE_OTP` | Dev only | `false` | If `true`, OTP may appear in API responses and incomplete SMTP silently skips send. Keep `false` on test/prod |

### What the team must supply

- `SMTP_HOST`, `SMTP_USERNAME`, `SMTP_PASSWORD`, and `SMTP_FROM_EMAIL` — without these, registration OTP email will not send (API returns 503 when `DEV_EXPOSE_OTP=false`)
- A strong `SECRET_KEY` for staging/production
- Notification addresses in local `.env` (never commit them)
- On **test/staging deploy**: copy the same SMTP_* values into the host env and restart the backend — local `.env` is not deployed automatically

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
DEV_EXPOSE_OTP=false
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

If an existing Postgres DB was created before admin shared columns (e.g. `packages.approval_status`) and startup fails with `UndefinedColumn`, either run `alembic upgrade head` or apply [`scripts/hotfix_approval_status.sql`](scripts/hotfix_approval_status.sql), then restart the API.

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

## Test and production (same code path)

There is no test/prod branch in the app. Registration OTP, booking emails, and notifications all use the same SMTP username/password auth (`aiosmtplib`).

On **test, staging, and production**:

- Copy the same `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, `SMTP_USE_TLS` into the host environment (local `.env` is not deployed automatically)
- Keep `DEV_EXPOSE_OTP=false` so incomplete SMTP fails loudly instead of skipping mail
- Set `CORS_ORIGINS` to the real public site origin(s)
- Use a strong unique `SECRET_KEY`
- Set `SALES_EMAIL`, `RESERVATION_EMAIL`, and `ADMIN_EMAIL` to real mailboxes
- Mail is always sent **From** `SMTP_FROM_EMAIL` (the authenticated mailbox). Sales/reservations personas use **Reply-To**. The From address should match the SMTP login (or an allowed alias) or providers such as Gmail will reject production sends
- Confirm `/api/health` returns `"smtp_configured": true` after deploy

## Live OTP inbox check

Keep `DEV_EXPOSE_OTP=false`. Restart the backend after email-template or header changes so uvicorn is not serving old code. Frontend: http://localhost:5173 — API: http://localhost:8000.

Unit tests (no live SMTP):

```bash
cd backend
venv\Scripts\python.exe -m unittest tests.test_otp_email
```

Then send one real registration OTP:

1. Use a Gmail address that is **not already registered** (a `+tag` alias is fine, e.g. `you+otp@gmail.com`)
2. Open Register at http://localhost:5173/register, or call `POST /api/auth/register/send-otp`
3. Confirm the API returns 200 with `"Verification code sent to your email"` and `"otp": null`
4. Check Inbox **and** Spam for subject **Your Fly Kuber sign-up code**
5. Open the message → **Show original**
   - Need: `SPF: PASS`, `DKIM: PASS`, `DMARC: PASS`
   - Headers should include `Date`, `Message-ID` ending in `@flykuber.com`, and `Reply-To: info@flykuber.com`

If DMARC is FAIL or missing, add this TXT at `_dmarc.flykuber.com` before judging spam placement:

```text
v=DMARC1; p=none; rua=mailto:info@flykuber.com
```

Optional extra: admin dashboard **Send test email** uses the same SMTP stack but not the OTP template.
