#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
command -v docker >/dev/null || { echo 'Instale Docker Engine e Compose v2.'; exit 1; }
docker compose version >/dev/null
docker info >/dev/null
command -v openssl >/dev/null
if [[ ! -f .env ]]; then bash scripts/configurar.sh; fi
chmod 600 .env
# Não sobrescreve dados ou configurações existentes.
docker compose config --quiet
host=$(sed -n 's/^HELP_DESK_HOST=//p' .env)
url=$(sed -n 's/^APP_URL=//p' .env)
[[ "$url" == "https://$host:8080" ]] || { echo 'Confira APP_URL e HELP_DESK_HOST no .env.'; exit 1; }
bash scripts/instalar.sh
docker compose up -d --wait --wait-timeout 120
mkdir -p certificados
docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt certificados/helpdesk-root.crt
curl --fail --silent --show-error --cacert certificados/helpdesk-root.crt "$url/api/health"
printf '\nSite: %s\n' "$url"
echo 'Consulte ADMIN_EMAIL e ADMIN_PASSWORD no .env localmente. Instale a CA pública nos clientes autorizados.'
