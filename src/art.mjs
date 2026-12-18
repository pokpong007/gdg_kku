import {fileURLToPath} from 'node:url'
import {createCanvas,GlobalFonts} from '@napi-rs/canvas'
GlobalFonts.registerFromPath(fileURLToPath(new URL('../node_modules/@fontsource/noto-sans-thai/files/noto-sans-thai-thai-700-normal.woff',import.meta.url)),'Thai')
const cv=createCanvas(720,1280),g=cv.getContext('2d')
const ink='#172134',sun='#ffca37',milk='#fff3d9',blue='#437483',red='#ef634e'
function box(x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
function line(x,y,u,v,c,w=4){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()}
function label(txt,x,y,size,c,width){g.textAlign='center';g.font='bold '+size+'px Thai, sans-serif';g.fillStyle=c;g.fillText(txt,x,y,width)}
function group(x,y,k,fn){g.save();g.translate(x,y);g.scale(k,k);fn();g.restore()}
function person(x,y,k,color,dir,t,moving){
 const step=moving?Math.sin(t*9)*22:0,bob=moving?-Math.abs(step)*.33:Math.sin(t*3)*2
 group(x,y,k,()=>{
 g.scale(dir,1)
 for(let d of [-1,1]){
 const hip=d*16,foot=d*(16+step),lift=Math.max(0,d*Math.cos(t*9)*13)*(moving?1:0)
 line(hip,-122+bob,hip+step*d/2+6,-66-lift,ink,23);line(hip+step*d/2+6,-66-lift,foot,-13-lift,ink,19)
 box(foot-11,-17-lift,37,17,milk,7);box(foot-11,-5-lift,38,5,ink,2)}
 g.translate(0,bob)
 box(-60,-203,42,90,ink,16);box(-57,-171,20,47,blue,6)
 box(-38,-222,76,115,color,21);box(-35,-131,69,15,color)
 line(-22,-213,-20,-141,ink,10);line(-23,-202,-15,-151,color,21);line(-15,-151,13+step*.4,-139,color,19);dot(17+step*.4,-139,10,'#f4ae81')
 box(10,-196,16,21,milk,3);box(12,-193,12,5,sun)
 dot(-4,-260,49,ink);if(color===red)dot(-41,-287,23,ink)
 box(-10,-244,23,34,'#da865c',8);box(-26,-287,68,66,'#ffc394',26)
 dot(-22,-249,11,'#f2a677');dot(-19,-282,28,ink);dot(5,-291,19,ink)
 line(21,-269,31,-270,ink,3);dot(29,-260,3.8,ink);dot(21,-248,6,'#f19671')
 line(32,-239,37,-241,ink,2.5)
 })
}
function umbrella(x,y,k,open,note){
 group(x,y,k,()=>{
 line(0,-54,0,150,ink,7)
 if(open){
 g.beginPath();g.moveTo(-190,22);g.bezierCurveTo(-162,-123,162,-123,190,22)
 for(let i=190;i>-190;i-=76)g.quadraticCurveTo(i-38,2,i-76,22)
 g.fillStyle=sun;g.fill()
 for(let i of [-114,-38,38,114]){g.beginPath();g.moveTo(0,-86);g.quadraticCurveTo(i,-64,i,19);g.strokeStyle='#e6a224';g.lineWidth=3;g.stroke()}
 line(0,-93,0,-86,ink,6)
 }else{
 g.beginPath();g.moveTo(-23,-29);g.lineTo(23,-29);g.lineTo(0,148);g.closePath();g.fillStyle=sun;g.fill()
 box(-18,12,35,10,'#cf8022');g.beginPath();g.arc(14,-54,14,Math.PI,2*Math.PI);g.strokeStyle=ink;g.lineWidth=7;g.stroke()
 box(6,-33,57,33,milk,3);dot(12,-24,3,ink);label(note,37,-12,6,ink,43)
 }
 })
}
export function draw(i,t,p,s){
 const sky=g.createLinearGradient(0,0,0,1200);sky.addColorStop(0,'#294460');sky.addColorStop(.57,i>=4?'#ffb982':'#aacac2');sky.addColorStop(1,'#274056');box(0,0,720,1280,sky)
 for(let j=0;j<9;j++){let h=140+(j*171%220);box(j*92-25,743-h,88,h,'#648795');for(let a=0;a<3;a++)for(let b=0;b<4;b++)box(j*92-16+a*25,759-h+b*34,14,19,(a+b+j)%4?'#456778':'#ffdc95')}
 for(let j=0;j<18;j++)dot(j*46,682+24*Math.sin(j),65,'#315966')
 box(0,735,720,550,'#314958');box(0,801,720,130,'#62808a')
 for(let j=0;j<80;j++)box(j*173%790-55,810+j*97%400,16+j%9*10,2,j%4?'#ffffff24':'#ffc67455')
 if(i===2)group(800-1800*p,464,1,()=>{box(0,0,910,344,red,38);box(0,210,910,43,milk);for(let a=0;a<7;a++)box(20+a*127,26,111,146,ink,13);for(let x of [130,748]){dot(x,314,55,ink);dot(x,314,25,blue)}})
 const shift=i===5?-p*345:0
 group(shift,0,1,()=>{
 for(let x of [85,604])box(x,359,22,529,ink)
 box(66,382,581,28,ink,7);box(76,410,560,8,'#ffe4a1')
 box(37,318,646,76,'#1c3545',12);dot(85,356,25,sun);label('ม',85,366,28,ink,38);label('ป้ายหน้าหอสมุด',317,371,39,milk,345)
 box(536,337,115,37,blue,6);label('สาย ๘',593,365,22,milk,93)
 box(94,476,144,194,milk,6);box(105,488,122,33,red);for(let a=0;a<5;a++){dot(127,543+a*24,5,blue);box(143,540+a*24,65-a*5,5,blue)}
 box(134,749,396,23,'#a96142',6);box(134,742,396,12,'#edac6e',5);for(let x of [154,486])box(x,770,21,116,ink)
 })
 const x=i===5?308+113*p:308
 person(x,900,1,'#138e83',1,t,i===5)
 if(i<4)umbrella(427,641,1.55,false,s.note)
 if(i>=3)person(i===3?810-282*Math.min(1,p*1.32):x+138,901,.95,red,i===5?1:-1,t,i===5||i===3&&p<.76)
 if(i>=4){umbrella(x+69,556+Math.sin(t*4)*3,1.09,true);line(x+26,719,x+69,702,"#138e83",18);dot(x+69,702,11,"#ffc394")}
 for(let j=0;j<250;j++){let y=(j*79+t*(490+j%5*88))%1300,x=(j*271-y*.13+800)%760;line(x,y,x-3,y+19,'#defaff50',1.6)}
 if(i===1){
 box(0,0,720,1280,'#102538a8')
 group(360,604,1+.04*p,()=>{g.rotate(-.05+.025*Math.sin(t*2));line(0,-500,0,-80,sun,7);box(-274,-103,548,238,'#12243670',18);box(-274,-119,548,238,milk,18);dot(0,-87,11,ink);line(0,-205,0,-87,sun,5);label(s.note,0,36,54,ink,478)})
 }
 const fade=g.createLinearGradient(0,910,0,1280);fade.addColorStop(0,'#10192a00');fade.addColorStop(1,'#10192a');box(0,910,720,370,fade)
 box(46,104,228,48,ink,24);label('เรื่องสั้นกลางฝน',160,137,24,milk,192)
 for(let a=0;a<6;a++)box(438+a*36,126,29,6,a<i?sun:'#ffffff55',3)
 box(438+i*36,126,Math.max(1,p*29),6,sun,3)
 box(49,971,602,106,ink,25);label(s.scenes[i].caption,350,1043,46,sun,548)
 return cv
}
