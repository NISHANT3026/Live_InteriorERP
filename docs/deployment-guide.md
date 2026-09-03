# Deployment Guide

## Development Deployment

- Frontend: Vercel with `NEXT_PUBLIC_API_URL` pointing to backend.
- Backend: Render, Railway, or DigitalOcean App Platform.
- Database: managed PostgreSQL.

## Production AWS Plan

- Frontend: Vercel or CloudFront/S3 static deployment.
- Backend: AWS ECS Fargate or EC2 behind an HTTPS load balancer.
- Database: AWS RDS PostgreSQL with automated backups.
- Storage: AWS S3 for files.
- Monitoring: Sentry plus cloud logs/alerts.
- SSL: managed certificates through AWS ACM or platform certificates.
- Domains: point app/api subdomains to frontend/backend targets.

## Docker

PostgreSQL only:

```bash
docker compose up -d postgres
```

Full local app stack:

```bash
docker compose --profile app up --build
```

## Required Backend Env Vars

- `DATABASE_URL`
- `PORT`
- `FRONTEND_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `JWT_ACCESS_EXPIRES_IN`
- `JWT_REFRESH_EXPIRES_IN`

## Future Integration Env Vars

- `AWS_REGION`
- `AWS_S3_BUCKET`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `SENTRY_DSN`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`

## Backups

Use `scripts/backup-postgres.sh` or managed RDS daily backups.

```bash
export DATABASE_URL="postgresql://..."
sh scripts/backup-postgres.sh
```
