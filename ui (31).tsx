 "use client";
import {useState} from "react";
export default function NewTicketForm(){
 const [title,S]=useState(""),[description,D]=useState(""),[category,C]=useState("Computador"),[priority,P]=useState("MEDIUM"),[error,E]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault();E("");const r=await fetch("/api/tickets",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title,description,category,priority})});const d=await r.json();if(r.ok)location.href=`/tickets/${d.id}`;else E(d.error||"Não foi possível abrir o chamado.");}
 return <form className="panel" onSubmit={submit} style={{padding:22,display:"grid",gap:16}}>
 <label className="muted">Título<input className="field" required maxLength={120} value={title} onChange={e=>S(e.target.value)} placeholder="Ex.: Computador não liga"/></label>
 <label className="muted">Categoria<select className="field" value={category} onChange={e=>C(e.target.value)}>{["Computador","Impressora","Internet / Rede","Sistema / Software","E-mail","Acesso / Senha","Telefonia","Outro"].map(x=><option key={x}>{x}</option>)}</select></label>
 <label className="muted">Prioridade<select className="field" value={priority} onChange={e=>P(e.target.value)}><option value="LOW">Baixa</option><option value="MEDIUM">Média</option><option value="HIGH">Alta</option><option value="URGENT">Urgente</option></select></label>
 <label className="muted">Descrição<textarea className="field" required rows={6} value={description} onChange={e=>D(e.target.value)} placeholder="Informe o que aconteceu, quando começou e mensagens de erro..."/></label>
 {error&&<p style={{color:"#fca5a5"}}>{error}</p>}<button className="btn">Registrar chamado</button>
 </form>
}