# PostgreSQL Backup

Use `scripts/backup-postgres.sh` from an environment that has `pg_dump` installed.

```bash
export DATABASE_URL="postgresql://interiorerp:interiorerp_password@localhost:5432/interiorerp?schema=public"
sh scripts/backup-postgres.sh
```

For daily backups, run the command from cron or a managed scheduler and upload the generated `.sql` file to a secure backup location.
