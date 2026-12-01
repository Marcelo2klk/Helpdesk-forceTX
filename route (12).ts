import {escapeHtml} from "@/lib/security";
import {NextResponse} from "next/server";
import {z} from "zod";
import {Role,TicketStatus} from "@prisma/client";
import {getCurrentUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
import {sendTicketEmail,emailLayout} from "@/lib/email";
import {statusLabel} from "@/lib/ticket";
const schema=z.object({status:z.nativeEnum(TicketStatus),assigneeId:z.string().optional(),note:z.string().max(1000).optional()}).strict();
export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}){
 const user=await getCurrentUser();if(!user)return NextResponse.json({error:"Não autenticado"},{status:401});
 const {id}=await params;const ticket=await prisma.ticket.findUnique({where:{id},include:{requester:true}});
 if(!ticket)return NextResponse.json({error:"Chamado não encontrado"},{status:404});
 if(user.role===Role.COLLABORATOR||user.role===Role.TECHNICIAN&&ticket.assigneeId!==user.id)return NextResponse.json({error:"Sem permissão"},{status:403});
 try{
  const data=schema.parse(await req.json());
  let assigneeId=ticket.assigneeId;
  if(user.role===Role.ADMIN&&data.assigneeId){const tech=await prisma.user.findFirst({where:{id:data.assigneeId,role:Role.TECHNICIAN,active:true}});if(!tech)return NextResponse.json({error:"Técnico inválido"},{status:400});assigneeId=tech.id;}
  if(user.role===Role.TECHNICIAN&&data.assigneeId)return NextResponse.json({error:"Apenas o administrador pode designar técnicos."},{status:403});
  if(!assigneeId&&![TicketStatus.OPEN,TicketStatus.WAITING_ASSIGNMENT].some(x=>x===data.status))return NextResponse.json({error:"Selecione um técnico."},{status:400});
  if(assigneeId!==ticket.assigneeId && [TicketStatus.OPEN,TicketStatus.WAITING_ASSIGNMENT].some(x=>x===data.status)) data.status=TicketStatus.ASSIGNED;
  const updated=await prisma.$transaction(async tx=>{
   const result=await tx.ticket.updateMany({where:{id,updatedAt:ticket.updatedAt,...(user.role===Role.TECHNICIAN?{assigneeId:user.id}:{})},data:{status:data.status,assigneeId,resolvedAt:[TicketStatus.RESOLVED,TicketStatus.CLOSED].some(x=>x===data.status)?(ticket.resolvedAt||new Date()):null}});
   if(result.count!==1)throw new Error("Chamado alterado simultaneamente");
   await tx.ticketEvent.create({data:{ticketId:id,actorId:user.id,from:ticket.status,to:data.status,note:data.note||(assigneeId!==ticket.assigneeId?"Chamado designado/atualizado pelo administrador.":null)}});
   await tx.securityAudit.create({data:{actorId:user.id,action:"TICKET_UPDATE"}});
   return {id};
  });
  const label=statusLabel[data.status];
  await sendTicketEmail(ticket.requester.email,`Atualização do chamado #${ticket.number}: ${label}`,emailLayout(`<p>Olá, ${escapeHtml(ticket.requester.name)}.</p><p>O chamado <b>#${ticket.number} — ${escapeHtml(ticket.title)}</b> foi atualizado.</p><p><b>Novo status:</b> ${label}</p>${data.note?`<p><b>Atualização:</b> ${escapeHtml(data.note)}</p>`:""}`));
  if(assigneeId&&assigneeId!==ticket.assigneeId){const tech=await prisma.user.findUnique({where:{id:assigneeId}});if(tech)await sendTicketEmail(tech.email,`Chamado #${ticket.number} atribuído a você`,emailLayout(`<p>Você é o responsável pelo chamado <b>#${ticket.number} — ${escapeHtml(ticket.title)}</b>.</p>`));}
  return NextResponse.json({ok:true,id:updated.id});
 }catch{return NextResponse.json({error:"Não foi possível atualizar o chamado."},{status:400});}
}
