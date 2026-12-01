import {escapeHtml} from "@/lib/security";
import { NextResponse } from "next/server";
import { z } from "zod";
import { Priority, Role, TicketStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendTicketEmail, emailLayout } from "@/lib/email";

const schema=z.object({title:z.string().min(4).max(120),description:z.string().trim().min(10).max(12000),category:z.string().min(2).max(100),priority:z.nativeEnum(Priority)}).strict();
export async function POST(req:Request){
 const user=await getCurrentUser();if(!user)return NextResponse.json({error:"Não autenticado"},{status:401});
 if(user.role!==Role.COLLABORATOR)return NextResponse.json({error:"Somente colaboradores podem abrir chamados."},{status:403});
 try{
  const data=schema.parse(await req.json());
  const ticket=await prisma.ticket.create({data:{...data,requesterId:user.id,status:TicketStatus.WAITING_ASSIGNMENT,events:{create:{to:TicketStatus.WAITING_ASSIGNMENT,actorId:user.id,note:"Chamado registrado e enviado para a fila de atendimento."}}}});
  const admins=await prisma.user.findMany({where:{role:Role.ADMIN,active:true},select:{email:true}});
  await Promise.all(admins.map(a=>sendTicketEmail(a.email,`Novo chamado #${ticket.number}: ${ticket.title}`,emailLayout(`<h2>Novo chamado recebido</h2><p><b>#${ticket.number} — ${escapeHtml(ticket.title)}</b></p><p>${escapeHtml(ticket.description)}</p><p>Prioridade: ${ticket.priority}</p><p>Solicitante: ${escapeHtml(user.name)}</p>`))));
  return NextResponse.json({id:ticket.id,number:ticket.number});
 }catch{return NextResponse.json({error:"Confira os dados informados."},{status:400});}
}
