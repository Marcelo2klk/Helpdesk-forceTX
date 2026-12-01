import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import NewTicketForm from "./ui";
export default async function NewTicket(){const u=await getCurrentUser();if(!u)redirect("/login");return <main style={{maxWidth:760,margin:"40px auto",padding:24}}><a href="/dashboard" className="muted">← Voltar ao painel</a><h1>Novo chamado</h1><p className="muted">Descreva o problema para a equipe de TI.</p><NewTicketForm/></main>}