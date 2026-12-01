#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
[[ $# == 1 && -f "$1" ]] || { echo 'Uso: bash scripts/restaurar.sh backups/arquivo.dump.gpg'; exit 1; }
read -r -p 'A restauração substituirá os dados atuais. Digite RESTAURAR: ' answer
[[ "$answer" == RESTAURAR ]] || exit 1
bash scripts/backup.sh
docker compose stop mail proxy app
# Verify decryption before attempting restore. Use protected temporary directory, removed at exit.
umask 077
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"; docker compose up -d app mail proxy' EXIT
gpg --output "$tmp/restore.dump" --decrypt "$1"
docker compose exec -T db pg_restore -U helpdesk -d helpdesk_ti --clean --if-exists --no-owner --single-transaction --exit-on-error < "$tmp/restore.dump"
