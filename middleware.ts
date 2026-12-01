import {NextRequest,NextResponse} from "next/server";
export function middleware(req:NextRequest){
 if(!["GET","HEAD","OPTIONS"].includes(req.method)){
  let expected:string;
  try{expected=new URL(process.env.APP_URL||"http://localhost:3000").origin;}catch{return new NextResponse("Configuração inválida",{status:503});}
  if(req.headers.get("origin")!==expected)return new NextResponse("Origem não autorizada",{status:403});
 }
 const response=NextResponse.next();response.headers.set("Cache-Control","no-store");return response;
}
export const config={matcher:["/api/:path*","/dashboard/:path*","/tickets/:path*","/admin/:path*","/login/:path*","/account/:path*","/central/:path*","/enterprise/:path*","/mfa/:path*"]};
