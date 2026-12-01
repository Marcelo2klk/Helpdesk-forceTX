import {NextResponse} from "next/server";
import {cookies} from "next/headers";
import bcrypt from "bcryptjs";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {getCurrentUser,destroySession} from "@/lib/auth";
import {loginAllowed} from "@/lib/security";
import {newMfaSecret,base32,seal,verifyMfa} from "@/lib/mfa";
export async function POST(req:Request){
 const u=await getCurrentUser();if(!u)return NextResponse.json({error:"Não autenticado"},{status:401});
 if(u.role==="COLLABORATOR")return NextResponse.json({error:"MFA indisponível para colaboradores."},{status:403});
 if(!await loginAllowed("mfa-enroll",u.id,10))return NextResponse.json({error:"Aguarde 15 minutos"},{status:429});
 const parsed=z.object({password:z.string().min(1).max(72).refine(v=>Buffer.byteLength(v)<=72),code:z.string().regex(/^\d{6}$/).optional()}).strict().safeParse(await req.json().catch(()=>null));
 if(!parsed.success)return NextResponse.json({error:"Dados inválidos"},{status:400});
 const user=await prisma.user.findUnique({where:{id:u.id}});if(!user||user.mfaSecret||!await bcrypt.compare(parsed.data.password,user.passwordHash))return NextResponse.json({error:"Operação não autorizada ou MFA já ativo"},{status:403});
 const jar=await cookies();
 if(!parsed.data.code){const secret=newMfaSecret();jar.set("mfa_pending",seal(Buffer.from(JSON.stringify({id:u.id,secret:seal(secret),exp:Date.now()+300000}))),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/api/auth/mfa",maxAge:300});return NextResponse.json({secret:base32(secret)});}
 try{const {unseal}=await import("@/lib/mfa");const pending=JSON.parse(unseal(jar.get("mfa_pending")?.value||"").toString());if(pending.id!==u.id||pending.exp<Date.now())throw Error();const step=verifyMfa(pending.secret,parsed.data.code);if(step===null)throw Error();await prisma.$transaction(async tx=>{if(!(await tx.user.updateMany({where:{id:u.id,mfaSecret:null,passwordHash:user.passwordHash},data:{mfaSecret:pending.secret,mfaLastStep:step}})).count)throw Error();await tx.session.deleteMany({where:{userId:u.id}});await tx.securityAudit.create({data:{actorId:u.id,action:"MFA_ENABLED"}});});jar.set("mfa_pending","",{path:"/api/auth/mfa",maxAge:0});await destroySession();return NextResponse.json({ok:true});}catch{return NextResponse.json({error:"Código inválido ou configuração expirada"},{status:400});}
}
