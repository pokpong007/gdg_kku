import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {setTimeout as wait} from 'node:timers/promises'
import ff from 'ffmpeg-static'
import {resume,vault} from './oauth.mjs'
import {options,claim,checkTime} from './automation.mjs'
import {plan,send} from './youtube.mjs'
import {parse,read} from './common.mjs'
let stage='ตรวจรูปแบบคำสั่งใน docs/ADVANCED.md'
function produce(demo,day){
 const root=path.resolve('output/jobs')
 fs.mkdirSync(root,{recursive:true})
 const cwd=fs.mkdtempSync(path.join(root,day+'-'))
 console.log('งานใหม่',path.relative('.',cwd))
 function copy(src,dst=src){
  const out=path.join(cwd,dst)
  fs.mkdirSync(path.dirname(out),{recursive:true})
  fs.copyFileSync(src,out)
 }
 function run(script,...args){
  execFileSync(process.execPath,[path.resolve('src',script+'.mjs'),...args],{cwd,stdio:['ignore','inherit','ignore'],timeout:1000000})
 }
 copy('config/gemini.json')
 fs.mkdirSync(path.join(cwd,'input'),{recursive:true})
 if(demo){
  copy('examples/story.json','input/story.json')

 }else{
  stage='สร้างบท • ตรวจคีย์ โมเดล โควตา และรูปแบบบท'
  copy('.agents/skills/thai-drama/SKILL.md')
  fs.writeFileSync(path.join(cwd,'input/brief.txt'),read('input/brief.txt')+'\nตอนประจำวันที่ '+day+' สร้างปมและคำเฉลยใหม่สำหรับวันนี้')
  run('story','--api')
  stage='สร้างเสียง • ตรวจสิทธิ์โมเดลและโควตา Gemini'
  run('tts')
 }
 stage='ตรวจบทและเรนเดอร์'
 parse(read(path.join(cwd,'input/story.json')))
 run('render')
 const file=path.join(cwd,'output/short.mp4')
 execFileSync(ff,['-v','error','-xerror','-i',file,'-map','0:v:0','-map','0:a:0','-f','null','-'],{stdio:'ignore',timeout:180000})
 const bytes=fs.readFileSync(file),meta=JSON.parse(read(path.join(cwd,'output/meta.json')))
 plan(bytes,meta,false)
 console.log(path.relative('.',file))
 return {bytes,meta}
}
async function main(){
 const o=options(process.argv.slice(2))
 if(!o.at){
  produce(o.mode==='demo',o.mode)
  console.log('DRY RUN • ไม่ส่ง YouTube');return
 }
 stage='ตรวจช่อง • เชื่อมบัญชีด้วย npm run yt:connect -- CHANNEL_ID'
 await resume(o.channel)
 console.log('เวลาไทย ทุกวัน',o.at,o.clock?'เผยแพร่ '+o.clock:'Private เท่านั้น','• หยุดด้วย Ctrl+C')
 while(true){
  stage='ตรวจตารางและสิทธิ์เขียนในโฟลเดอร์ส่วนตัว'
  const job=claim(vault,o,Date.now())
  if(job){
   stage='ตรวจช่องและสิทธิ์ OAuth ก่อนสร้างคลิป'
   const request=await resume(o.channel)
   const content=produce(false,job.day)
   stage='เวลาที่เหลือก่อนเผยแพร่น้อยกว่า 10 นาทีหรือข้ามวัน'
   checkTime(job,Date.now())
   stage='ตรวจ YouTube Studio ก่อนลองส่งอีกครั้ง • อาจมีคลิปหรือรายการค้างอยู่'
   const id=await send({...content,dir:vault,request,actual:o.channel,channel:o.channel,kids:o.kids,publishAt:job.publishAt})
   fs.writeFileSync(job.file,JSON.stringify({id,day:job.day,publishAt:job.publishAt}))
   console.log(job.publishAt?'YouTube รับเวลาเผยแพร่แล้ว':'Private',id)
  }
  await wait(10000)
 }
}
main().catch(()=>{console.error('หยุดงาน • '+stage);process.exitCode=1})
