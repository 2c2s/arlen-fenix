const $=id=>document.getElementById(id),canvas=$('screen'),ctx=canvas.getContext('2d'),main=document.querySelector('main')
let W,H=320,Y=320,seed,c=ctx,t=0,clock=0,dist=0,life=3,score=0,objects=[],fx=[],air=0,vy=0,jumps=0,hurt=0
const action=$('action'),interactBtn=$('interact'),pause=$('pause'),bgm=$('bgm')
const BGM_VOL=0.16
const round=Math.round,{sin,cos,PI}=Math,limit=x=>Math.max(0,Math.min(1,x)),smooth=x=>limit(x)**2*(3-2*limit(x))
const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
const coarse=matchMedia('(pointer:coarse)').matches
const SAVEKEY='arlen_fenix_save_v1'
const playerX=()=>Math.min(166,W*.23)

let mode='menu',nodeIdx=0,cpDist=0,beatIdx=0,caption=null,toast=null,reading=null,nearObj=null,spin=0,jumpBuf=0,land=0
let data={secrets:[],letters:[],cpNode:0,cpDist:0,score:0},audio,on=true,beat=0,flash=0,last=0
const totalSecrets=STORY.reduce((n,s)=>n+(s.secrets?s.secrets.length:0),0)

function saveGame(){
 try{localStorage.setItem(SAVEKEY,JSON.stringify({nodeIdx,cpDist,data}))}catch{}
}
function loadGame(){
 try{let s=JSON.parse(localStorage.getItem(SAVEKEY)||'null');return s&&typeof s.nodeIdx==='number'?s:null}catch{return null}
}
function fresh(){data={secrets:[],letters:[],cpNode:0,cpDist:0,score:0};nodeIdx=0;cpDist=0;score=0;life=3}
function resume(){
 let s=loadGame()
 if(!s){fresh();enterNode(0);return}
 data=s.data||{secrets:[],letters:[],cpNode:0,cpDist:0,score:0}
 score=data.score||0;life=3
 enterNode(Math.min(s.nodeIdx,STORY.length-1),s.cpDist||0)
}
function button(text,y=45){
 action.hidden=!text;if(text)action.textContent=text;if(y!=null)action.style.top=y+'%'
}
function interactButton(text){
 interactBtn.hidden=!text;if(text)interactBtn.textContent=text
}
function toastMsg(s){toast={text:s,age:0}}

function resize(){
 const width=Math.max(innerWidth,innerHeight),height=Math.min(innerWidth,innerHeight)
 main.style.width=width+'px';main.style.height=height+'px'
 W=round(H*width/height)
 canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false
}
function unlock(){
 if(on){bgm.volume=BGM_VOL;bgm.play().catch(()=>{})}
 if(!window.AudioContext||!on)return
 audio??=new AudioContext();audio.resume()
}
function tone(f,len,gain=.06,delay=0,to=f){
 if(!audio||!on)return
 let a=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
 o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(to,a+len)
 g.gain.setValueAtTime(gain,a);g.gain.exponentialRampToValueAtTime(.0001,a+len)
 o.connect(g);g.connect(audio.destination);o.start(a);o.stop(a+len)
}
const MELODIES=[
 [262,330,392,330,294,349,440,349,220,262,330,262,196,247,294,247],
 [196,233,294,233,175,220,262,220,165,196,247,196,147,175,220,175],
 [233,294,349,294,196,247,294,247,175,220,262,220,165,196,233,196],
 [294,349,440,349,262,330,392,330,220,294,349,294,196,262,330,294]
]
function music(act=0){
 return
 if(t<beat||!on)return
 beat=t+.42
 let m=MELODIES[act]||MELODIES[0],i=Math.floor(clock/.42)%m.length
 tone(m[i],1.25,.028);if(!(i%4))tone(m[i]/2,2.1,.06)
}
$('sound').onclick=()=>{
 on=!on
 bgm.volume=on?BGM_VOL:0
 if(on){unlock();tone(660,.3)}else audio?.suspend()
 $('waves').style.display=on?'':'none';$('mute').style.display=on?'none':''
 $('sound').setAttribute('aria-label',on?'Silenciar':'Activar sonido')
}
$('mute').style.display='none';$('sound').setAttribute('aria-label','Silenciar')
async function landscape(){
 if(!coarse&&innerWidth>=innerHeight)return
 try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch{}
 try{await window.screen.orientation.lock('landscape')}catch{}
 resize()
}
function burst(x,y,col,n){
 for(let i=0;i<n;i++){
 let a=rnd()*PI*2,v=30+rnd()*80
 fx.push({x,y,dx:cos(a)*v,dy:sin(a)*v-45,col,age:0})
 }}

function enterNode(i,startDist=0){
 nodeIdx=i;clock=0;beatIdx=0;caption=null;nearObj=null;reading=null;air=vy=jumps=hurt=spin=jumpBuf=land=0;objects=[];fx=[]
 let n=STORY[i]
 if(n.type==='play'){
  mode='play';dist=startDist;cpDist=startDist;life=3;hurt=.7
  objects=(n.objects||[]).map(([type,x,h,id])=>({type,x,h,id,used:false}))
  for(let [x,h] of n.wisps||[])objects.push({type:'wisp',x,h,phase:x*.013,ox:0,oy:0,used:false})
  button('');pause.hidden=false;interactButton('')
  if(n.intro)toastMsg(n.intro)
  saveGame()
 }else{
  mode='scene';dist=0;button('');pause.hidden=true;interactButton('')
  if(n.beats&&n.beats.length)beatIdx=0
 }
}
function nextNode(){
 if(nodeIdx+1>=STORY.length){mode='end';pause.hidden=true;button('Volver a jugar',68);interactButton('');try{localStorage.removeItem(SAVEKEY)}catch{};return}
 enterNode(nodeIdx+1)
}
function sceneAdvance(){
 let n=STORY[nodeIdx],b=n.beats[beatIdx]
 if(b){
  let chars=Math.floor(Math.max(0,clock-b.at)*30)
  if(chars<b.text.length){clock=b.at+b.text.length/30+.05;return}
  if(beatIdx+1<n.beats.length){beatIdx++;clock=n.beats[beatIdx].at;return}
 }
 nextNode()
}
function begin(){
 unlock();landscape()
 let s=loadGame()
 if(mode==='menu'){resume();return}
 if(mode==='pause'){mode='play';button('');pause.hidden=false;return}
 if(mode==='scene'){sceneAdvance();return}
 if(mode==='letter'){reading=null;mode='play';interactButton('');return}
 if(mode==='lost'){enterNode(nodeIdx,cpDist);return}
 if(mode==='end'){fresh();enterNode(0);return}
}
action.onclick=begin
interactBtn.onclick=()=>{if(mode==='play'&&nearObj)openReading(nearObj);else if(mode==='scene')sceneAdvance()}
function freeze(){
 if(mode==='play'){mode='pause';button('Continuar',55);pause.hidden=true;interactButton('')}
 else if(mode==='pause')begin()
}
pause.onclick=freeze
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')freeze()})
function jump(){
 if(mode!=='play')return
 if(jumps>=2){jumpBuf=.14;return}
 vy=jumps?355:370;jumps++
 if(jumps===2)spin=1
 tone(jumps===1?245:369,.22,.06,0,850)
 burst(playerX(),Y-air-4,jumps===1?'#fd99ac':'#f8d596',8)
}
canvas.onpointerdown=e=>{
 e.preventDefault();unlock()
 if(mode==='menu'&&loadGame()){
  let mx=e.clientX/window.innerWidth*W,my=e.clientY/window.innerHeight*H,w=W*.36
  if(mx>W/2-w/2&&mx<W/2+w/2&&my>H*.66&&my<H*.66+34){fresh();enterNode(0);return}
 }
 if(mode==='play')jump()
 else if(mode==='scene')sceneAdvance()
 else if(mode==='letter'){reading=null;mode='play';interactButton('')}
}
addEventListener('keydown',e=>{
 if(e.repeat)return
 unlock()
 if(e.code==='Escape'||e.code==='KeyP'){freeze();return}
 if(e.code==='KeyN'&&mode==='menu'){fresh();enterNode(0);return}
 if(['Space','ArrowUp','KeyW','Enter','KeyE'].includes(e.code)){
  if(e.code==='Enter'&&e.target.tagName==='BUTTON')return
  e.preventDefault()
  if(mode==='play'){
   if(e.code==='KeyE'&&nearObj)openReading(nearObj)
   else jump()
  }else if(mode==='scene')sceneAdvance()
  else if(mode==='letter'){reading=null;mode='play';interactButton('')}
  else if(!action.hidden)begin()
 }
})
function openReading(o){
 reading={title:o.title||'Una carta',lines:o.lines||[]}
 o.used=true;data.letters[o.id]=true;saveGame()
 tone(523,.3,.07);tone(784,.4,.05,.09)
 mode='letter';interactButton('')
}
function advance(dt){
 t+=dt
 if(toast){toast.age+=dt;if(toast.age>5)toast=null}
 if(flash>0)flash=Math.max(0,flash-dt*2.8)
 for(let f of fx){f.age+=dt;f.dy+=225*dt;f.x+=f.dx*dt;f.y+=f.dy*dt}
 fx=fx.filter(f=>f.age<.57)
 if(mode==='scene'){
  clock+=dt
  let n=STORY[nodeIdx];music(n.act)
  if(n.id==='ashes'||n.id==='phoenix')flash=(sin(t*1.3)> .985)?1:flash
  if(clock>=n.clockMax)nextNode()
  return
 }
 if(mode!=='play')return
 let n=STORY[nodeIdx]
 clock+=dt;music(n.act)
 spin=Math.max(0,spin-dt*3.4);jumpBuf=Math.max(0,jumpBuf-dt);land=Math.max(0,land-dt*5)
 const speed=158+dist/240
 dist+=dt*speed;hurt=Math.max(0,hurt-dt)
 vy-=900*dt;air+=vy*dt
 if(air<=0){
  if(jumps){burst(playerX(),Y-2,'#b45c77',5);land=1}
  air=vy=jumps=spin=0
  if(jumpBuf){jumpBuf=0;jump()}
 }
 for(let p of n.checkpoints||[]){
  if(dist>=p&&cpDist<p){cpDist=p;data.cpNode=nodeIdx;data.cpDist=p;saveGame();toastMsg('Farol encendido · progreso guardado');tone(587,.3,.07);tone(880,.5,.06,.1)}
 }
 for(let tr of n.triggers||[]){
  if(dist>=tr.at&&(!caption||caption.id!==tr.at)){
   caption={id:tr.at,who:tr.who,text:tr.text,age:0}
  }
 }
 if(caption){caption.age+=dt;if(caption.age>5.6)caption=null}
 for(let o of objects){
  if(o.used)continue
  let dx=o.x-dist
  if(o.type==='heart'){
   if(Math.abs(dx)<21&&Math.abs(o.h-air-27)<34){
    o.used=true;score++;data.score=score;tone(784,.25,.095);tone(1175,.36,.06,.065)
    burst(playerX()+dx,Y-o.h,'#ff7298',12)
   }
  }else if(o.type==='letter'){
   if(Math.abs(dx)<36&&air<110)nearObj=o
  }else if(o.type==='wisp'){
   o.ox=sin(t*1.7+o.phase)*5;o.oy=sin(t*3.2+o.phase)*6
   if(!hurt&&Math.hypot(o.x+o.ox-dist,o.h+o.oy-(air+24))<21){
    life--;hurt=1.4;tone(218,.5,.19,0,54)
    burst(playerX()+o.ox,Y-o.h-o.oy,'#ff1649',18)
    if(!life){mode='lost';pause.hidden=true;failTime=0;button('Reintentar',58);return}
   }
  }
 }
 if(!nearObj||Math.abs(nearObj.x-dist)>40)nearObj=null
 interactButton(nearObj?(nearObj.label||'Leer'):'')
 for(let sec of n.secrets||[]){
  if(!data.secrets.includes(sec.id)&&Math.abs(sec.x-dist)<22&&Math.abs(sec.h-air-27)<34){
   data.secrets.push(sec.id);saveGame();tone(1046,.4,.1);tone(1568,.5,.08,.1)
   toastMsg('Secreto: '+sec.name+'  ('+data.secrets.length+'/'+totalSecrets+')')
   burst(playerX()+sec.x-dist,Y-sec.h,'#ffd69e',20)
  }
 }
 if(dist>=n.len){nextNode()}
}
let failTime=0
function love(){return Math.min(100,score*2+data.secrets.length*3+Object.keys(data.letters).length*2)}
function drawBG(kind,node){
 seed=3434;stars=[]
 switch(kind){
  case 'roomCold':bgRoom(true,0);break
  case 'roomWarm':bgRoom(false,1);break
  case 'parkWarm':bgPark(true,node&&node.fadeWarm?smooth((dist-2500)/2000):0);break
  case 'parkCold':bgPark(false,.9);break
  case 'station':bgStation(true);break
  case 'storm':bgStorm(0,flash);break
  case 'calmSea':bgCalmSea(0);break
  case 'shore':bgShore(true);break
  default:bgCalmSea(0)
 }
}
function drawProps(node){
 const p=node.props||[],m=W/2
 for(let v of p){
  if(v==='childWindow'){windowObject(W*.62,Y*.14,smooth((clock-2.5)/3));character('arlen',W*.42,Y*.02,.34,false,{pose:'sit',mood:'calm',phase:1})}
  if(v==='childBed'){character('alex',W*.38,Y*.41,.36,false,{pose:'sit',mood:'sad',phase:2})}
  if(v==='hug'){
   let a=smooth((clock-7)/1.2)*(1-smooth((clock-11.5)/2))
   hugSilhouette(W*.21,Y*.42,a)
   if(clock>7.5&&clock<12.5)character('alex',W*.38,Y*.41,.36,false,{pose:'reach',mood:'cry',phase:2})
  }
  if(v==='windows'){
   for(let i=0;i<5;i++)windowObject(W*(.12+i*.17),Y*.18,smooth((clock-2)/4-i*.45))
   character('arlen',W*.4,Y*.05,.56,false,{mood:'smile',phase:2})
   character('alex',W*.6,Y*.05,.56,false,{mood:'calm',phase:0})
   for(let i=0;i<6;i++){let a=smooth((clock-3.2)*1.4-i*.5);if(a>0)glow(W*(.24+i*.11),Y*.34,a*28,'#ffd69e66')}
  }
  if(v==='question'){
   let rainA=smooth((clock-7)/2)
   if(rainA>0)rainLayer(round(W*.35*rainA),.3*rainA)
   character('arlen',W*.38,Y*.06,.62,false,{mood:clock>9?'cry':'sad',phase:0})
   character('alex',W*.62,Y*.06,.62,false,{mood:'numb',phase:2})
   if(clock>=7&&clock<10.5){label('«No sé.»',W*.62,Y*.42,Math.min(28,W/16),'#ffd69e',2);c.save();c.globalAlpha=.6;box(W*.49,Y*.56,2,Y-20,'#9776bc');c.restore()}
  }
  if(v==='fallPhoenix'){
   let f=smooth(clock/8)
   character('arlen',W*.34,Y*.06,.56,false,{mood:'cry',alpha:1-f*.85,phase:0})
   phoenix(W*.62,Y*.52-f*50,.95+f*.35,0,f)
   emberField(40,.9)
  }
  if(v==='phoenixRise'){
   let f=smooth(clock/6)
   phoenix(W*.5,Y*.63-f*95,.8+f*.9,1,1)
   for(let i=0;i<5;i++)glow(W*(.18+i*.16),Y*.72,30+sin(t*3+i)*10,'#ff6b3d44')
  }
  if(v==='fourteen'){
   let a=smooth((clock-2)/2)
   character('alex',W*.28,Y*.05,.6,false,{mood:'sad',phase:0})
   character('alex',W*.66,Y*.05,.58,false,{mood:'calm',alpha:a*.85,phase:1})
   // Dos manos tomadas en la distancia
   let hx=W*.55,hy=Y*.72
   limb(hx-16,hy,hx-4,hy+3,hx+6,hy,'#c77b82',6);limb(hx+18,hy,hx+6,hy+3,hx-4,hy,'#f8c6b5',6)
   for(let i=0;i<7;i++)letterObject(W*(.35+i*.08),Y*.4+sin(t*2+i)*6,false)
  }
  if(v==='numbAlex'){
   character('alex',W*.48,Y*.05,.68,false,{mood:'numb',phase:0})
   rainLayer(round(W*.3),.28)
   for(let i=0;i<4;i++)box(W*(.3+i*.14),Y*.86,2,3,'#9ec2d855')
  }
  if(v==='twoBoats'){
   let a=smooth(clock/5)
   boat(W*.28+a*W*.07,Y*.78,-.04+sin(t*2)*.02,t*2)
   boat(W*.72-a*W*.07,Y*.78,.04+sin(t*2+1)*.02,t*2+1)
   character('arlen',W*.28+a*W*.07,Y*.78,.48,false,{pose:'sit',mood:'sad',phase:0})
   character('alex',W*.72-a*W*.07,Y*.78,.48,false,{pose:'sit',mood:'sad',phase:2})
   letterObject(W*.5,Y*.58+sin(t*2)*3,true)
  }
  if(v==='finalPhoenix'){
   let f=smooth(clock/7)
   phoenix(W*.5,Y*.74-f*140,1+f*.55,2,1)
   featherField(26,.85)
   character('arlen',W*.5,Y*.78,.5,false,{mood:'smile',alpha:1-smooth((clock-2)/2.5),phase:0})
  }
  if(v==='ending'){
   character('arlen',W*.38,Y*.05,.64,false,{mood:'smile',phase:0})
   if(data.secrets.length>=totalSecrets-2)character('alex',W*.66,Y*.05,.64,false,{mood:'calm',phase:2,alpha:.9})
   featherField(18,.6)
   glow(W*.5,Y*.45,90,'#ffd69e33')
  }
 }
}
function wrapText(str,maxW,fs){
 c.font='bold '+fs+'px p,monospace'
 let lines=[],cur=''
 for(let q of String(str).split(' ')){
  if(c.measureText(cur+' '+q).width>maxW&&cur){lines.push(cur);cur=q}else cur=cur?cur+' '+q:q
 }
 if(cur)lines.push(cur)
 return lines
}
function drawLines(lines,x,y,fs,gap,color='#fff2e2',max=4){
 for(let i=0;i<Math.min(lines.length,max);i++)label(lines[i],round(x),round(y+i*gap),fs,color,1,'left',2)
}
function dialogueBox(who,text,alpha=1){
 if(!text)return
 c.save();c.globalAlpha=alpha
 let x=W*.06,w=W*.88,y=H*.66,h=H*.30
 framePanel(x,y,w,h,'#100922f2','#9776bc')
 let fs=Math.max(11,Math.min(15,round(W/34))),gap=round(fs*1.48)
 if(who){
  let px=x+28,py=y+h/2
  c.save();c.beginPath();c.rect(px-22,y+8,44,h-16);c.clip()
  portrait(who,STORY[nodeIdx]&&STORY[nodeIdx].beats?(STORY[nodeIdx].beats[beatIdx]||{}).mood:'calm',px,py,1.2)
  c.restore()
  label(who==='alex'?'Alex':'Arlen',px,y+16,10,'#ff9db4',0)
 }
 let tx=who?x+60:x+18,tw=who?w-76:w-36
 let b=STORY[nodeIdx].beats[beatIdx],chars=Math.min(text.length,Math.floor(Math.max(0,clock-b.at)*32))
 let lines=wrapText(text.slice(0,chars),tw,fs)
 drawLines(lines,tx,y+22,fs,gap,'#fff2e2',4)
 c.restore()
}
function captionBox(){
 if(!caption)return
 let x=W*.08,w=W*.84,y=H*.1,h=H*.17
 framePanel(x,y,w,h,'#100922e8','#ff9db4')
 let fs=Math.max(11,Math.min(15,round(W/34))),gap=round(fs*1.45)
 label(caption.who==='alex'?'Alex':'Arlen',x+14,y+14,10,'#ff9db4',0,'left')
 let chars=Math.min(caption.text.length,Math.floor(caption.age*32))
 let lines=wrapText(caption.text.slice(0,chars),w-28,fs)
 drawLines(lines,x+12,y+32,fs,gap,'#fff2e2',3)
}
function hud(node){
 let x=round(W*.05),w=Math.min(155,W*.28)
 label('Recuerdos de Arlen',x,25,12,'#fff2fa',1,'left',2)
 label(love()+'%',x+w+7,43,12,'#ff86aa',1,'left',2)
 box(x-2,36,w+4,14,'#f8b3d5');box(x-1,37,w+2,12,ink)
 box(x+1,39,(w-2)*love()/100,8,'#f6235c');box(x+1,39,(w-2)*love()/100,3,'#ff8da5')
 for(let i=0;i<3;i++)heart(x+8+i*21,67,1.25,i<life)
 label('Secretos  '+data.secrets.length+'/'+totalSecrets,W*.95,25,12,'#ffd69e',1,'right',2)
 label(ACTS[node.act],W*.95,43,11,'#ffb3d5',1,'right',2)
 let width=W*.46,a=(W-width)/2
 box(a,H-16,width,4,'#493556');box(a,H-16,width*dist/node.len,4,'#e32e63')
 heart(a+width*dist/node.len,H-14,1.1)
 box(a+width,H-26,2,17,'#f4dbe7');box(a+width+2,H-26,10,7,'#ff3761')
 for(let p of node.checkpoints||[])box(a+width*p/node.len-1,H-19,2,10,'#ffd69e99')
}
function drawScene(node){
 drawBG(node.bg,node)
 drawProps(node)
 let b=node.beats[beatIdx]
 if(b&&b.big){
  let a=smooth((clock-b.at)*2.5)*(1-smooth((clock-b.at-3.6)/1))
  c.save();c.globalAlpha=a
  label(b.big,W/2,H*.38,Math.min(34,W/13),'#ff416a',3,'center',5)
  c.restore()
 }
 if(b&&b.text)dialogueBox(b.who,b.text)
 let hint=coarse?'Toca para continuar':'Espacio / E para continuar'
 label(hint,W*.94,H-12,10,'#e8c7dcaa',0,'right',1)
}
function drawPlay(node){
 drawBG(node.bg,node)
 if(node.fadeWarm){let f=smooth((dist-2500)/2000)*.4;c.save();c.globalAlpha=f;box(0,0,W,H,'#202b3d');c.restore()}
 for(let p of node.checkpoints||[]){let sx=p-dist;if(sx>-40&&sx<W+40)lantern(sx,Y-(node.boat?42:50),dist>=p)}
 for(let sec of node.secrets||[]){
  if(data.secrets.includes(sec.id))continue
  let sx=sec.x-dist
  if(sx>-30&&sx<W+30){glow(sx,Y-sec.h,22,'#ffd69e55');jewel(sx,Y-sec.h,6,'#ffd69e');star(sx,Y-sec.h,2,'#fff2e2')}
 }
 let px=playerX(),row=t*3.2+dist*.012
 for(let o of objects){
  let a=px+o.x-dist
  if(o.used||a<-50||a>W+50)continue
  if(o.type==='heart')heart(a,Y-o.h+sin(t*4+o.x)*2,1.38)
  else if(o.type==='letter')letterObject(a,Y-o.h+sin(t*3)*1.5,Math.abs(o.x-dist)<40)
  else wisp(a,Y-o.h,o.phase)
 }
 let mood=node.player==='alex'?(dist>3200?'numb':'calm'):(dist>3800?'cry':'calm')
 let blink=hurt>0&&Math.floor(hurt*12)%2?.45:1
 if(node.boat){
  let by=Y-air-10+sin(t*2.4)*2
  boat(px,by,sin(t*2.1)*.025+limit(-vy/1200)*.05,row)
  character(node.player,px,air+6+sin(t*2.4)*2,.55,false,{pose:'row',row,spin,mood,alpha:blink})
 }else{
  character(node.player,px,air,.61,true,{spin,land,mood,alpha:blink})
 }
 if(nearObj&&!nearObj.used){
  let sx=px+nearObj.x-dist
  label(coarse?'Toca «Leer»':'Pulsa E para leer',sx,Y-nearObj.h-22,11,'#ffd69e',1)
 }
 hud(node)
 captionBox()
 if(hurt>1.18){c.globalAlpha=hurt-1.18;box(0,0,W,H,'#ff0a3a');c.globalAlpha=1}
 if(mode==='lost'){box(0,0,W,H,'#0a061bad');label('El olvido te alcanzó',W/2,H*.4,Math.min(30,W/12),'#ff6989',3);label('Tus faroles siguen encendidos',W/2,H*.48,14,'#ffd69e',1)}
 if(mode==='pause'){box(0,0,W,H,'#0a061bad');label('Pausa',W/2,H*.4,Math.min(34,W/12),'#ff6989',3)}
}
function drawLetter(){
 box(0,0,W,H,'#070512e0')
 let w=Math.min(W*.78,470),h=Math.min(H*.72,280),x=(W-w)/2,y=(H-h)/2
 framePanel(x,y,w,h,'#f4e3c6','#8b5570')
 label(reading.title,W/2,y+24,Math.max(13,Math.min(18,round(W/26))),'#7c2047',0)
 box(x+24,y+40,w-48,1,'#c49a7a')
 let fs=Math.max(12,Math.min(15,round(W/34))),gap=round(fs*1.5),ly=y+60
 for(let line of reading.lines){
  for(let l of wrapText(line,w-56,fs)){
   label(l,round(x+28),round(ly),fs,'#3a2238',0,'left',0);ly+=gap
  }
  ly+=round(gap*.45)
 }
 label(coarse?'Toca para seguir':'Espacio / E para seguir',W/2,y+h-18,11,'#8b5570',0)
}
function drawMenu(){
 let s=loadGame()
 bgCalmSea(0)
 boat(W*.28,Y*.82+sin(t*2)*2,-.04+sin(t*1.7)*.02,t*1.8,false)
 character('arlen',W*.28,Y*.82,.5,false,{pose:'row',mood:'calm',phase:0})
 phoenix(W*.76,Y*.6,.85+sin(t*1.4)*.04,0,1)
 for(let i=-1;i<=1;i++)heart(W*.5+i*48,Y*.72+sin(t*2+i)*3,1.3)
 label('Arlen',W/2,H*.19,Math.min(52,W*.095),'#fff3dd',4,'center',6)
 label('La última batalla de un ave fénix',W/2,H*.3,Math.min(24,W/30),'#ff416a',3,'center',5)
 label('Una historia sobre amar, esperar y aprender a soltar',W/2,H*.39,Math.min(14,W/38),'#ffd69e',1)
 if(s)label('N: empezar de nuevo',W/2,H*.72,12,'#e8c7dcaa',0)
}
function drawEnd(){
 bgShore(true)
 drawProps(STORY[STORY.length-1])
 box(0,0,W,H,'#0c061cd0')
 label('Fin',W/2,H*.22,46,'#ff416a',3)
 label('La última batalla de un ave fénix',W/2,H*.33,Math.min(19,W/20),'#ffd69e',2)
 label('Recuerdos  '+love()+'%   ·   Secretos  '+data.secrets.length+'/'+totalSecrets,W/2,H*.44,14,'#fff2e2',1)
 if(data.secrets.length>=totalSecrets-2)label('El mar quedó en calma. Ella se eligió a sí misma.',W/2,H*.52,Math.min(15,W/25),'#ff9db4',1)
 else label('Aunque el mar no terminó, ella aprendió a levantarse.',W/2,H*.52,Math.min(15,W/25),'#ff9db4',1)
}
function render(){
 if(mode==='menu'){drawMenu();return}
 let node=STORY[nodeIdx]
 if(mode==='scene')drawScene(node)
 else if(mode==='end')drawEnd()
 else{
  drawPlay(node)
  if(mode==='letter')drawLetter()
 }
 if(toast){
  let a=1-smooth((toast.age-3.6)/1.4)
  c.save();c.globalAlpha=a
  let w=Math.min(W*.7,380),x=(W-w)/2,y=H*.06
  framePanel(x,y,w,23,'#100922e8','#ffd69e')
  label(toast.text,W/2,y+11,Math.min(12,W/36),'#ffd69e',1)
  c.restore()
 }
 for(let f of fx){c.globalAlpha=1-f.age/.57;box(f.x,f.y,3,3,f.col)}
 c.globalAlpha=1
}
function frame(now){
 let dt=Math.min(.06,(now-last)*.001);last=now
 if(mode!=='pause'&&mode!=='letter'&&!document.hidden){
  while(dt>0){let step=Math.min(dt,1/90);advance(step);dt-=step}
 }
 render();requestAnimationFrame(frame)
}
addEventListener('resize',resize);resize();button(loadGame()?'Continuar':'Jugar',45);requestAnimationFrame(frame)
