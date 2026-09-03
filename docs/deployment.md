# Deployment

## Supported Paths

- AWS EC2 + Docker Compose for backend/frontend.
- RDS PostgreSQL for managed database.
- S3 bucket for production file storage.
- Route 53 or any DNS provider for domain records.
- SSL through reverse proxy, load balancer, platform certificate, or Cloudflare.
- Alternative: Vercel frontend plus hosted NestJS backend.

## Readiness Command

```bash
npm run verify:deployment
```

## Required Production Variables

- `NODE_ENV=production`
- `DATABASE_URL`
- `CORS_ORIGIN=https://app.example.com`
- `NEXT_PUBLIC_API_URL=https://api.example.com`
- `DEPLOYMENT_HEALTH_URL=https://api.example.com/health`

## Expected Result

- Without domain/SSL: command reports missing HTTPS/domain items cleanly.
- With deployed URL: command checks the health route and reports readiness status.

## Production Rules

- Do not run demo seed automatically in production.
- Do not commit real `.env` files.
- Use secret manager or platform secrets.
- Run `npm run verify:live-readiness` before launch.
