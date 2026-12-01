const assert = require('node:assert/strict');
function check(e){
 const url=new URL(e.APP_URL||''); assert(url.protocol==='https:' && url.href===url.origin+'/' && !url.username && !url.password,'APP_URL deve ser a origem HTTPS, sem caminho');
 const db=new URL(e.DATABASE_URL||''); assert(['postgres:','postgresql:'].includes(db.protocol)&&db.searchParams.get('sslmode')==='require','Use a URL PostgreSQL TLS do Neon (sslmode=require)');
 assert(/^[a-f0-9]{64}$/i.test(e.MFA_ENCRYPTION_KEY||''),'MFA_ENCRYPTION_KEY precisa de 64 caracteres hexadecimais');
 assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.ADMIN_EMAIL||''),'ADMIN_EMAIL inválido');
 const p=e.ADMIN_PASSWORD||''; assert(p.length>=16&&Buffer.byteLength(p)<=72&&/[A-Z]/.test(p)&&/[a-z]/.test(p)&&/\d/.test(p)&&/[^a-zA-Z0-9]/.test(p),'ADMIN_PASSWORD inicial precisa de 16 a 72 bytes e complexidade');
 assert(e.REQUIRE_MFA!=='true','Configure MFA por conta antes de exigir globalmente');
 assert(/^\d+$/.test(e.PORT||'')&&Number(e.PORT)>0&&Number(e.PORT)<=65535,'PORT inválida');
}
module.exports={check};
if(require.main===module){try{check(process.env);console.log('Configuração cloud validada.');}catch(e){console.error('Configuração cloud inválida:',e.code==='ERR_ASSERTION'?e.message:'URL ou configuração ausente');process.exit(1)}}
