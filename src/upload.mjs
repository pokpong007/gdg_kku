import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {read} from './common.mjs'
import {plan,send} from './youtube.mjs'
const bytes=fs.readFileSync('output/short.mp4'),meta=JSON.parse(read('output/meta.json'))
const [flag,channel,audience]=process.argv.slice(2)
if(!flag)console.log('DRY RUN • ไม่ส่งไฟล์',plan(bytes,meta,'เลือก kids หรือ general ก่อนส่งจริง'))
else{
 if(flag!=='--send'||!/^UC[\w-]{22}$/.test(channel)||!['kids','general'].includes(audience))throw Error('ใช้ --send CHANNEL_ID kids หรือ general')
 const dir=path.join(os.homedir(),'.rainlab')
 try{
  const {authenticate}=await import('@google-cloud/local-auth')
  const auth=await authenticate({keyfilePath:path.join(dir,'client.json'),scopes:['https://www.googleapis.com/auth/youtube.upload','https://www.googleapis.com/auth/youtube.readonly']})
  const request=o=>auth.request({...o,retry:false})
  const ch=await request({url:'https://www.googleapis.com/youtube/v3/channels?mine=true&part=id'})
  const actual=ch.data.items?.length===1?ch.data.items[0].id:null
  console.log('private',await send({bytes,meta,channel,actual,kids:audience==='kids',request,dir}))
 }catch(e){
  console.error(e.code==='EEXIST'?'มีประวัติคลิปนี้แล้ว ตรวจ Studio ก่อน':'ส่งไม่สำเร็จ ตรวจ client.json ช่องที่เลือก และสถานะใน Studio ก่อนลองอีกครั้ง',e.response?.status||'')
  process.exitCode=1
 }
}
