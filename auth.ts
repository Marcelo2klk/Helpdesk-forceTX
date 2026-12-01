import { randomBytes, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
const COOKIE = "helpdesk_session";
const hash = (token:string) => createHash("sha256").update(token).digest("hex");
export async function destroySession() {
 const jar=await cookies(); const token=jar.get(COOKIE)?.value;
 if(token) await prisma.session.deleteMany({where:{id:hash(token)}});
 jar.delete(COOKIE);
}
export async function createSession(userId:string) {
 await destroySession();
 const token=randomBytes(32).toString("hex"); const expiresAt=new Date(Date.now()+8*3600000);
 await prisma.session.create({data:{id:hash(token),userId,expiresAt}});
 (await cookies()).set(COOKIE,token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",expires:expiresAt});
}
export async function getCurrentUser(){
 const token=(await cookies()).get(COOKIE)?.value;
 if(!token||!/^[a-f0-9]{64}$/.test(token))return null;
 const session=await prisma.session.findFirst({where:{id:hash(token),expiresAt:{gt:new Date()},user:{active:true}},select:{user:{select:{id:true,name:true,email:true,role:true,department:true}}}});
 return session?.user??null;
}
export async function requireUser(){const u=await getCurrentUser();if(!u)throw new Error("Não autenticado");return u;}
