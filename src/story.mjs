import {generate,config} from './gemini.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {read,parse} from './common.mjs'
const prompt=[read('.agents/skills/thai-drama/SKILL.md'),read('input/brief.txt'),'ตอบเป็น JSON เท่านั้น ไม่ใช้เครื่องมือ ไม่แก้ไฟล์'].join('\n')
const raw=process.argv.includes('--api')?await generate({model:config.textModel,input:prompt},'text'):execFileSync('agy',['--model',process.env.AGY_MODEL||'gemini-4-neon-low','--print-timeout','180s','-p',prompt],{encoding:'utf8',stdio:['ignore','pipe','inherit']})
const s=parse(raw)
if(fs.existsSync('input/story.json'))fs.copyFileSync('input/story.json','input/previous-'+Date.now()+'.json')
fs.writeFileSync('input/story.json',JSON.stringify(s,null,2))
console.log(s.title,s.scenes)
