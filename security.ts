import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
export function escapeHtml(s:string){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));}
export async function loginAllowed(scope:string, value:string, max:number){
 const key=createHash("sha256").update(scope+":"+value).digest("hex");
 const expiresAt=new Date(Date.now()+15*60000);
 const rows=await prisma.$queryRaw<{count:number}[]>`INSERT INTO "LoginLimit" ("key","count","expiresAt") VALUES (${key},1,${expiresAt}) ON CONFLICT ("key") DO UPDATE SET "count"=CASE WHEN "LoginLimit"."expiresAt" <= NOW() THEN 1 ELSE LEAST("LoginLimit"."count"+1,1000000) END, "expiresAt"=CASE WHEN "LoginLimit"."expiresAt" <= NOW() THEN EXCLUDED."expiresAt" ELSE "LoginLimit"."expiresAt" END RETURNING "count"`;
 return rows[0].count<=max;
}
