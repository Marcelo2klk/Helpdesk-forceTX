import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginAllowed } from "@/lib/security";
import { verifyMfa } from "@/lib/mfa";
import { createSession } from "@/lib/auth";
export async function POST(req: Request) {
 try {
  const body = z.object({email:z.string().email(),password:z.string().min(1).max(72).refine(v=>Buffer.byteLength(v)<=72),code:z.string().regex(/^\d{6}$/).optional()}).strict().parse(await req.json());
  const ip=req.headers.get("x-real-ip")||"local";
  if(!(await loginAllowed("ip",ip,100)) || !(await loginAllowed("account",body.email.toLowerCase(),10))) {await prisma.securityAudit.create({data:{action:"LOGIN_LIMIT"}});return NextResponse.json({error:"Muitas tentativas. Aguarde 15 minutos."},{status:429,headers:{"Retry-After":"900"}}); }
  const user = await prisma.user.findUnique({where:{email:body.email.toLowerCase()}});
  if(!user || !user.active || !(await bcrypt.compare(body.password,user.passwordHash)))
    {await prisma.securityAudit.create({data:{action:"LOGIN_FAILURE"}});return NextResponse.json({error:"Credenciais inválidas."},{status:401});}
  if(user.entraObjectId)return NextResponse.json({error:"Use o login Microsoft 365."},{status:403});
  if(user.role!=="COLLABORATOR" && user.mfaSecret){if(!body.code)return NextResponse.json({error:"Informe o código MFA.",mfaRequired:true},{status:401});const step=verifyMfa(user.mfaSecret,body.code||"");if(step===null||step<=user.mfaLastStep||!(await prisma.user.updateMany({where:{id:user.id,mfaLastStep:{lt:step},mfaSecret:user.mfaSecret},data:{mfaLastStep:step}})).count){await prisma.securityAudit.create({data:{actorId:user.id,action:"MFA_FAILURE"}});return NextResponse.json({error:"Código MFA inválido ou já utilizado."},{status:401});}}
  else if(user.role!=="COLLABORATOR" && process.env.REQUIRE_MFA==="true")return NextResponse.json({error:"MFA obrigatório. Solicite configuração ao administrador."},{status:403});
  await prisma.securityAudit.create({data:{actorId:user.id,action:"LOGIN_SUCCESS"}});
  await createSession(user.id);
  return NextResponse.json({ok:true});
 } catch { return NextResponse.json({error:"Dados inválidos."},{status:400}); }
}