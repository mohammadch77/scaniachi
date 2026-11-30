#!/usr/bin/env bash
# Daily PostgreSQL automated backup retaining the latest 7 snapshots (Contract Article 9)
set -euo pipefail

BACKUP_DIR="/var/backups/scaniachi-db"
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
mkdir -p "$BACKUP_DIR"

pg_dump "$DATABASE_URL" | gzip > "$BACKUP_DIR/scaniachi_${TIMESTAMP}.sql.gz"

# Keep only the 7 newest backups
ls -tp "$BACKUP_DIR"/scaniachi_*.sql.gz | grep -v '/$' | tail -n +8 | xargs -r rm --
echo "[OK] Backup completed: scaniachi_${TIMESTAMP}.sql.gz"
