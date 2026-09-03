# Setup Guide

## Requirements

- Node.js 20+
- npm 10+
- Docker Desktop

## Install

```bash
npm install
docker compose up -d postgres
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

## Development Servers

Backend:

```bash
npm run dev:backend
```

Frontend:

```bash
npm run dev:frontend
```

## Environment

Backend uses `DATABASE_URL`, JWT secrets, frontend URL, and optional future-ready S3/Sentry/Razorpay env vars.

Frontend uses `NEXT_PUBLIC_API_URL`.

## Demo Users

All demo passwords are `Admin@12345`.

- `admin@interiorerp.com`
- `staff@interiorerp.com`
- `accountant@interiorerp.com`
- `supervisor@interiorerp.com`
- `labourmanager@interiorerp.com`
