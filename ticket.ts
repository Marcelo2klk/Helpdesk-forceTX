import { TicketStatus } from "@prisma/client";
export const statusLabel: Record<TicketStatus, string> = {
  OPEN: "Aberto", WAITING_ASSIGNMENT: "Aguardando atribuição", ASSIGNED: "Designado",
  IN_PROGRESS: "Em andamento", WAITING_USER: "Aguardando usuário",
  RESOLVED: "Resolvido", CLOSED: "Encerrado"
};
export const priorityLabel = { LOW: "Baixa", MEDIUM: "Média", HIGH: "Alta", URGENT: "Urgente" };