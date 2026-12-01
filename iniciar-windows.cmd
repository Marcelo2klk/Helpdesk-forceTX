@echo off
setlocal
cd /d "%~dp0"
echo HelpDesk Forever 7.1 - homologacao local
docker info >nul 2>&1
if errorlevel 1 (
 echo Abra Docker Desktop e aguarde ate o Docker estar disponivel.
 pause
 exit /b 1
)
docker compose version >nul 2>&1
if errorlevel 1 goto :error
if not exist .env (
 powershell -NoProfile -Command "$ErrorActionPreference='Stop'; $rng=[System.Security.Cryptography.RandomNumberGenerator]::Create(); function hex($n){$b=New-Object byte[] $n; $rng.GetBytes($b); return [BitConverter]::ToString($b).Replace('-','').ToLowerInvariant()}; $s=Get-Content .env.example -Raw; $s=$s.Replace('HELP_DESK_BIND_IP=192.168.1.20','HELP_DESK_BIND_IP=127.0.0.1').Replace('HELP_DESK_HOST=192.168.1.20','HELP_DESK_HOST=localhost').Replace('APP_URL=https://192.168.1.20:8080','APP_URL=https://localhost:8080').Replace('ADMIN_EMAIL=admin@empresa.com','ADMIN_EMAIL=admin@simtelecom.demo').Replace('DB_PASSWORD=','DB_PASSWORD='+(hex 24)).Replace('AUTH_SECRET=','AUTH_SECRET='+(hex 32)).Replace('ADMIN_PASSWORD=','ADMIN_PASSWORD=Sim!A9'+(hex 16)).Replace('MFA_ENCRYPTION_KEY=','MFA_ENCRYPTION_KEY='+(hex 32)); [IO.File]::WriteAllText((Join-Path (Get-Location) '.env'),$s,[Text.UTF8Encoding]::new($false))"
 if errorlevel 1 goto :error
)
findstr /x /c:"HELP_DESK_BIND_IP=127.0.0.1" .env >nul || goto :error
findstr /x /c:"APP_URL=https://localhost:8080" .env >nul || goto :error
set COMPOSE_PROJECT_NAME=helpdesk-forever-rc1-teste
docker compose config --quiet || goto :error
docker compose up -d --wait db || goto :error
docker compose build app mail || goto :error
docker compose run --rm app npx prisma db push || goto :error
docker compose run --rm app npm run db:seed || goto :error
docker compose run --rm app npm run test:security || goto :error
docker compose up -d --wait --wait-timeout 180 || goto :error
if not exist certificados mkdir certificados
docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt certificados/helpdesk-root.crt || goto :error
echo.
echo Certificado publico: %CD%\certificados\helpdesk-root.crt
echo Instale apenas esse certificado local no repositorio Raizes Confiaveis do usuario atual.
echo Consulte ADMIN_EMAIL e ADMIN_PASSWORD no arquivo .env. Nao compartilhe as credenciais.
start "" https://localhost:8080
echo Para parar, execute docker compose -p helpdesk-forever-rc1-teste stop nesta pasta.
pause
exit /b 0
:error
echo Falha na instalacao. Confira as mensagens acima e o Docker Desktop.
docker compose ps
pause
exit /b 1
