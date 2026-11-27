#!/bin/bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-$APP_DIR/backups}"
STAMP="$(date +%Y%m%d_%H%M%S)"

mkdir -p "$BACKUP_DIR"

if [ -f "$APP_DIR/db/nip.sqlite3" ]; then
  if command -v sqlite3 >/dev/null 2>&1; then
    sqlite3 "$APP_DIR/db/nip.sqlite3" ".backup '$BACKUP_DIR/nip_$STAMP.sqlite3'"
  else
    cp "$APP_DIR/db/nip.sqlite3" "$BACKUP_DIR/nip_$STAMP.sqlite3"
  fi
fi

if [ -d "$APP_DIR/public/uploads" ]; then
  tar -czf "$BACKUP_DIR/uploads_$STAMP.tar.gz" -C "$APP_DIR/public" uploads
fi

# Mantieni solo gli ultimi 14 giorni di backup
find "$BACKUP_DIR" -type f -mtime +14 -delete 2>/dev/null || true

echo "Backup completato in $BACKUP_DIR ($STAMP)"
