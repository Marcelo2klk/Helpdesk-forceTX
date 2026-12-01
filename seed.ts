import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL || "admin@empresa.com").toLowerCase();
  const password=process.env.ADMIN_PASSWORD;
  if(!password || password.length<12) throw new Error("Configure ADMIN_PASSWORD com 12 ou mais caracteres");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    await prisma.user.create({
      data: {
        name: "Administrador",
        email,
        passwordHash: await bcrypt.hash(password, 12),
        role: Role.ADMIN,
        department: "Tecnologia da Informação"
      }
    });
  }
  console.log("Seed concluído. Login inicial:",email);
  console.log("Altere a senha inicial imediatamente após o primeiro acesso.");
}
main().finally(() => prisma.$disconnect());