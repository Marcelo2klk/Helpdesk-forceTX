import {escapeHtml} from "@/lib/security";
import {NextResponse} from "next/server";
import {z} from "zod";
import {getCurrentUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
import {sendTicketEmail,emailLayout} from "@/lib/email";
export async function POST(req:Request,{params}:{params:Promise<{id:string}>}){
 const user=await getCurrentUser();if(!user)return NextResponse.json({error:"Não autenticado"},{status:401});
 const {id}=await params;const ticket=await prisma.ticket.findUnique({where:{id},include:{requester:true,assignee:true}});
 if(!ticket||![ticket.requesterId,ticket.assigneeId].includes(user.id)&&user.role!=="ADMIN")return NextResponse.json({error:"Sem permissão"},{status:403});
 try{const {body}=z.object({body:z.string().trim().min(1).max(4000)}).strict().parse(await req.json());
  await prisma.$transaction(async tx=>{
   const locked=await tx.$queryRaw<{requesterId:string,assigneeId:string|null}[]>`SELECT "requesterId", "assigneeId" FROM "Ticket" WHERE id=${id} FOR UPDATE`;
   if(!locked[0]||(user.role!=="ADMIN"&&locked[0].requesterId!==user.id&&locked[0].assigneeId!==user.id))throw new Error("Sem permissão");
   await tx.message.create({data:{ticketId:id,authorId:user.id,body}});
  });
  const recipients=[ticket.requester.email,ticket.assignee?.email].filter((x):x is string=>!!x&&x!==user.email);
  await Promise.all(recipients.map(to=>sendTicketEmail(to,`Nova mensagem no chamado #${ticket.number}`,emailLayout(`<p>Há uma nova mensagem no chamado <b>#${ticket.number} — ${escapeHtml(ticket.title)}</b>.</p><p>${escapeHtml(body)}</p>`))));
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"Mensagem inválida"},{status:400});}
}
