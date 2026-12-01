#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
: "${BACKUP_RECIPIENT:?Defina BACKUP_RECIPIENT com fingerprint completo da chave GPG de backup}"
[[ "$BACKUP_RECIPIENT" =~ ^[A-Fa-f0-9]{40,64}$ ]] || { echo 'Fingerprint inválido'; exit 1; }
mkdir -p backups
file="backups/helpdesk-$(date +%Y%m%d-%H%M%S).dump.gpg"
trap 'rm -f "$file.tmp"' EXIT
docker compose exec -T db pg_dump -U helpdesk -d helpdesk_ti -Fc | gpg --batch --yes --trust-model always --recipient "$BACKUP_RECIPIENT" --encrypt --output "$file.tmp"
test -s "$file.tmp"
mv "$file.tmp" "$file"
echo "Backup criptografado: $file"
