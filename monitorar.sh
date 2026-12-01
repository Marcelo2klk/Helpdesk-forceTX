#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
url=$(sed -n 's/^APP_URL=//p' .env)
if ! curl --fail --silent --show-error --max-time 10 --cacert certificados/helpdesk-root.crt "$url/api/health"; then
 echo 'ALERTA: Help Desk indisponível' >&2
 exit 1
fi
printf '\n'
docker compose ps
