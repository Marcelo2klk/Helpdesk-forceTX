import LoginForm from "./ui";
export default function LoginPage() { return <main style={{minHeight:"calc(100vh - 85px)",display:"grid",placeItems:"center",padding:24}}>
  <div className="panel login-card" style={{width:"100%",maxWidth:420,padding:32}}>
    <img className="sim-logo" src="/sim-logo.webp" alt="SIM"/><div style={{fontSize:13,color:"#60a5fa",fontWeight:700,letterSpacing:2}}>CENTRAL DE SERVIÇOS</div>
    <h1 style={{fontSize:28,margin:"10px 0 6px"}}>HelpDesk Forever</h1>
    <p className="muted" style={{marginTop:0,marginBottom:26}}>Entre para acompanhar seus chamados.</p>
    <LoginForm />{process.env.ENTRA_TENANT_ID&&<a className="btn btn-secondary" href="/api/auth/entra/start">Entrar com Microsoft 365</a>}
  </div></main>;
}