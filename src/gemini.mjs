import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {read} from './common.mjs'
export const keyPath=path.join(os.homedir(),'.rainlab','gemini.key')
export function getKey(){
 return (process.env.GEMINI_API_KEY||process.env.GOOGLE_API_KEY||(fs.existsSync(keyPath)?read(keyPath):'')).trim()
}
export const config=JSON.parse(read('config/gemini.json'))
export function speech(a,c=config){
 return {model:c.ttsModel,input:[{type:'user_input',content:[{type:'text',text:a.voice,annotations:[{type:'speech_metadata',style:c.style+' อารมณ์ '+a.emotion}]}]}],response_format:{type:'audio'},generation_config:{speech_config:[{voice:c.voice}]}}
}
export function wavPath(a,c=config){
 return 'output/gemini/'+createHash('sha256').update(JSON.stringify(speech(a,c))).digest('hex')+'.wav'
}
export async function generate(body,type,transport=fetch){
 const key=getKey()
 if(!key)throw Error('ยังไม่มีคีย์ ใช้ npm run key ใน Terminal ส่วนตัว')
 let r
 try{
  r=await transport('https://generativelanguage.googleapis.com/v1beta/interactions',{method:'POST',redirect:'error',signal:AbortSignal.timeout(120000),headers:{'Content-Type':'application/json','x-goog-api-key':key,'Api-Revision':'2026-05-20'},body:JSON.stringify({...body,store:false})})
 }catch{throw Error('ติดต่อ Gemini ไม่สำเร็จ ตรวจอินเทอร์เน็ตและเวลาเชื่อมต่อ')}
 if(!r.ok)throw Error('Gemini HTTP '+r.status+' '+({400:'ตรวจคีย์และค่ารุ่นใน config/gemini.json',401:'ตรวจคีย์',403:'ตรวจสิทธิ์โครงการและคีย์',404:'ตรวจชื่อรุ่นและสิทธิ์ใช้งาน',429:'โควตาหมดหรือส่งถี่เกินไป หยุดพักก่อน'}[r.status]||'ตรวจสถานะบริการ'))
 const json=await r.json()
 const parts=(json.steps||[]).filter(x=>x.type==='model_output').flatMap(x=>x.content||[]).filter(x=>x.type===type)
 if(type==='text')return parts.map(x=>x.text).join('')
 const b=Buffer.from(parts.at(-1)?.data||'','base64')
 if(b.length<=44||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WAVE')throw Error('ไม่ได้รับเสียง WAV ที่ใช้งานได้')
 return b
}
