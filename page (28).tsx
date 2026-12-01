import Extra from "../../enterprise/ticket";
import {notFound,redirect} from "next/navigation";
import {getCurrentUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
import {Role} from "@prisma/client";
import {statusLabel,priorityLabel} from "@/lib/ticket";
import TicketControls from "./ui";
export default async function TicketPage({params}:{params:Promise<{id:string}>}){
 const user=await getCurrentUser();if(!user)redirect("/login");const {id}=await params;
 const t=await prisma.ticket.findUnique({where:{id},include:{requester:true,assignee:true,messages:{include:{author:true},orderBy:{createdAt:"asc"}},events:{include:{actor:true},orderBy:{createdAt:"desc"}}}});
 if(!t)notFound();const allowed=user.role===Role.ADMIN||t.requesterId===user.id||t.assigneeId===user.id;if(!allowed)notFound();
 const technicians= user.role===Role.ADMIN?await prisma.user.findMany({where:{role:Role.TECHNICIAN,active:true},select:{id:true,name:true}}):[];
 return <main style={{maxWidth:1050,margin:"32px auto",padding:22}}><a href="/dashboard" className="muted">← Voltar ao painel</a>
 <div style={{display:"flex",justifyContent:"space-between",gap:16,flexWrap:"wrap",alignItems:"start",margin:"20px 0"}}><div><div className="muted">CHAMADO #{t.number}</div><h1 style={{margin:"6px 0"}}>{t.title}</h1><p className="muted">{t.category} · {priorityLabel[t.priority]} · {statusLabel[t.status]}</p></div></div>
 <div className="ticket-summary"><div><small>Solicitante</small>{t.requester.name}</div><div><small>Responsável</small>{t.assignee?.name||"Não atribuído"}</div><div><small>Categoria</small>{t.category}</div><div><small>Prioridade</small>{priorityLabel[t.priority]}</div><div><small>Abertura</small>{t.createdAt.toLocaleString("pt-BR")}</div></div><div className="ticket-work"><div style={{display:"grid",gap:12}}>
 <section className="panel" style={{padding:20}}><h3>Descrição</h3><p style={{whiteSpace:"pre-wrap",lineHeight:1.6}}>{t.description}</p><hr style={{borderColor:"#334155"}}/><p className="muted">Solicitante: {t.requester.name}</p><p className="muted">Responsável: {t.assignee?.name||"Aguardando designação"}</p>
 <TicketControls ticketId={t.id} role={user.role} status={t.status} technicians={technicians}/><Extra key={t.id} id={t.id}/>
 </section>
 <section className="panel" style={{padding:20}}><h3>Histórico de atualizações</h3>{t.events.map(e=><div key={e.id} style={{padding:"12px 0",borderBottom:"1px solid #263449"}}><b>{statusLabel[e.to]}</b><div className="muted" style={{fontSize:12}}>{e.actor.name} · {e.createdAt.toLocaleString("pt-BR")}</div>{e.note&&<p style={{marginBottom:0}}>{e.note}</p>}</div>)}</section>
 </div>
 <section className="panel" style={{padding:20,marginTop:16}}><h2 style={{fontSize:18}}>Chat do chamado</h2><div className="chat" style={{display:"flex",gap:12,maxHeight:380,overflowY:"auto",margin:"16px 0"}}>{t.messages.map(m=><div key={m.id} className={`bubble ${m.authorId===user.id?"mine":""}`} style={{borderRadius:10,padding:12}}><b>{m.author.name}</b><span className="muted" style={{fontSize:12,marginLeft:10}}>{m.createdAt.toLocaleString("pt-BR")}</span><p style={{whiteSpace:"pre-wrap",marginBottom:0}}>{m.body}</p></div>)}{t.messages.length===0&&<p className="muted">Nenhuma mensagem ainda. Inicie a conversa abaixo.</p>}</div>
 <ChatForm ticketId={t.id}/>
 </section></div></main>;
}
import ChatForm from "./chat";
