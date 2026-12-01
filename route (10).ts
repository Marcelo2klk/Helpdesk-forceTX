import {NextResponse as N} from 'next/server';
import {z} from 'zod';
import {prisma} from '@/lib/prisma';
import {getCurrentUser} from '@/lib/auth';
import {staff,canRead,canNote,canRate,canReopen,allowedFile} from '@/lib/enterprise-policy';
import {loginAllowed} from '@/lib/security';
import {sendTicketEmail,emailLayout} from '@/lib/email';
const fail=(error:string,status=400)=>N.json({error},{status});
const kinds=['inventory','knowledge','maintenance','team'];
export async function GET(req:Request){
 const u=await getCurrentUser();if(!u)return fail('Não autenticado',401);
 const p=new URL(req.url).searchParams;const id=p.get('ticket');const kind=p.get('kind');
 if(id){const t=await prisma.ticket.findUnique({where:{id}});if(!t||!canRead(u,t))return fail('Sem acesso',403);
 const download=p.get('download');if(download){const a=await prisma.attachment.findFirst({where:{id:download,ticketId:id}});if(!a)return fail('Não encontrado',404);return new Response(new Uint8Array(a.data),{headers:{'Content-Type':'application/octet-stream','Content-Disposition':`attachment; filename*=UTF-8''${encodeURIComponent(a.name)}`,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}});}
 const [files,notes,rating,messages,cursor]=await Promise.all([prisma.attachment.findMany({where:{ticketId:id},select:{id:true,name:true,createdAt:true},orderBy:{createdAt:'desc'},take:50}),canNote(u,t)?prisma.internalNote.findMany({where:{ticketId:id},orderBy:{createdAt:'desc'},take:100}):[],prisma.satisfaction.findUnique({where:{ticketId:id}}),prisma.message.findMany({where:{ticketId:id,authorId:{not:u.id}},select:{createdAt:true},orderBy:{createdAt:'desc'},take:200}),prisma.readCursor.findUnique({where:{userId_ticketId:{userId:u.id,ticketId:id}}})]);
 return N.json({files,notes,rating,unread:messages.filter(m=>!cursor||m.createdAt>cursor.readAt).length,canRate:canRate(u,t),canReopen:canReopen(u,t),canNote:canNote(u,t)});}
 if(!kind||!kinds.includes(kind))return fail('Módulo inválido');if(['inventory','team'].includes(kind)&&!staff(u))return fail('Sem acesso',403);
 const entries=await prisma.enterpriseEntry.findMany({where:{kind},orderBy:{createdAt:'desc'},take:100});const authors=await prisma.user.findMany({where:{id:{in:[...new Set(entries.map(e=>e.authorId))]}},select:{id:true,name:true}});return N.json({entries:entries.map(e=>({...e,authorName:authors.find(a=>a.id===e.authorId)?.name||"Usuário"})),canWrite:kind==='team'?staff(u):u.role==='ADMIN'||kind==='knowledge'&&staff(u)});
}
export async function POST(req:Request){
 const u=await getCurrentUser();if(!u)return fail('Não autenticado',401);
 try{
 if(req.headers.get('content-type')?.includes('multipart/form-data')){
 if(process.env.CLOUD_TEST_MODE==='true')return fail('Anexos desativados na hospedagem gratuita de testes.',403);
 if(!await loginAllowed('attachment',u.id,20))return fail('Limite temporário de anexos',429);const length=Number(req.headers.get('content-length'));if(length>6*1024*1024)return fail('Arquivo muito grande',413);
 const f=await req.formData();const id=z.string().min(1).parse(f.get('ticket'));const file=f.get('file');if(!(file instanceof File)||file.size>5*1024*1024)return fail('Arquivo inválido');
 const t=await prisma.ticket.findUnique({where:{id}});if(!t||!canRead(u,t))return fail('Sem acesso',403);const data=new Uint8Array(await file.arrayBuffer());const mime=allowedFile(file.name,data);if(!mime)return fail('Use PNG, JPEG ou PDF de até 5 MB.');
 await prisma.$transaction(async tx=>{const lock=await tx.$queryRaw<{id:string}[]>`SELECT id FROM "Ticket" WHERE id=${id} FOR UPDATE`;if(!lock.length)throw Error();const current=await tx.ticket.findUniqueOrThrow({where:{id}});if(!canRead(u,current))throw Error();if(await tx.attachment.count({where:{ticketId:id}})>=20)throw Error();await tx.attachment.create({data:{ticketId:id,authorId:u.id,name:file.name,mime,data}});});return N.json({ok:true});}
 const b=z.object({action:z.enum(['note','rate','reopen','read','entry']),ticket:z.string().optional(),kind:z.string().optional(),title:z.string().trim().max(160).optional(),body:z.string().trim().max(8000).optional(),score:z.number().int().min(1).max(5).optional(),scheduledAt:z.string().datetime().optional()}).strict().parse(await req.json());
 if(b.action==='entry'){if(!b.kind||!kinds.includes(b.kind)||!b.title||!b.body)return fail('Preencha os campos');if(!(b.kind==='team'?staff(u):u.role==='ADMIN'||b.kind==='knowledge'&&staff(u)))return fail('Sem acesso',403);if(b.kind==='maintenance'&&!b.scheduledAt)return fail('Informe a data');await prisma.enterpriseEntry.create({data:{kind:b.kind,title:b.title,body:b.body,authorId:u.id,scheduledAt:b.scheduledAt?new Date(b.scheduledAt):null}});return N.json({ok:true});}
 if(!b.ticket)return fail('Ticket obrigatório');const id=b.ticket;
 const result=await prisma.$transaction(async tx=>{await tx.$queryRaw`SELECT id FROM "Ticket" WHERE id=${id} FOR UPDATE`;const t=await tx.ticket.findUnique({where:{id},include:{requester:{select:{email:true}},assignee:{select:{email:true}}}});if(!t||!canRead(u,t))return 403;
 if(b.action==='note'){if(!canNote(u,t)||!b.body)return 403;await tx.internalNote.create({data:{ticketId:id,authorId:u.id,body:b.body}});}
 if(b.action==='rate'){if(!canRate(u,t)||!b.score)return 403;await tx.satisfaction.upsert({where:{ticketId:id},create:{ticketId:id,score:b.score,comment:b.body||''},update:{score:b.score,comment:b.body||''}});}
 if(b.action==='read'){await tx.readCursor.upsert({where:{userId_ticketId:{userId:u.id,ticketId:id}},create:{userId:u.id,ticketId:id,readAt:new Date()},update:{readAt:new Date()}});}
 if(b.action==='reopen'){if(!canReopen(u,t))return 403;await tx.ticket.update({where:{id},data:{status:t.assigneeId?'ASSIGNED':'WAITING_ASSIGNMENT',resolvedAt:null}});await tx.satisfaction.deleteMany({where:{ticketId:id}});await tx.ticketEvent.create({data:{ticketId:id,actorId:u.id,from:t.status,to:t.assigneeId?'ASSIGNED':'WAITING_ASSIGNMENT',note:'Chamado reaberto'}});await tx.securityAudit.create({data:{actorId:u.id,action:'TICKET_REOPEN'}});return {number:t.number,recipients:[t.requester.email,t.assignee?.email].filter((x):x is string=>!!x)};}
 return 200;});
 if(result===403)return fail('Sem acesso ou ação indisponível',403);if(typeof result==='object')await Promise.all(result.recipients.map(to=>sendTicketEmail(to,`Chamado #${result.number} reaberto`,emailLayout('<p>O chamado foi reaberto.</p>'))));return N.json({ok:true});
 }catch{return fail('Dados inválidos ou operação não concluída.');}
}
