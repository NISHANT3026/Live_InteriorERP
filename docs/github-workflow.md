# GitHub Workflow

Recommended branches:

- `main`: production-ready releases.
- `develop`: integration branch.
- `feature/<name>`: feature work.
- `fix/<name>`: bug fixes.

Pull requests should run `.github/workflows/ci.yml`, which installs dependencies, generates Prisma client, builds backend, and builds frontend.

Recommended PR checklist:

- Builds pass.
- Prisma schema changes are intentional.
- API changes are documented.
- Role access is checked.
- No `.env`, `node_modules`, `.next`, or `dist` files are committed.
