import {prisma} from "@/lib/prisma";

export async function sendTicketEmail(to: string, subject: string, html: string) {
  if(process.env.CLOUD_TEST_MODE==="true")return; // Não enfileirar mensagens sem worker na hospedagem de testes.
  await prisma.mailOutbox.create({data:{recipient:to,subject,html}});

}
export function emailLayout(content: string) {
  return `<div style="font-family:Arial,sans-serif;background:#f4f5f7;padding:28px">
    <div style="max-width:600px;margin:auto;background:white;border-radius:12px;padding:28px;color:#18202b">
    <h2 style="color:#2563eb">HelpDesk Forever</h2>${content}
    <p style="color:#64748b;font-size:12px">Mensagem automática do sistema de chamados.</p>
    </div></div>`;
}