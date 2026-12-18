import {wavPath} from './gemini.mjs'
import fs from 'node:fs'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import ff from 'ffmpeg-static'
import {read,validate} from './common.mjs'
import {draw} from './art.mjs'
const s=validate(JSON.parse(read('input/story.json')))
const dir='output',fps=30,rate=24000
fs.mkdirSync(dir,{recursive:true})
let tracks=[],counts=[]
for(const [i,a] of s.scenes.entries()){
 const n=i+1,file='input/voice/'+n+'.wav'
 let src
 if(fs.existsSync(file))src=file
 else if(fs.existsSync(wavPath(a)))src=wavPath(a)

 const pcm=src?execFileSync(ff,['-v','error','-i',src,'-af','loudnorm=I=-18:TP=-2:LRA=8','-ac','1','-ar','24000','-f','s16le','-'],{maxBuffer:8000000}):Buffer.alloc(0)
 if(!src)console.warn('ไม่มีเสียงอ่านฉาก '+n+' เพิ่ม '+file)
 const frames=Math.ceil(fps*Math.max(2.6,(src?pcm.length/2/rate:a.voice.length/8)+.55))
 const track=Buffer.alloc(frames*rate/fps*2)
 pcm.copy(track,4800);tracks.push(track);counts.push(frames)
 fs.writeFileSync(dir+'/'+n+'.jpg',draw(i,1,.55,s).toBuffer('image/jpeg'))
 console.log(n,src||'music only',frames/fps)
}
const pcm=Buffer.concat(tracks),dur=pcm.length/2/rate
let seed=1,hiss=0
for(let j=0;j<pcm.length/2;j++){
 const t=j/rate,b=t%.72,k=Math.floor(t/.72),hz=[392,493.88,587.33,739.99,659.26,493.88,440,329.63,293.66,440,587.33,659.26,493.88,392,329.63,293.66][k%16]
 seed=seed*16807%2147483647;hiss=.77*hiss+.23*(seed/2147483647-.5)
 const env=Math.min(1,b*65)*Math.exp(-5*b)*Math.min(1,(.72-b)*40)
 const a=(hiss*1200+env*(Math.sin(6.283*hz*b)*890+Math.sin(12.566*hz*b)*240))*Math.min(1,t*6,(dur-t)*2)
 pcm.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(pcm.readInt16LE(j*2)+a))),j*2)
}
fs.writeFileSync(dir+'/mix.pcm',pcm)
const proc=spawn(ff,['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s','720x1280','-r','30','-i','-','-f','s16le','-ar','24000','-ac','1','-i',dir+'/mix.pcm','-c:v','libx264','-threads','4','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',dir+'/next.mp4'],{stdio:['pipe','ignore','inherit']})
const done=once(proc,'close')
for(const [i,n] of counts.entries())for(let j=0;j<n;j++){
 const frame=draw(i,j/fps,j/n,s).data()
 if(!proc.stdin.write(frame))await once(proc.stdin,'drain')
}
proc.stdin.end()
if((await done)[0])throw Error('FFmpeg failed')
fs.renameSync(dir+'/next.mp4',dir+'/short.mp4')
fs.writeFileSync(dir+'/meta.json',JSON.stringify({title:s.title,description:s.scenes[0].caption+' #ละครสั้น #Shorts'},null,2))
console.log('output/short.mp4',dur,'seconds')
