import fs from 'node:fs'
import {createHash} from 'node:crypto'
export function plan(bytes,meta,kids){
 if(bytes.toString('ascii',4,8)!=='ftyp')throw Error('ต้องเป็น MP4')
 if(typeof meta.title!=='string'||!meta.title.trim()||meta.title.length>100||typeof meta.description!=='string'||meta.description.length>5000||/[<>]/.test(meta.title+meta.description))throw Error('ตรวจ meta.json')
 return {hash:createHash('sha256').update(bytes).digest('hex'),body:{
 snippet:{title:meta.title,description:meta.description,categoryId:'1',defaultLanguage:'th',defaultAudioLanguage:'th'},
 status:{privacyStatus:'private',containsSyntheticMedia:true,selfDeclaredMadeForKids:kids}}}
}
export async function send({bytes,meta,kids,channel,actual,request,dir,publishAt}){
 if(!/^UC[\w-]{22}$/.test(channel)||actual!==channel||typeof kids!=='boolean')throw Error('ตรวจช่องและกลุ่มผู้ชม')
 const {hash,body}=plan(bytes,meta,kids)
 fs.mkdirSync(dir,{recursive:true})
 if(publishAt!==undefined){
  if(typeof publishAt!=='string'||!Number.isFinite(Date.parse(publishAt))||Date.parse(publishAt)<=Date.now()+60000)throw Error('เวลาเผยแพร่ต้องอยู่ในอนาคต')
  body.status.publishAt=new Date(publishAt).toISOString()
 }
 const path=dir+'/'+channel+'-'+hash+'.json'
 fs.writeFileSync(path,JSON.stringify({state:'pending'}),{flag:'wx',mode:0o600})
 const start=await request({url:'https://www.googleapis.com/upload/youtube/v3/videos?part=snippet,status&uploadType=resumable&notifySubscribers=false',method:'POST',data:body,headers:{'X-Upload-Content-Type':'video/mp4','X-Upload-Content-Length':String(bytes.length)}})
 const url=start.headers.get?.('location')||start.headers.location
 if(new URL(url).origin!=='https://www.googleapis.com')throw Error('unexpected upload URL')
 const step=8*1024*1024
 for(let offset=0;offset<bytes.length;){
  const end=Math.min(offset+step,bytes.length)
  const r=await request({url,method:'PUT',data:bytes.subarray(offset,end),headers:{'Content-Type':'video/mp4','Content-Length':String(end-offset),'Content-Range':'bytes '+offset+'-'+(end-1)+'/'+bytes.length},redirect:'manual',validateStatus:n=>[200,201,308].includes(n)})
  if(r.status===308){
   const range=r.headers.get?.('range')||r.headers.range
   if(range!=='bytes=0-'+(end-1))throw Error('unexpected offset')
   offset=end;continue
  }
  if(!r.data.id||r.data.status?.privacyStatus!=='private')throw Error('ตรวจสถานะใน Studio')
  const accepted=!publishAt||Date.parse(r.data.status.publishAt)===Date.parse(publishAt)
  fs.writeFileSync(path,JSON.stringify({id:r.data.id,state:publishAt&&accepted?'scheduled':'private',publishAt:accepted?publishAt:undefined}))
  if(!accepted)throw Error('ตรวจเวลาใน Studio')
  return r.data.id
 }
 throw Error('ตรวจ Studio ก่อนลองใหม่')
}
