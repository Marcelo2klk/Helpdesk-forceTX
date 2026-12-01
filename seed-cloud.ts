import {PrismaClient} from '@prisma/client';
import bcrypt from 'bcryptjs';
const db=new PrismaClient();
async function main(){
 const email=process.env.ADMIN_EMAIL!.trim().toLowerCase();
 const password=process.env.ADMIN_PASSWORD!;
 // Um banco existente nunca ganha um novo administrador por mudança de variável.
 await db.$transaction(async tx=>{
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(748319)::text`;
  if(await tx.user.count()) return;
  await tx.user.create({data:{name:'Administrador de testes',email,passwordHash:await bcrypt.hash(password,12),role:'ADMIN',department:'TI'}});
 });
 console.log('Inicialização de conta concluída (contas existentes preservadas).');
}
main().catch(()=>{console.error('Falha na inicialização da conta.');process.exitCode=1}).finally(()=>db.$disconnect());
