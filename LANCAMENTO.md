# HelpDesk Forever — Enterprise 7.1 RC1

Candidato a lançamento, não homologado para produção. Identidade HelpDesk Forever, mantendo o logotipo SIM Telecom, Cyber Neon quadrado e os módulos da v7.0. O schema e os nomes internos de volumes foram preservados; a marca foi alterada sem migração de banco. Não sobrescreva uma instalação em operação.

## Instalação
- Windows: Docker Desktop ativo, internet na primeira compilação. Execute o instalador ou extraia o ZIP e execute `iniciar-windows.cmd`. Instalação isolada em `%LOCALAPPDATA%\HelpDesk-Forever\7.1-rc1`, projeto Docker `helpdesk-forever-rc1-teste`, porta 8080 no loopback. Se outra versão ocupar essa porta, pare-a primeiro, sem remover seus volumes. Consulte o certificado público e os campos ADMIN_EMAIL e ADMIN_PASSWORD no .env localmente. Não compartilhe segredos. Acesse https://localhost:8080 depois de instalar a CA local confiável conforme V7-INSTALACAO.md.
- Ubuntu: extraia o ZIP em nova pasta de homologação, configure Docker e Compose v2, execute `sudo bash scripts/configurar.sh`, revise `.env`, execute `sudo bash scripts/pronto.sh`. O instalador agora exige a aprovação da suíte unitária antes de criar a conta inicial e iniciar os serviços. IP padrão 192.168.1.20:8080; ajuste para a rede autorizada. Use certificado confiável. Para publicar em hospedagem pública, configure domínio, TLS público, firewall, proxy e banco conforme a plataforma; este pacote é destinado à rede interna.

## Critérios obrigatórios de liberação
- [ ] Compilar Docker e validar inicialização, persistência, migração e rollback em ambiente isolado.
- [ ] Testar os três perfis, autorização por objeto, redefinição de senha, desativação e MFA. Configurar MFA de administradores e técnicos antes de torná-lo obrigatório para evitar bloqueio inicial; colaboradores não usam MFA local.
- [ ] Testar abertura, designação, transferência, chat, notas privadas, reabertura, CSAT, relatórios e módulos novos com dados fictícios.
- [ ] Configurar scanner de anexos e testar bloqueio/quarentena; manter uploads restritos a dados fictícios até lá.
- [ ] Configurar Microsoft 365 com caixa dedicada e permissões restritas; validar envio, recebimento, reenvio, identidade do remetente e deduplicação.
- [ ] Validar PWA, Windows e navegadores usados pela empresa.
- [ ] Auditar dependências, travar versões após homologação, executar análise de vulnerabilidades e testes integrados de segurança.
- [ ] Testar carga representativa com usuários autenticados, até a capacidade planejada de 300 contas; concorrência real a definir.
- [ ] Configurar backup criptografado, retenção, cópia externa, monitoramento e testar restauração.
- [ ] Aprovar política de privacidade, retenção, acesso e tratamento de dados; IA permanece desligada por padrão.
- [ ] Aprovação formal da TI antes de abrir acesso a dados reais.

## Verificações realizadas nesta edição
35 testes unitários passaram, 54 arquivos TS/TSX sem diagnósticos de sintaxe na transpilaçao, scripts Bash passaram em bash -n, YAML lido e portas internas verificadas. Isso não substitui checagem de tipos, compilação Next.js/Prisma, testes de integração ou auditoria de segurança. Docker indisponível neste ambiente. O executável é compilado para Windows x64, não assinado e não executado em Windows. Não há publicação externa ou envio real de e-mail confirmado. Os limites dos módulos permanecem conforme V7-INSTALACAO.md.
