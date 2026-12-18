import fs from 'node:fs'
import {read,validate} from './common.mjs'
import {speech,wavPath,generate,config} from './gemini.mjs'
const arg=process.argv[2]
if(arg&&!/^[1-6]$/.test(arg))throw Error('ระบุหมายเลขฉาก 1 ถึง 6')
const s=validate(JSON.parse(read('input/story.json')))
fs.mkdirSync('output/gemini',{recursive:true})
console.log(config.ttsModel,config.voice)
for(const [i,a] of s.scenes.entries()){
 const n=i+1
 if(arg&&Number(arg)!==n)continue
 const file=wavPath(a)
 if(fs.existsSync('input/voice/'+n+'.wav')){console.log(n,'ใช้เสียงที่อัดเอง ข้ามการเรียก API');continue}
 if(!fs.existsSync(file)){
  console.log('กำลังสร้างเสียงฉาก',n)
  const bytes=await generate(speech(a),'audio')
  fs.writeFileSync(file+'.part',bytes)
  fs.renameSync(file+'.part',file)
 }else console.log(n,'ใช้เสียงเดิม')
 const preview='output/scene-'+n+'.wav'
 fs.copyFileSync(file,preview)
 console.log(preview)
}
