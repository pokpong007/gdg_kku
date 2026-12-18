import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {options,claim,checkTime} from '../src/automation.mjs'
import {verify} from '../src/oauth.mjs'
import {send} from '../src/youtube.mjs'
const channel='UC'+'a'.repeat(22),now=Date.parse('2035-02-01T01:00:00Z')
function tmp(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'auto-'))
 t.after(()=>fs.rmSync(dir,{force:true,recursive:true}));return dir
}
test('demo default, explicit channel and audience, future local time',()=>{
 assert.equal(options([]).mode,'demo')
 assert.equal(options(['--generate']).mode,'generate')
 for(const bad of [['--schedule'],['--private','bad','kids','00:00'],['--private',channel,'all','10:00'],['--private',channel,'kids','25:00'],['--schedule',channel,'kids','10:00','09:00']])assert.throws(()=>options(bad))
})
test('one reservation per Thai day even across restarts and modes',t=>{
 const dir=tmp(t),o=options(['--schedule',channel,'general','08:00','18:00'])
 assert.equal(claim(dir,o,now-60000),undefined)
 const job=claim(dir,o,now)
 assert.equal(job.publishAt,'2035-02-01T11:00:00.000Z')
 checkTime(job,now)
 assert.throws(()=>checkTime(job,Date.parse(job.publishAt)-5000))
 const priv=options(['--private',channel,'kids','08:00'])
 assert.equal(claim(dir,priv,now),undefined)
 assert.equal(claim(dir,priv,now+86400000).publishAt,undefined)
})
test('OAuth rejects wrong channel',async()=>{
 await assert.rejects(verify({request:async()=>({data:{items:[{id:'other'}]}})},channel))
})
test('schedule must be acknowledged and private mode omits publishAt',async t=>{
 for(const mode of ['private','scheduled','missing']){
  const publishAt=mode==='private'?undefined:new Date(Date.now()+3600000).toISOString()
  let body
  const request=async o=>{
   if(o.method==='POST'){body=o.data;return {headers:{location:'https://www.googleapis.com/test'}}}
   return {status:200,data:{id:'sample',status:{privacyStatus:'private',publishAt:mode==='missing'?undefined:publishAt}}}
  }
  const args={bytes:Buffer.from('0000ftyp'),meta:{title:'demo',description:''},kids:false,channel,actual:channel,dir:tmp(t),request,publishAt}
  await assert.rejects(send({...args,publishAt:'2001-01-01T00:00:00Z'}))
  if(mode==='missing')await assert.rejects(send(args))
  else assert.equal(await send(args),'sample')
  assert.equal(body.status.privacyStatus,'private')
  assert.equal(body.status.publishAt,publishAt)
  await assert.rejects(send(args),{code:'EEXIST'})
 }
})
