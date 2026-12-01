import {createHmac,randomBytes,createCipheriv,createDecipheriv,timingSafeEqual} from "node:crypto";
const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function newMfaSecret(){return randomBytes(20);}
export function base32(b:Buffer){let bits=0,v=0,out="";for(const byte of b){v=(v<<8)|byte;bits+=8;while(bits>=5){bits-=5;out+=alphabet[(v>>bits)&31];}}if(bits)out+=alphabet[(v<<(5-bits))&31];return out;}
function key(){const k=process.env.MFA_ENCRYPTION_KEY||"";if(!/^[a-f0-9]{64}$/i.test(k))throw new Error("MFA_ENCRYPTION_KEY inválida");return Buffer.from(k,"hex");}
export function seal(b:Buffer){const iv=randomBytes(12),c=createCipheriv("aes-256-gcm",key(),iv);return Buffer.concat([iv,c.update(b),c.final(),c.getAuthTag()]).toString("base64url");}
export function unseal(s:string){const b=Buffer.from(s,"base64url"),d=createDecipheriv("aes-256-gcm",key(),b.subarray(0,12));d.setAuthTag(b.subarray(-16));return Buffer.concat([d.update(b.subarray(12,-16)),d.final()]);}
export function totp(secret:Buffer,step:number){const b=Buffer.alloc(8);b.writeBigUInt64BE(BigInt(step));const h=createHmac("sha1",secret).update(b).digest(),o=h[h.length-1]&15;return String((h.readUInt32BE(o)&0x7fffffff)%1000000).padStart(6,"0");}
export function verifyMfa(sealed:string,code:string){if(!/^\d{6}$/.test(code))return null;const secret=unseal(sealed),step=Math.floor(Date.now()/30000);for(const n of [step,step-1,step+1])if(timingSafeEqual(Buffer.from(totp(secret,n)),Buffer.from(code)))return n;return null;}
