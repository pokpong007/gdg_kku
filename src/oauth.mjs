import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import http from 'node:http'
import {randomBytes} from 'node:crypto'
import {OAuth2Client} from 'google-auth-library'
import open from 'open'
export const vault=path.join(os.homedir(),'.rainlab')
export const validChannel=s=>typeof s==='string'&&/^UC[\w-]{22}$/.test(s)
const scopes=['youtube.upload','youtube.readonly'].map(x=>'https://www.googleapis.com/auth/'+x)
function client(){
 const {installed}=JSON.parse(fs.readFileSync(path.join(vault,'client.json'),'utf8'))
 if(!installed?.client_id||!installed.client_secret)throw Error('Desktop app required')
 return new OAuth2Client(installed.client_id,installed.client_secret)
}
export async function verify(auth,channel){
 const r=await auth.request({url:'https://www.googleapis.com/youtube/v3/channels?mine=true&part=id',timeout:30000,retry:false})
 if(!validChannel(channel)||r.data.items?.length!==1||r.data.items[0].id!==channel)throw Error('Wrong channel')
 return o=>auth.request({...o,retry:false,timeout:120000})
}
function tokenPath(channel){
 if(!validChannel(channel))throw Error('Invalid channel')
 return path.join(vault,'youtube-'+channel+'.json')
}
export async function resume(channel){
 const auth=client()
 const {refresh_token}=JSON.parse(fs.readFileSync(tokenPath(channel),'utf8'))
 if(!refresh_token)throw Error('Missing refresh token')
 auth.setCredentials({refresh_token})
 return verify(auth,channel)
}
export async function connect(channel){
 const target=tokenPath(channel),auth=client(),state=randomBytes(32).toString('hex')
 const {codeVerifier,codeChallenge}=await auth.generateCodeVerifierAsync()
 let timer,accept,rejectCode
 const callback=new Promise((ok,no)=>{accept=ok;rejectCode=no})
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://127.0.0.1')
  if(u.pathname!=='/callback'||u.searchParams.get('state')!==state){res.writeHead(400);res.end();return}
  res.writeHead(200,{'Content-Type':'text/plain','Cache-Control':'no-store'})
  res.end('Return to your terminal to check the result. You can close this tab.')
  const code=u.searchParams.get('code')
  if(code)accept(code);else rejectCode(Error('Denied'))
 })
 try{
  await new Promise((ok,no)=>server.once('error',no).listen(0,'127.0.0.1',ok))
  const redirect_uri='http://127.0.0.1:'+server.address().port+'/callback'
  const url=auth.generateAuthUrl({scope:scopes,redirect_uri,state,access_type:'offline',prompt:'consent',code_challenge:codeChallenge,code_challenge_method:'S256'})
  timer=setTimeout(()=>rejectCode(Error('Timeout')),180000)
  open(url).catch(rejectCode)
  const {tokens}=await auth.getToken({code:await callback,redirect_uri,codeVerifier})
  if(!tokens.refresh_token)throw Error('No offline access')
  auth.setCredentials(tokens)
  await verify(auth,channel)
  const tmp=target+'.'+randomBytes(8).toString('hex')
  fs.writeFileSync(tmp,JSON.stringify({refresh_token:tokens.refresh_token}),{flag:'wx',mode:0o600})
  fs.renameSync(tmp,target)
 }finally{clearTimeout(timer);server.close();server.closeAllConnections()}
}
