import {validChannel} from './oauth.mjs'
import fs from 'node:fs'
import path from 'node:path'
const time=/^(?:[01]\d|2[0-3]):[0-5]\d$/
export function options(args){
 if(!args.length)return {mode:'demo'}
 if(args.length===1&&args[0]==='--generate')return {mode:'generate'}
 const [mode,channel,audience,at,clock]=args
 if(!['--private','--schedule'].includes(mode)||!validChannel(channel)||!['general','kids'].includes(audience))throw Error('arguments')
 if(args.length!==(mode==='--private'?4:5)||!time.test(at)||mode==='--schedule'&&(!time.test(clock)||Date.parse('2000-01-01T'+clock+':00Z')-Date.parse('2000-01-01T'+at+':00Z')<900000))throw Error('time')
 return {mode:mode.slice(2),channel,kids:audience==='kids',at,clock}
}
export function bangkok(now){return new Date(now+7*3600000).toISOString().slice(0,16).split('T')}
export function claim(dir,opt,now){
 const [day,hhmm]=bangkok(now)
 if(hhmm!==opt.at)return
 const file=path.join(dir,opt.channel+'-'+day+'.lock')
 try{fs.writeFileSync(file,'reserved',{flag:'wx',mode:0o600})}
 catch(e){if(e.code==='EEXIST')return;throw e}
 return {file,day,publishAt:opt.clock?new Date(day+'T'+opt.clock+':00+07:00').toISOString():undefined}
}
export function checkTime(job,now){
 if(bangkok(now)[0]!==job.day||job.publishAt&&Date.parse(job.publishAt)-now<600000)throw Error('late')
}
