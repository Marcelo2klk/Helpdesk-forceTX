import {validPassword} from "@/lib/password";
import {NextResponse} from "next/server";
import bcrypt from "bcryptjs";
import {z} from "zod";
import {getCurrentUser,destroySession} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
import {loginAllowed} from "@/lib/security";
export async function POST(req:Request){
 const u=await getCurrentUser();if(!u)return NextResponse.json({error:"Não autenticado"},{status:401});
 if(!await loginAllowed("password",u.id,5))return NextResponse.json({error:"Aguarde 15 minutos"},{status:429});
 const parsed=z.object({current:z.string().max(72).refine(v=>Buffer.byteLength(v)<=72),password:z.string().min(8).max(72).refine(validPassword)}).safeParse(await req.json().catch(()=>null));
 if(!parsed.success)return NextResponse.json({error:"Senha nova: mínimo 8 caracteres, maiúscula, minúscula, número e símbolo e máximo 72 bytes"},{status:400});
 const old=await prisma.user.findUnique({where:{id:u.id}});
 if(!old||!await bcrypt.compare(parsed.data.current,old.passwordHash)||parsed.data.current===parsed.data.password)return NextResponse.json({error:"Senha atual incorreta ou nova senha igual"},{status:400});
 const passwordHash=await bcrypt.hash(parsed.data.password,12);
 await prisma.$transaction(async tx=>{const changed=await tx.user.updateMany({where:{id:u.id,passwordHash:old.passwordHash},data:{passwordHash}});if(changed.count!==1)throw new Error("Senha alterada simultaneamente");await tx.session.deleteMany({where:{userId:u.id}});});
 await destroySession();return NextResponse.json({ok:true});
}
