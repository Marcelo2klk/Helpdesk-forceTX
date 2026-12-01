// Política para novas senhas humanas; senhas existentes não são invalidadas.
export function validPassword(v:string){return [...v].length>=8 && Buffer.byteLength(v)<=72 && /\p{Lu}/u.test(v) && /\p{Ll}/u.test(v) && /\p{Nd}/u.test(v) && /[\p{P}\p{S}]/u.test(v) && !["password123!","password1!","senha123!","qwerty123!","admin123!","sim12345!","demo123!"].includes(v.toLowerCase());}
