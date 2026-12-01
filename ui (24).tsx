 "use client";
import { useState } from "react";
export default function LoginForm(){
 const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
 const [code,setCode]=useState(""); const [needsMfa,setNeedsMfa]=useState(false);
 const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");
  try { const r=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password,...(code?{code}:{})})});
  const d=await r.json(); if(r.ok) location.href="/central"; else {if(d.mfaRequired)setNeedsMfa(true);setError(d.error||"Falha no login");} } catch {setError("Não foi possível conectar ao servidor. Tente novamente.");} finally {setBusy(false);}
 }
 return <form onSubmit={submit} style={{display:"grid",gap:14}}>
  <label className="muted">E-mail<input className="field" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@empresa.com"/></label>
  <label className="muted">Senha<input className="field" type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Sua senha"/></label>
  {needsMfa&&<label className="muted">Código MFA<input className="field" inputMode="numeric" maxLength={6} value={code} onChange={e=>setCode(e.target.value)} required/></label>}
  {error&&<p style={{color:"#fca5a5",margin:0}}>{error}</p>}
  <button className="btn" disabled={busy}>{busy?"Entrando...":"Entrar no sistema"}</button>
 </form>
}