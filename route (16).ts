import {validPassword} from "@/lib/password";
import {NextResponse} from "next/server";
import {z} from "zod";
import bcrypt from "bcryptjs";
import {Role} from "@prisma/client";
import {getCurrentUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";

const schema=z.object({
 name:z.string().trim().min(2).max(100),
 email:z.string().email().transform(v=>v.toLowerCase()),
 password:z.string().min(8).max(72).refine(validPassword),
 role:z.nativeEnum(Role),
 department:z.string().max(100).optional()
}).strict();
export async function POST(req:Request){
 const actor=await getCurrentUser();
 if(!actor||actor.role!==Role.ADMIN)return NextResponse.json({error:"Acesso restrito ao administrador."},{status:403});
 try{
  const data=schema.parse(await req.json());
  const exists=await prisma.user.findUnique({where:{email:data.email}});
  if(exists)return NextResponse.json({error:"Este e-mail já está cadastrado."},{status:409});
  const user=await prisma.$transaction(async tx=>{const result=await tx.user.create({data:{
   name:data.name,email:data.email,passwordHash:await bcrypt.hash(data.password,12),
   role:data.role,department:data.department
  },select:{id:true,name:true,email:true,role:true}});
  await tx.securityAudit.create({data:{actorId:actor.id,action:"USER_CREATE"}});return result;});
  return NextResponse.json(user,{status:201});
 }catch{return NextResponse.json({error:"Dados inválidos. A senha deve ter ao menos 8 caracteres, maiúscula, minúscula, número e símbolo."},{status:400});}
}