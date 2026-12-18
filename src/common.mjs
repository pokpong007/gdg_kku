import fs from 'node:fs'
export const read=p=>fs.readFileSync(p,'utf8')
export function validate(s){
 if(!Array.isArray(s?.scenes)||s.scenes.length!==6)throw Error('ต้องมี 6 ฉาก')
 function field(v,n){
  if(typeof v!=='string'||!v.trim()||v.length>n||/[<>\r\n]/.test(v))throw Error('ตรวจข้อความ ความยาวสูงสุด '+n+' ตัวอักษร → '+v)
 }
 field(s.title,90);field(s.note,24)
 for(const a of s.scenes){field(a.voice,110);field(a.caption,32);field(a.emotion,40)}
 return s
}
export function parse(raw){
 return validate(JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1)))
}
