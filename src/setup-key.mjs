import fs from 'node:fs'
import path from 'node:path'
import {Writable} from 'node:stream'
import {createInterface} from 'node:readline/promises'
import {keyPath,getKey} from './gemini.mjs'
if(process.argv[2]==='check'){
 console.log(getKey()?'พบคีย์ในเครื่อง ยังไม่ได้เรียก API':'ยังไม่มีคีย์ ใช้ npm run key')
}else{
 if(!process.stdin.isTTY)throw Error('เปิด Terminal ส่วนตัวแล้วรัน npm run key')
 const rl=createInterface({input:process.stdin,output:new Writable({write(chunk,enc,cb){cb()}}),terminal:true,historySize:0})
 console.log('วาง Gemini API Key แล้วกด Enter (ซ่อนข้อความ) กด Enter เปล่าเพื่อยกเลิก')
 const value=(await rl.question('')).trim()
 rl.close()
 if(value){
  if(!/^[A-Za-z0-9_.-]{16,}$/.test(value))throw Error('ตรวจรูปแบบคีย์อีกครั้ง')
  fs.mkdirSync(path.dirname(keyPath),{recursive:true,mode:0o700})
  const tmp=keyPath+'.'+process.pid
  fs.writeFileSync(tmp,value,{mode:0o600,flag:'wx'})
  fs.renameSync(tmp,keyPath)
  console.log('บันทึกในโฟลเดอร์ส่วนตัวแล้ว')
  if(process.env.GEMINI_API_KEY||process.env.GOOGLE_API_KEY)console.log('คีย์จาก environment จะถูกใช้ก่อนคีย์ที่บันทึก')
 }
}
