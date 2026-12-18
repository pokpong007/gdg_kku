import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {plan,send} from '../src/youtube.mjs'
import {parse,read} from '../src/common.mjs'
const bytes=Buffer.alloc(8388610),meta={title:'ทดสอบ',description:'ฝนตก'},channel='UC'+'a'.repeat(22)
bytes.write('ftyp',4)
test('story',()=>{
 assert.equal(parse(read('input/story.json')).scenes.length,6)
 assert.throws(()=>parse('{"scenes":[]}'))
})
test('private only',()=>{
 const p=plan(bytes,{...meta,privacyStatus:'public'},false)
 assert.equal(p.body.status.privacyStatus,'private')
 assert.throws(()=>plan(Buffer.alloc(10),meta,false))
})
test('channel, chunks and duplicate',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rain-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 const calls=[]
 const input={dir,channel,actual:channel,bytes,meta,kids:false,request:async o=>{
 calls.push(o)
 if(o.method==='POST')return {headers:{location:'https://www.googleapis.com/test'}}
 if(calls.length===2)return {status:308,headers:{range:'bytes=0-8388607'}}
 return {status:201,data:{id:'example',status:{privacyStatus:'private'}}}
 }}
 await assert.rejects(send({...input,actual:'wrong'}))
 assert.equal(calls.length,0)
 assert.equal(await send(input),'example')
 assert.equal(calls[2].headers['Content-Range'],'bytes 8388608-8388609/8388610')
 await assert.rejects(send(input),{code:'EEXIST'})
 assert.equal(calls.length,3)
})
test('draw every scene',async()=>{
 const {draw}=await import('../src/art.mjs')
 const s=parse(read('input/story.json'))
 s.scenes.forEach((_,i)=>assert.equal(draw(i,1,.6,s).width,720))
})
test('Gemini speech cache and response',async t=>{
 const {speech,wavPath,generate,config}=await import('../src/gemini.mjs')
 const a=parse(read('input/story.json')).scenes[0]
 assert.notEqual(wavPath(a),wavPath({...a,emotion:'อื่น'}))
 assert.notEqual(wavPath(a),wavPath(a,{...config,voice:'Puck'}))
 assert.equal(wavPath(a),wavPath({...a,caption:'เปลี่ยนเฉพาะภาพ'}))
 const old=process.env.GEMINI_API_KEY
 t.after(()=>{if(old===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=old})
 process.env.GEMINI_API_KEY='offline-fixture'
 // One silent PCM sample, mono, 24 kHz, 16-bit.
 const wav=Buffer.alloc(46)
 wav.write('RIFF')
 wav.writeUInt32LE(wav.length-8,4)
 wav.write('WAVEfmt ',8)
 wav.writeUInt32LE(16,16)
 wav.writeUInt16LE(1,20)
 wav.writeUInt16LE(1,22)
 wav.writeUInt32LE(24000,24)
 wav.writeUInt32LE(48000,28)
 wav.writeUInt16LE(2,32)
 wav.writeUInt16LE(16,34)
 wav.write('data',36)
 wav.writeUInt32LE(2,40)
 let sent
 const result=await generate(speech(a),'audio',async(url,opts)=>{
  sent=opts
  return {ok:true,json:async()=>({steps:[{type:'model_output',content:[{type:'audio',data:wav.toString('base64')}]}]})}
 })
 assert.deepEqual(result,wav)
 assert.equal(sent.headers['x-goog-api-key'],'offline-fixture')
 assert.equal(sent.body.includes('offline-fixture'),false)
 assert.equal(JSON.parse(sent.body).input[0].content[0].text,a.voice)
 await assert.rejects(generate(speech(a),'audio',async()=>({ok:false,status:429})),/429/)
 await assert.rejects(generate(speech(a),'audio',async()=>({ok:true,json:async()=>({steps:[]})})),/WAV/)
})
