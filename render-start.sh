#!/usr/bin/env bash
set -euo pipefail
cd /app
: "${DATABASE_URL:?Defina DATABASE_URL no Render}"
: "${ADMIN_EMAIL:?Defina ADMIN_EMAIL no Render}"
: "${ADMIN_PASSWORD:?Defina ADMIN_PASSWORD no Render}"
: "${MFA_ENCRYPTION_KEY:?Defina MFA_ENCRYPTION_KEY no Render}"
export APP_URL="${APP_URL:-${RENDER_EXTERNAL_URL:-}}"
export PORT="${PORT:-10000}"
node scripts/cloud-check.cjs
# Banco exclusivo de homologação. Nunca aceita perda de dados automaticamente.
npx --no-install prisma db push --skip-generate
npx --no-install tsx prisma/seed-cloud.ts
exec npm run start -- -H 0.0.0.0 -p "$PORT"
