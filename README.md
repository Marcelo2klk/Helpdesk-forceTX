# SIM Telecom — versão 5.0

Leia **SEGURANCA.md** antes de instalar. URL: https://192.168.1.20:8080. As credenciais são geradas localmente.

# Help Desk TI v3 — instalação interna

Pacote preparado para servidor Linux (Ubuntu/Debian), Docker Engine e Docker Compose v2. Não é uma instalação já executada. Sugestão inicial: 2 vCPU, 4 GB RAM, 40 GB SSD; dimensione conforme uso. Windows Server requer adaptação (por exemplo, VM Linux).

## Instalação inicial
1. Instale Docker Engine, plugin Compose e OpenSSL conforme política de TI. Extraia o ZIP no servidor, entre na pasta do projeto.
2. `bash scripts/configurar.sh` gera `.env` com segredos aleatórios. Edite com `nano .env`: ajuste HELP_DESK_HOST, APP_URL (HTTPS), ADMIN_EMAIL e SMTP. A senha inicial está nesse arquivo; guarde-a com segurança. Não compartilhe o arquivo.
3. Crie registro DNS interno apontando HELP_DESK_HOST para IP fixo do servidor. Restrinja portas 80/443 à LAN/VPN autorizada; não publique o banco ou a aplicação diretamente.
4. Execute `bash scripts/instalar.sh`. A primeira instalação requer internet para baixar imagens e dependências. O script cria o esquema e o administrador. Para atualizações de bancos existentes, faça backup e revise migrações antes de executar db push; nunca aceite perda de dados automaticamente.
5. Caddy fornece HTTPS com autoridade interna. Extraia somente o certificado público da CA: `docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt ./helpdesk-root.crt`. Distribua o certificado às autoridades confiáveis dos dispositivos via TI/GPO, após verificar a origem. Nunca distribua a chave privada. Alternativamente, adapte Caddyfile para o certificado da PKI corporativa.
6. Acesse o endereço HTTPS configurado. Entre com ADMIN_EMAIL e ADMIN_PASSWORD. Cadastre técnicos e colaboradores em Gerenciar usuários. Use senhas fortes únicas.

## E-mail
Configure servidor SMTP autorizado, porta, credenciais e remetente. SMTP_SECURE=true para TLS implícito (normalmente 465); false para STARTTLS (normalmente 587). Confirme firewall de saída e política do provedor. Valide mensagens reais nos testes abaixo. Falhas são registradas nos logs; não há fila persistente de reenvio.

## Operação
- `docker compose ps` — serviços
- `docker compose logs --tail=100 app` — logs
- `docker compose restart app` — reiniciar
- `bash scripts/backup.sh` — dump PostgreSQL com acesso restrito; copie para armazenamento protegido fora do servidor. Agende diariamente pelo cron da conta operacional autorizada, por exemplo `0 2 * * * cd /opt/helpdesk-ti && bash scripts/backup.sh` (ajuste caminho).
- `bash scripts/restaurar.sh backups/arquivo.dump` — restauração destrutiva, com confirmação e backup prévio; teste em homologação primeiro. Em caso de falha, examine os logs antes de reiniciar o app.
- Faça backup separado do .env e dos volumes Caddy (incluem chave privada da CA). Nunca use `docker compose down -v` em produção: apaga volumes.

## Homologação obrigatória
1. Login de administrador, técnico e colaborador; confira isolamento dos chamados.
2. Colaborador abre ticket, administrador recebe e-mail e vê fila.
3. Administrador designa técnico, chamado aparece na fila do técnico e envia e-mail.
4. Técnico conversa e altera status; colaborador vê chat (consulta a cada 4 segundos), histórico e recebe e-mail.
5. Confira gráficos por status e teste acesso indevido via URL.
6. Teste reinício dos serviços, persistência do banco, backup/restauração e certificado nos computadores.

## Pendências antes de produção
Build e execução integrada não foram validados neste ambiente. Dependências ainda precisam ser instaladas. Anexos, recuperação/troca de senha pela interface, fila de e-mail com retentativas, limitação de tentativas de login, proteção CSRF dedicada e auditoria ampliada permanecem pendentes. Revise segurança/LGPD e política de retenção com a TI. Não disponibilize a usuários reais antes da homologação.
