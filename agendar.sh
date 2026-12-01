#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
[[ $(id -u) == 0 ]] || { echo 'Execute com sudo.'; exit 1; }
: "${BACKUP_RECIPIENT:?Informe fingerprint completo da chave pública GPG de backup}"
[[ "$BACKUP_RECIPIENT" =~ ^[A-Fa-f0-9]{40,64}$ ]] || exit 1
gpg --batch --list-keys "$BACKUP_RECIPIENT" >/dev/null
base=$(pwd -P)
[[ "$base" =~ ^/[a-zA-Z0-9_./-]+$ ]] || { echo 'Use um caminho sem espaços ou caracteres especiais.'; exit 1; }
for unit in backup monitorar; do
cat > "/etc/systemd/system/sim-helpdesk-$unit.service" <<UNIT
[Unit]
Description=HelpDesk Forever - $unit
After=docker.service
[Service]
Type=oneshot
WorkingDirectory=$base
Environment=BACKUP_RECIPIENT=$BACKUP_RECIPIENT
ExecStart=/bin/bash $base/scripts/$unit.sh
UNIT
if [[ "$unit" == backup ]]; then schedule='OnCalendar=*-*-* 02:00:00'; else schedule=$'OnBootSec=2min\nOnUnitActiveSec=5min'; fi
cat > "/etc/systemd/system/sim-helpdesk-$unit.timer" <<UNIT
[Unit]
Description=HelpDesk Forever - agendamento $unit
[Timer]
$schedule
Persistent=true
[Install]
WantedBy=timers.target
UNIT
done
systemctl daemon-reload
systemctl enable --now sim-helpdesk-backup.timer sim-helpdesk-monitorar.timer
systemctl list-timers 'sim-helpdesk-*'
