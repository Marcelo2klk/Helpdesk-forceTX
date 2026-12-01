import {redirect} from "next/navigation";
import {getCurrentUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
import {Role} from "@prisma/client";
import UserForm from "./ui";
import UserActions from "./actions";
export default async function UsersPage(){
 const u=await getCurrentUser();if(!u)redirect("/login");if(u.role!==Role.ADMIN)redirect("/dashboard");
 const users=await prisma.user.findMany({orderBy:{createdAt:"desc"},select:{id:true,name:true,email:true,role:true,department:true,active:true}});
 const labels={ADMIN:"Administrador",TECHNICIAN:"Técnico",COLLABORATOR:"Colaborador"};
 return <main style={{maxWidth:1450,margin:"36px auto",padding:24}}><a className="muted" href="/dashboard">← Painel</a><h1>Usuários e equipe</h1><p className="muted">Cadastre colaboradores e técnicos. O acesso é liberado conforme o perfil.</p><UserForm/>
 <section className="panel" style={{padding:20,marginTop:18}}><h2 style={{fontSize:18}}>Usuários cadastrados</h2><div style={{overflowX:"auto"}}><table style={{width:"100%",textAlign:"left",borderCollapse:"collapse"}}><thead><tr className="muted">{["Nome","E-mail","Perfil","Setor","Situação","Ações"].map(x=><th key={x} style={{padding:10,borderBottom:"1px solid #334155"}}>{x}</th>)}</tr></thead><tbody>{users.map(x=><tr key={x.id}>{[x.name,x.email,labels[x.role],x.department||"—",x.active?"Ativo":"Inativo"].map((v,i)=><td key={i} style={{padding:10,borderBottom:"1px solid #263449"}}>{v}</td>)}<td style={{padding:10}}><UserActions user={x} self={x.id===u.id}/></td></tr>)}</tbody></table></div></section></main>
}