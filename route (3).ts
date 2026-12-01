import {NextResponse} from "next/server";
import {cookies} from "next/headers";
import {entraConfig,random,challenge} from "@/lib/entra";
import {seal} from "@/lib/mfa";
export async function GET(){try{const c=entraConfig(),state=random(),nonce=random(),verifier=random();(await cookies()).set("entra_pending",seal(Buffer.from(JSON.stringify({state,nonce,verifier,expires:Date.now()+300000}))),{httpOnly:true,secure:true,sameSite:"lax",path:"/api/auth/entra/callback",maxAge:300});const u=new URL(`https://login.microsoftonline.com/${c.tenant}/oauth2/v2.0/authorize`);u.search=new URLSearchParams({client_id:c.client,response_type:"code",response_mode:"query",redirect_uri:c.redirect,scope:"openid profile",state,nonce,code_challenge:challenge(verifier),code_challenge_method:"S256"}).toString();return NextResponse.redirect(u);}catch{return NextResponse.json({error:"Login Microsoft não configurado"},{status:503});}}
