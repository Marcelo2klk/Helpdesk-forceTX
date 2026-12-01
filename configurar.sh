#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
[[ ! -e .env ]] || { echo '.env já existe; não sobrescrito.'; exit 1; }
cp .env.example .env
sed -i "s/^DB_PASSWORD=$/DB_PASSWORD=$(openssl rand -hex 24)/;s/^AUTH_SECRET=$/AUTH_SECRET=$(openssl rand -hex 32)/;s/^ADMIN_PASSWORD=$/ADMIN_PASSWORD=Sim!A9$(openssl rand -hex 16)/" .env
sed -i "s/^MFA_ENCRYPTION_KEY=$/MFA_ENCRYPTION_KEY=$(openssl rand -hex 32)/" .env
chmod 600 .env
echo 'Arquivo .env criado. Edite domínio, administrador e SMTP antes de instalar.'
