# SIM Telecom Help Desk 6.7 — instalação assistida

Para homologação interna, não aprovação de produção. Requer Ubuntu, Docker Engine, Compose v2, curl, OpenSSL e internet para dependências. IP padrão 192.168.1.20, HTTPS 8080.

1. Extraia em pasta nova; para atualização existente, preserve o .env e o nome do projeto Compose/volumes e faça backup criptografado antes de qualquer alteração de esquema. Nunca use down -v.
2. Execute `sudo bash scripts/configurar.sh` (somente primeira instalação). Edite `sudo nano .env` e confirme endereço, ADMIN_EMAIL e configurações de e-mail. Segredos aleatórios são gerados localmente. Não habilite REQUIRE_MFA antes de cadastrar MFA nas contas privilegiadas; o fluxo atual exige cadastro prévio.
3. Execute `sudo bash scripts/pronto.sh`. O script valida Docker, inicia banco, compila, inicializa o esquema e administrador, aguarda a aplicação e consulta o endpoint de saúde via HTTPS com a CA pública exportada. Em caso de falha, examine `sudo docker compose logs --tail=100`.
4. Distribua certificados/helpdesk-root.crt como CA confiável somente por canal administrativo após confirmar sua origem. Abra https://192.168.1.20:8080. Consulte o login inicial em .env localmente e troque a senha em Minha conta.
5. Cadastre contas fictícias, teste perfis, abertura, designação, chat, redefinição de senha, desativação e reativação, MFA de administradores/técnicos e ausência de MFA local de colaboradores. Teste e-mail e backup/restauração antes de produção. Restrinja a porta 8080 à rede autorizada com regras compatíveis com Docker.

SMTP ainda requer serviço autorizado; Microsoft Graph para envio não está implementado. Entra ID requer configuração do tenant. Sem Docker e sem acesso ao npm neste ambiente, não foi possível executar a compilação nem homologar banco, navegador, carga ou integrações. SLA, CSAT, anexos e notas privadas não estão implementados. O EXE anterior é demonstração separada e não foi atualizado.
