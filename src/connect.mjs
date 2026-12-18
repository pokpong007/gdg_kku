import {connect,validChannel} from './oauth.mjs'
const channel=process.argv[2]
if(!validChannel(channel)||process.argv.length!==3){
 console.error('npm run yt:connect -- CHANNEL_ID');process.exitCode=1
}else{
 try{
  console.log('เลือกบัญชีและช่องในเบราว์เซอร์เพื่ออนุญาตการอัปโหลดครั้งต่อไป เก็บสิทธิ์ไว้บนเครื่องนี้')
  await connect(channel)
  console.log('ตรวจช่องและบันทึกสิทธิ์แล้ว ยังไม่ได้อัปโหลด')
 }catch{console.error('เชื่อมต่อไม่สำเร็จ ตรวจ Desktop client.json, Test users, Channel ID และสิทธิ์ของช่อง');process.exitCode=1}
}
