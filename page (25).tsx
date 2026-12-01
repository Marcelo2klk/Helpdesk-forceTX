import {getCurrentUser} from "@/lib/auth";
import {redirect} from "next/navigation";
import MFA from "./ui";
export default async function Page(){const u=await getCurrentUser();if(!u)redirect("/login");if(u.role==="COLLABORATOR")redirect("/central");return <MFA/>;}
