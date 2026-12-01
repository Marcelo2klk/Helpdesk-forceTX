 "use client";
import {useState} from "react";
export default function UserForm(){
 const [name,N]=useState(""),[email,E]=useState(""),[password,P]=useState(""),[role,R]=useState("COLLABORATOR"),[department,D]=useState(""),[msg,M]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault();M("");const r=await fetch("/api/users",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email,password,role,department})});const d=await r.json();if(r.ok)location.reload();else M(d.error||"Erro ao cadastrar usuário.");}
 return <form className="panel" onSubmit={submit} style={{padding:20,display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:12}}>
 <label className="muted">Nome<input className="field" value={name} onChange={e=>N(e.target.value)} required/></label>
 <label className="muted">E-mail<input className="field" type="email" value={email} onChange={e=>E(e.target.value)} required/></label>
 <label className="muted">Senha inicial (mín. 8 caracteres, maiúscula, minúscula, número e símbolo)<input className="field" type="password" minLength={8} value={password} onChange={e=>P(e.target.value)} required/></label>
 <label className="muted">Perfil<select className="field" value={role} onChange={e=>R(e.target.value)}><option value="COLLABORATOR">Colaborador</option><option value="TECHNICIAN">Técnico</option><option value="ADMIN">Administrador</option></select></label>
 <label className="muted">Setor<input className="field" value={department} onChange={e=>D(e.target.value)} placeholder="Ex.: Financeiro"/></label>
 <div style={{display:"flex",alignItems:"end"}}><button className="btn">Cadastrar usuário</button></div>
 {msg&&<p style={{color:"#fca5a5",gridColumn:"1/-1"}}>{msg}</p>}
 </form>
}