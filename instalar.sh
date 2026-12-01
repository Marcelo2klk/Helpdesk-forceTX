#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
[[ -f .env ]] || { echo 'Execute bash scripts/configurar.sh primeiro.'; exit 1; }
docker compose config --quiet
docker compose up -d --wait db
docker compose build app mail
docker compose run --rm app npx prisma db push
docker compose run --rm app npm run test:security
docker compose run --rm app npm run db:seed
docker compose up -d --wait --wait-timeout 120
docker compose ps
