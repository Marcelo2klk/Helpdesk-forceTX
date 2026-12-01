 "use client";
import {useState} from "react";
export default function TicketControls({ticketId,role,status,technicians}:{ticketId:string,role:string,status:string,technicians:{id:string,name:string}[]}){
 const [newStatus,S]=useState(status),[assignee,A]=useState(""),[note,N]=useState(""),[msg,M]=useState("");
 async function update(){const r=await fetch(`/api/tickets/${ticketId}/manage`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:newStatus,assigneeId:assignee||undefined,note})});const d=await r.json();if(r.ok)location.reload();else M(d.error||"Erro ao atualizar");}
 if(role==="COLLABORATOR")return null;
 return <div style={{borderTop:"1px solid #334155",paddingTop:16,marginTop:16,display:"grid",gap:10}}>
 <h3 style={{margin:0}}>Gerenciar atendimento</h3>
 {role==="ADMIN"&&<label className="muted">Designar técnico<select className="field" value={assignee} onChange={e=>A(e.target.value)}><option value="">Manter responsável atual</option>{technicians.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>}
 <label className="muted">Status<select className="field" value={newStatus} onChange={e=>S(e.target.value)}>{["OPEN","WAITING_ASSIGNMENT","ASSIGNED","IN_PROGRESS","WAITING_USER","RESOLVED","CLOSED"].map(s=><option key={s} value={s}>{({OPEN:"Aberto",WAITING_ASSIGNMENT:"Aguardando atribuição",ASSIGNED:"Designado",IN_PROGRESS:"Em andamento",WAITING_USER:"Aguardando usuário",RESOLVED:"Resolvido",CLOSED:"Encerrado"} as Record<string,string>)[s]}</option>)}</select></label>
 <label className="muted">Atualização / observação<textarea className="field" rows={2} value={note} onChange={e=>N(e.target.value)} placeholder="Descreva o que foi feito..."/></label>
 {msg&&<p style={{color:"#fca5a5"}}>{msg}</p>}<button className="btn" onClick={update}>Salvar atualização</button>
 </div>
}