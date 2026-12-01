import {NextResponse} from 'next/server';
import {Prisma,Role,TicketStatus} from '@prisma/client';
import {z} from 'zod';
import bcrypt from 'bcryptjs';
import {getCurrentUser} from '@/lib/auth';
import {prisma} from '@/lib/prisma';
import {validPassword} from '@/lib/password';
const schema=z.discriminatedUnion('action',[
 z.object({action:z.literal('edit'),name:z.string().trim().min(2).max(100),email:z.string().trim().email().max(254).transform(v=>v.toLowerCase()),department:z.string().trim().max(100),role:z.nativeEnum(Role)}).strict(),
 z.object({action:z.literal('password'),password:z.string().refine(validPassword)}).strict(),
 z.object({action:z.literal('deactivate')}).strict(),
 z.object({action:z.literal('activate')}).strict()
]);
class Rejected extends Error {constructor(public status:number,message:string){super(message)}}
export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}){
 const actor=await getCurrentUser();if(!actor||actor.role!==Role.ADMIN)return NextResponse.json({error:'Acesso restrito ao administrador.'},{status:403});
 const {id}=await params;
 const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Dados inválidos. Senha: mínimo 8 caracteres, maiúscula, minúscula, número e símbolo.'},{status:400});
 const input=parsed.data;
 try{
  const hash=input.action==='password'?await bcrypt.hash(input.password,12):null;
  await prisma.$transaction(async tx=>{
   const current=await tx.user.findUnique({where:{id:actor.id},select:{active:true,role:true}});
   if(!current?.active||current.role!==Role.ADMIN)throw new Rejected(403,'Acesso revogado.');
   const target=await tx.user.findUnique({where:{id}});if(!target)throw new Rejected(404,'Usuário não encontrado.');
   if(id===actor.id&&(input.action!=='edit'||input.role!==Role.ADMIN))throw new Rejected(409,'Use Minha conta para trocar sua senha. Não é possível desativar ou rebaixar sua própria conta.');
   const removingTech=target.role===Role.TECHNICIAN&&(input.action==='deactivate'||input.action==='edit'&&input.role!==Role.TECHNICIAN);
   if(removingTech&&await tx.ticket.count({where:{assigneeId:id,status:{notIn:[TicketStatus.RESOLVED,TicketStatus.CLOSED]}}}))throw new Rejected(409,'Reatribua os chamados pendentes deste técnico antes de continuar.');
   let data:Prisma.UserUpdateInput;
   if(input.action==='edit'){
    if(target.entraObjectId&&input.email!==target.email)throw new Rejected(409,'Altere o e-mail da conta vinculada através do administrador Microsoft 365.');
    data={name:input.name,email:input.email,department:input.department,role:input.role,...(input.role===Role.COLLABORATOR?{mfaSecret:null,mfaLastStep:0}:{})};
   }else if(input.action==='password'){
    if(target.entraObjectId)throw new Rejected(409,'Redefina a senha desta conta no Microsoft 365.');
    data={passwordHash:hash!};
   }else{data={active:input.action==='activate'};}
   await tx.user.update({where:{id},data});
   await tx.session.deleteMany({where:{userId:id}});
   await tx.securityAudit.create({data:{actorId:actor.id,action:`USER_${input.action.toUpperCase()} target=${id}`}});
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
  return NextResponse.json({ok:true});
 }catch(e){if(e instanceof Rejected)return NextResponse.json({error:e.message},{status:e.status});if(e instanceof Prisma.PrismaClientKnownRequestError&&['P2002','P2034'].includes(e.code))return NextResponse.json({error:'E-mail duplicado ou alteração simultânea. Confira os dados e tente novamente.'},{status:409});return NextResponse.json({error:'Não foi possível concluir a operação.'},{status:500});}
}
