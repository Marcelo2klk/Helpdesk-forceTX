import {redirect} from "next/navigation";
import {getCurrentUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
export default async function Security(){const u=await getCurrentUser();if(!u||u.role!=="ADMIN")redirect("/dashboard");const events=await prisma.securityAudit.findMany({orderBy:{createdAt:"desc"},take:200});return <main style={{maxWidth:900,margin:"40px auto",padding:24}}><a href="/dashboard">Voltar</a><h1>Auditoria de segurança</h1><p>Últimos 200 eventos. Falhas e bloqueios de login devem ser revisados.</p><section className="panel" style={{padding:20}}>{events.map(e=><p key={e.id}>{e.createdAt.toLocaleString("pt-BR")} · {e.action} · {e.actorId||"Anônimo"}</p>)}</section></main>}
