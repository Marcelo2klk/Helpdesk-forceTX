export type Actor = {id:string;role:string};
export type TicketAccess = {requesterId:string;assigneeId:string|null;status:string};
export const staff = (u:Actor) => u.role==='ADMIN'||u.role==='TECHNICIAN';
export const canRead = (u:Actor,t:TicketAccess) => u.role==='ADMIN'||(u.role==='TECHNICIAN'&&t.assigneeId===u.id)||(u.role==='COLLABORATOR'&&t.requesterId===u.id);
export const canNote = (u:Actor,t:TicketAccess) => staff(u)&&canRead(u,t);
export const canReopen = (u:Actor,t:TicketAccess) => canRead(u,t)&&(u.role==='ADMIN'||t.requesterId===u.id)&&['RESOLVED','CLOSED'].includes(t.status);
export const canRate = (u:Actor,t:TicketAccess) => t.requesterId===u.id&&['RESOLVED','CLOSED'].includes(t.status);
export const allowedFile = (name:string,bytes:Uint8Array) => {
 if(bytes.length===0||bytes.length>5*1024*1024||name.length>150||/[\x00-\x1f\x7f/\\]/.test(name))return null;
 const starts=(a:number[])=>a.every((v,i)=>bytes[i]===v);
 if(/\.png$/i.test(name)&&starts([137,80,78,71,13,10,26,10]))return 'image/png';
 if(/\.jpe?g$/i.test(name)&&starts([255,216,255]))return 'image/jpeg';
 if(/\.pdf$/i.test(name)&&starts([37,80,68,70,45]))return 'application/pdf';
 return null;
};
export const safeCell=(s:unknown)=>{const v=String(s??'');return /^[\s]*[=+\-@]/.test(v)||/^[\t\r\n]/.test(v)?"'"+v:v};
