 "use client";
import {useState,useEffect} from "react";
import {useRouter} from "next/navigation";
export default function ChatForm({ticketId}:{ticketId:string}){
 const router=useRouter();
 useEffect(()=>{const timer=setInterval(()=>router.refresh(),4000);return ()=>clearInterval(timer)},[router]);
 const [body,S]=useState(""),[err,E]=useState(""),[busy,B]=useState(false);
 async function send(e:React.FormEvent){e.preventDefault();if(busy||!body.trim())return;E("");B(true);try{const r=await fetch(`/api/tickets/${ticketId}/messages`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({body})});if(r.ok){S("");router.refresh()}else E("Não foi possível enviar a mensagem.");}catch{E("Conexão indisponível. Tente novamente.")}finally{B(false)}}
 return <><p className="muted">● Atualização automática a cada 4 segundos</p><form onSubmit={send} style={{display:"flex",gap:10,flexWrap:"wrap"}}><input className="field" style={{flex:1,minWidth:200}} value={body} onChange={e=>S(e.target.value)} placeholder="Digite sua mensagem..." required maxLength={4000}/><button className="btn" disabled={busy||!body.trim()}>{busy?"Enviando…":"Enviar"}</button>{err&&<span style={{color:"#fca5a5"}}>{err}</span>}</form><div className="filter-row">{["Olá! Estou verificando o chamado.","Pode enviar mais detalhes, por favor?","Obrigado pelo retorno!"].map(t=><button type="button" key={t} className="btn btn-secondary" onClick={()=>S(t)}>{t}</button>)}</div></>
}