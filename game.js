const $=id=>document.getElementById(id),canvas=$('screen'),ctx=canvas.getContext('2d'),main=document.querySelector('main')
let W,H=360,Y=320,seed,c=ctx,t=0,clock=0,dist=0,life=3,score=0,objects=[],fx=[],air=0,vy=0,jumps=0,hurt=0,stars=[]
const TYPE_CPS=34
const action=$('action'),interactBtn=$('interact'),pause=$('pause'),bgm=$('bgm')
const BGM_VOL=0.16
const round=Math.round,{sin,cos,PI}=Math,limit=x=>Math.max(0,Math.min(1,x)),smooth=x=>limit(x)**2*(3-2*limit(x))
const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
const coarse=matchMedia('(pointer:coarse)').matches
const SAVEKEY='arlen_fenix_save_v1'
const playerX=()=>Math.min(166,W*.23)

let mode='menu',nodeIdx=0,cpDist=0,beatIdx=0,beatT=0,caption=null,toast=null,reading=null,secretNote=null,nearObj=null,spin=0,jumpBuf=0,land=0,firedCaps=new Set(),mini=null,trans=null
let data={secrets:[],letters:{},cpNode:0,cpDist:0,score:0,cpScore:0},audio,on=true,flash=0,last=0
const totalSecrets=STORY.reduce((n,s)=>n+(s.secrets?s.secrets.length:0),0)

function saveGame(){
 try{localStorage.setItem(SAVEKEY,JSON.stringify({nodeIdx,cpDist,data}))}catch{}
}
function loadGame(){
 try{let s=JSON.parse(localStorage.getItem(SAVEKEY)||'null');return s&&typeof s.nodeIdx==='number'?s:null}catch{return null}
}
function normData(d){
 let out={secrets:[],letters:{},cpNode:0,cpDist:0,score:0,cpScore:0}
 if(d&&typeof d==='object'){
  if(Array.isArray(d.secrets))out.secrets=d.secrets.filter(x=>typeof x==='string')
  if(d.letters&&typeof d.letters==='object'&&!Array.isArray(d.letters))out.letters=d.letters
  out.score=+d.score||0;out.cpScore=+d.cpScore||0
 }
 return out
}
function fresh(){data=normData(null);nodeIdx=0;cpDist=0;score=0;life=3;if(musicStarted&&curTrack!==0)switchTrack(0)}
function resume(){
 let s=loadGame()
 if(!s){fresh();enterNode(0);return}
 data=normData(s.data)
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
 // Canvas en píxeles de dispositivo (hasta 2x) y mundo virtual escalado con transform:
 // el texto queda nítido en cualquier pantalla en vez de estirarse con nearest-neighbour.
 let dpr=Math.min(window.devicePixelRatio||1,2),sc=height*dpr/H
 canvas.width=Math.max(1,round(W*sc));canvas.height=Math.max(1,round(H*sc))
 if(ctx.setTransform)ctx.setTransform(sc,0,0,sc,0,0)
 ctx.imageSmoothingEnabled=false
}
const TRACKS=['bgm-sad.mp3','bgm.mp3','bgm-heal.mp3']
const TRACK_COUNT=TRACKS.length
// Progresión emocional: triste al comienzo, esperanza en el medio, alegría total al final.
const HOPE_IDS=['dates','roblox','numb','crossing','miniLanterns','twoBoats']
const JOY_IDS=['shore','miniHearts','finalPhoenix','ending']
const trackEls=TRACKS.map((src,i)=>{let a=i===0?bgm:new Audio();a.src=src;a.preload='auto';a.loop=false;a.volume=0;return a})
let curTrack=0,musicStarted=false,lastAudioTime=-1,audioStall=0,musicPrev=0
const gains=new Array(TRACK_COUNT).fill(0)
const XFADE=3
function stageTrack(node){
 if(!node)return 0
 if(JOY_IDS.includes(node.id))return 2
 if(HOPE_IDS.includes(node.id))return 1
 return 0
}
function startMusic(){
 if(musicStarted)return
 musicStarted=true
 let idx=nodeIdx
 if(mode==='menu'){let s=loadGame();if(s)idx=Math.min(s.nodeIdx,STORY.length-1)}
 curTrack=stageTrack(STORY[idx])
 gains.fill(0)
 trackEls.forEach((a,k)=>{if(k!==curTrack){a.pause();a.volume=0}})
 let a=trackEls[curTrack]
 try{a.currentTime=0}catch{}
 a.volume=0
 if(on){let p=a.play();if(p&&p.catch)p.catch(()=>{})}
}
function switchTrack(i){
 i=((i%TRACK_COUNT)+TRACK_COUNT)%TRACK_COUNT
 if(i===curTrack)return
 curTrack=i;lastAudioTime=-1;audioStall=0
 let a=trackEls[i]
 try{a.currentTime=0}catch{}
 if(on&&musicStarted){let p=a.play();if(p&&p.catch)p.catch(()=>{})}
}
trackEls.forEach((a,i)=>{
 a.addEventListener('pause',()=>{
  if(i!==curTrack||!musicStarted||!on||document.hidden)return
  setTimeout(()=>{if(on&&musicStarted&&i===curTrack&&a.paused&&!a.ended&&!document.hidden)a.play().catch(()=>{})},280)
 })
 a.addEventListener('error',()=>{
  if(i!==curTrack||!musicStarted)return
  setTimeout(()=>{try{a.load()}catch{};if(on&&musicStarted&&i===curTrack)a.play().catch(()=>{})},700)
 })
})
function musicTick(){
 if(!musicStarted)return
 let now=performance.now(),dt=musicPrev?Math.max(.02,Math.min(.3,(now-musicPrev)/1000)):.08;musicPrev=now
 if(!on){gains.fill(0);trackEls.forEach(a=>{a.volume=0;if(!a.paused)a.pause()});return}
 let a=trackEls[curTrack]
 if(a.paused&&!a.ended&&!document.hidden){let p=a.play();if(p&&p.catch)p.catch(()=>{})}
 // Al terminar una pista vuelve a empezar con fundido suave, sin cortes.
 let endFade=1
 if(a.ended){
  try{a.currentTime=0}catch{}
  gains[curTrack]=0;lastAudioTime=-1;audioStall=0
  let p=a.play();if(p&&p.catch)p.catch(()=>{})
  endFade=0
 }else if(isFinite(a.duration)&&a.duration>0){
  let rem=a.duration-a.currentTime
  if(rem<2.2)endFade=limit(rem/2.2)
 }
 // Mezcla en S: la pista que entra sube y la que sale baja durante XFADE segundos.
 for(let k=0;k<TRACK_COUNT;k++){
  let x=trackEls[k],target=k===curTrack?1:0,g=gains[k]
  g=g<target?Math.min(target,g+dt/XFADE):Math.max(target,g-dt/XFADE)
  gains[k]=g
  let v=BGM_VOL*smooth(g)*(k===curTrack?endFade:1)
  try{x.volume=Math.max(0,Math.min(1,v))}catch{}
  if(k!==curTrack&&g<=0&&!x.paused)x.pause()
 }
 if(document.hidden)return
 // Si el audio se queda trabado sin avanzar (buffer/OS), lo destrabamos suavemente.
 if(Math.abs(a.currentTime-lastAudioTime)<.02)audioStall++;else audioStall=0
 lastAudioTime=a.currentTime
 if(audioStall>50){audioStall=0;try{a.currentTime=Math.min(a.duration||1e9,a.currentTime+.08)}catch{};a.play().catch(()=>{})}
}
setInterval(musicTick,80)
function unlock(){
 if(!musicStarted)startMusic()
 else if(on){let a=trackEls[curTrack];if(a.paused&&!a.ended)a.play().catch(()=>{})}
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
$('sound').onclick=()=>{
 on=!on
 if(on){
  if(!musicStarted)startMusic()
  else{gains[curTrack]=Math.min(gains[curTrack],.15);let a=trackEls[curTrack];if(a.paused&&!a.ended)a.play().catch(()=>{})}
  audio?.resume?.();tone(660,.3)
 }else{
  trackEls.forEach(a=>a.pause());audio?.suspend()
 }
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
 nodeIdx=i;clock=0;beatIdx=0;beatT=0;caption=null;toast=null;reading=null;secretNote=null;nearObj=null;air=vy=jumps=hurt=spin=jumpBuf=land=0;objects=[];fx=[];firedCaps=new Set();mini=null
 let n=STORY[i]
 if(musicStarted){let z=stageTrack(n);if(z>curTrack)switchTrack(z)}
 if(n.type==='mini'){
  enterMini(n)
 }else if(n.type==='play'){
  mode='play';dist=startDist;cpDist=startDist;life=3;hurt=.7
  if(startDist>0&&data.cpScore!=null)score=data.cpScore;else data.cpScore=score
  for(let tr of n.triggers||[])if(tr.at<=startDist)firedCaps.add(tr.at)
  let inter={};for(let it of n.interactables||[])inter[it.id]=it
   objects=(n.objects||[]).map(([type,x,h,id])=>({type,x,h,id,used:false,...(type==='letter'?inter[id]||{}:{})}))
  for(let [x,h] of n.wisps||[])objects.push({type:'wisp',x,h,phase:x*.013,ox:0,oy:0,used:false})
  button('');pause.hidden=false;interactButton('')
  if(n.intro&&startDist===0)toastMsg(n.intro)
  saveGame()
 }else{
  mode='scene';dist=0;button('');pause.hidden=true;interactButton('')
  if(n.beats&&n.beats.length)beatIdx=0
  saveGame()
 }
}
function fadeTo(fn,dur=.55){if(trans)return;trans={t:0,dur,phase:'out',fn}}
function goNode(i,d=0){fadeTo(()=>enterNode(i,d),.55)}
function nextNode(){
 if(nodeIdx+1>=STORY.length){fadeTo(()=>{mode='end';pause.hidden=true;button('Volver a jugar',68);interactButton('');try{localStorage.removeItem(SAVEKEY)}catch{}},.6);return}
 goNode(nodeIdx+1)
}
function sceneAdvance(){
 let n=STORY[nodeIdx],b=n.beats[beatIdx]
 if(b){
  let chars=Math.floor(Math.max(0,beatT)*TYPE_CPS)
  if(chars<b.text.length){beatT=b.text.length/TYPE_CPS+.05;return}
  if(beatIdx+1<n.beats.length){
   beatIdx++;beatT=0
   let nb=n.beats[beatIdx];clock=Math.max(clock,nb.at||0)
   return
  }
 }
 nextNode()
}
function begin(){
 unlock();landscape()
 if(trans)return
 if(secretNote){secretNote=null;return}
 if(mode==='mini'){miniTap(null);return}
 if(mode==='menu'){fadeTo(resume,.45);return}
 if(mode==='pause'){mode='play';button('');pause.hidden=false;return}
 if(mode==='scene'){sceneAdvance();return}
 if(mode==='letter'){reading=null;mode='play';interactButton('');return}
 if(mode==='lost'){goNode(nodeIdx,cpDist);return}
 if(mode==='end'){fadeTo(()=>{fresh();enterNode(0)},.55);return}
}
action.onclick=begin
interactBtn.onclick=()=>{if(trans)return;if(secretNote){secretNote=null;return}if(mode==='play'&&nearObj)openReading(nearObj);else if(mode==='scene')sceneAdvance()}
function freeze(){
 if(trans)return
 if(mode==='play'){mode='pause';button('Continuar',55);pause.hidden=true;interactButton('')}
 else if(mode==='pause')begin()
}
pause.onclick=freeze
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')freeze()}else if(on)musicTick()})
addEventListener('focus',()=>{if(on)musicTick()})
addEventListener('pageshow',()=>{if(on)musicTick()})
function jump(){
 if(mode!=='play'||trans)return
 if(jumps>=2){jumpBuf=.14;return}
 vy=jumps?360:378;jumps++;pressT=t
 if(jumps===2)spin=1
 tone(jumps===1?245:369,.22,.06,0,850)
 burst(playerX(),Y-air-4,jumps===1?'#fd99ac':'#f8d596',8)
}
let pressT=-9
function jumpCut(){if(mode==='play'&&vy>260&&t-pressT>.12)vy*=.55}
canvas.onpointerup=()=>jumpCut()
addEventListener('keyup',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))jumpCut()})
canvas.onpointerdown=e=>{
 e.preventDefault();unlock()
 if(trans)return
 if(secretNote){secretNote=null;return}
 let rc=canvas.getBoundingClientRect(),mx=(e.clientX-rc.left)/rc.width*W,my=(e.clientY-rc.top)/rc.height*H
 if(mode==='menu'&&loadGame()){
  let w=W*.36
  if(mx>W/2-w/2&&mx<W/2+w/2&&my>H*.70&&my<H*.70+32){fadeTo(()=>{fresh();enterNode(0)},.45);return}
 }
 if(mode==='play')jump()
 else if(mode==='mini')miniTap(mx,my)
 else if(mode==='scene')sceneAdvance()
 else if(mode==='letter'){reading=null;mode='play';interactButton('')}
}
addEventListener('keydown',e=>{
 if(e.repeat)return
 unlock()
 if(trans)return
 if(secretNote&&['Space','ArrowUp','KeyW','Enter','KeyE','Escape'].includes(e.code)){e.preventDefault();secretNote=null;return}
 if(e.code==='Escape'||e.code==='KeyP'){freeze();return}
 if(e.code==='KeyN'&&mode==='menu'){fadeTo(()=>{fresh();enterNode(0)},.45);return}
 if(['Space','ArrowUp','KeyW','Enter','KeyE'].includes(e.code)){
  if(e.code==='Enter'&&e.target.tagName==='BUTTON')return
  e.preventDefault()
  if(mode==='play'){
   if(e.code==='KeyE'&&nearObj)openReading(nearObj)
   else jump()
  }else if(mode==='mini')miniTap(null)
  else if(mode==='scene')sceneAdvance()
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
 if(toast){toast.age+=dt;if(toast.age>4)toast=null}
 if(flash>0)flash=Math.max(0,flash-dt*2.8)
 for(let f of fx){f.age+=dt;f.dy+=225*dt;f.x+=f.dx*dt;f.y+=f.dy*dt}
 fx=fx.filter(f=>f.age<.57)
 if(trans){
  trans.t+=dt
  if(trans.t>=trans.dur){
   if(trans.phase==='out'){let fn=trans.fn;trans.phase='in';trans.t=0;trans.fn=null;if(fn)fn()}
   else trans=null
  }
  return
 }
 if(mode==='scene'){
  let n=STORY[nodeIdx],b=n.beats[beatIdx]
  let cap=beatIdx+1<n.beats.length?n.beats[beatIdx+1].at:n.clockMax
  clock=cap>clock?Math.min(clock+dt,cap):clock
  beatT+=dt
  if(n.id==='ashes'||n.id==='phoenix')flash=(sin(t*1.3)> .985)?1:flash
  return
 }
 if(mode==='mini'){advanceMini(dt);return}
 if(mode!=='play')return
 if(secretNote){secretNote.age+=dt;if(secretNote.age>7.5)secretNote=null;return}
 let n=STORY[nodeIdx]
 clock+=dt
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
  if(dist>=p&&cpDist<p){cpDist=p;data.cpNode=nodeIdx;data.cpDist=p;data.cpScore=score;saveGame();toastMsg('Farol encendido · progreso guardado');tone(587,.3,.07);tone(880,.5,.06,.1)}
 }
 for(let tr of n.triggers||[]){
  if(dist>=tr.at&&!firedCaps.has(tr.at)){
   firedCaps.add(tr.at);caption={id:tr.at,who:tr.who,text:tr.text,age:0}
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
   o.ox=sin(t*1.7+o.phase)*5;o.oy=-sin(t*3.2+o.phase)*6
   if(!hurt&&Math.hypot(o.x+o.ox-dist,o.h+o.oy-(air+24))<21){
    life--;hurt=1.4;tone(218,.5,.19,0,54)
    burst(playerX()+o.ox,Y-o.h-o.oy,'#ff1649',18)
    if(!life){mode='lost';pause.hidden=true;button('Reintentar',58);return}
   }
  }
 }
 if(!nearObj||Math.abs(nearObj.x-dist)>40)nearObj=null
 interactButton(nearObj?(nearObj.label||'Leer'):'')
 for(let sec of n.secrets||[]){
  if(!data.secrets.includes(sec.id)&&Math.abs(sec.x-dist)<34&&Math.abs(sec.h-air-27)<44){
   data.secrets.push(sec.id);saveGame();tone(1046,.4,.1);tone(1568,.5,.08,.1);tone(2093,.6,.05,.16)
   toast=null
   secretNote={name:sec.name,text:sec.text||'',age:0}
   burst(playerX()+sec.x-dist,Y-sec.h,'#ffd69e',22)
  }
 }
 if(dist>=n.len){nextNode()}
}
function love(){return Math.min(100,score*2+data.secrets.length*3+Object.keys(data.letters).length*2)}
function drawBG(kind,node){
 seed=3434;stars=[]
 switch(kind){
  case 'roomCold':bgRoom(true,0);break
  case 'roomWarm':bgRoom(false,1);break
  case 'parkWarm':bgPark(true,node&&node.fadeWarm?smooth((dist-2500)/2000):0,dist);break
  case 'parkCold':bgPark(false,.9,dist);break
  case 'station':bgStation(true);break
  case 'storm':bgStorm(0,flash);break
  case 'calmSea':bgCalmSea(0);break
  case 'shore':bgShore(true,dist);break
  case 'sakura':bgSakura();break
  case 'forest':bgForest();break
  case 'lanterns':bgLanterns();break
  default:bgCalmSea(0)
 }
}
function drawProps(node){
 const p=node.props||[],m=W/2
 for(let v of p){
  if(v==='childWindow'){character('arlen',W*.68,Y*.06,1.4,false,{mood:(STORY[nodeIdx].beats[beatIdx]||{}).mood||'calm',phase:1})}
  if(v==='childBed'){character('alex',W*.38,Y*.31,.5,false,{pose:'sit',mood:'sad',phase:2})}
  if(v==='hug'){
   let a=smooth((clock-7)/1.2)*(1-smooth((clock-11.5)/2))
   if(a>0)hugSilhouette(W*.72,Y*.66,a*.92)
  }
  if(v==='metalBed'){
   let bm=(STORY[nodeIdx].beats[beatIdx]||{}).mood||'sad'
   let aAr=smooth((clock-14.2)/1.6)
   character('alex',W*.36,Y*.30,.6,false,{pose:'sit',mood:bm,phase:2})
   if(aAr>0)character('arlen',W*.47,Y*.30,.6,false,{pose:'sit',mood:'smile',phase:0,alpha:aAr})
  }
  if(v==='windows'){
   let t=Y*.40,bot=Y*.72
   box(W*.06,t,W*.88,bot-t,'#1d1132');box(W*.06,t,W*.88,5,'#3a2358');poly('#160a28',W*.04,t,W*.5,t-14,W*.96,t)
   for(let x=W*.06;x<W*.94;x+=16)box(x,t+5,1,bot-t-5,'#170d29')
   box(W*.46,bot-34,W*.09,34,'#12081f');box(W*.46,bot-34,W*.09,3,'#6e4a86');box(W*.46+W*.09-6,bot-20,2,2,'#ffd69e')
   for(let i=0;i<5;i++)windowObject(W*(.12+i*.17),t+7,smooth((clock-2)/4-i*.45))
   character('arlen',W*.4,Y*.03,1.25,false,{mood:'smile',phase:2})
   character('alex',W*.6,Y*.03,1.25,false,{mood:'calm',phase:0})
   
  }
  if(v==='question'){
   let rainA=smooth((clock-7)/2)
   if(rainA>0)rainLayer(round(W*.35*rainA),.3*rainA)
   character('arlen',W*.38,Y*.06,1.12,false,{mood:clock>9?'cry':'sad',phase:0})
   character('alex',W*.62,Y*.06,1.12,false,{mood:'numb',phase:2})
   if(clock>=7&&clock<10.5){c.save();c.globalAlpha=.6;box(W*.49,Y*.56,2,Y-20,'#9776bc');c.restore()}
  }
  if(v==='fallPhoenix'){
   let f=smooth(clock/8)
   character('arlen',W*.34,Y*.06,1.2,false,{mood:'cry',alpha:1-f*.85,phase:0})
   phoenix(W*.62,Y*.76-f*42,.85+f*.35,0,f)
   emberField(40,.9)
  }
  if(v==='phoenixRise'){
   let f=smooth(clock/6)
   phoenix(W*.5,Y*.86-f*72,.8+f*.55,1,1)
   for(let i=0;i<5;i++)glow(W*(.18+i*.16),Y*.80,30+sin(t*3+i)*10,'#ff6b3d44')
  }
  if(v==='fourteen'){
   let a=smooth((clock-2)/2)
   character('alex',W*.28,Y*.05,1.3,false,{mood:'sad',phase:0})
   character('alex',W*.66,Y*.05,1.25,false,{mood:'calm',alpha:a*.85,phase:1})
   // Dos manos tomadas en la distancia
   let hx=W*.55,hy=Y*.72
   limb(hx-16,hy,hx-4,hy+3,hx+6,hy,'#c77b82',6);limb(hx+18,hy,hx+6,hy+3,hx-4,hy,'#f8c6b5',6)
   for(let i=0;i<7;i++)letterObject(W*(.35+i*.08),Y*.4+sin(t*2+i)*6,false)
  }
  if(v==='numbAlex'){
   character('alex',W*.48,Y*.05,1.4,false,{mood:'numb',phase:0})
   rainLayer(round(W*.3),.28)
   for(let i=0;i<4;i++)box(W*(.3+i*.14),Y*.86,2,3,'#9ec2d855')
  }
  if(v==='twoBoats'){
   let a=smooth(clock/5),by2=Y*.66,rowL=t*2.2,rowR=t*2.2+1
   boat(W*.28+a*W*.07,by2,-.04+sin(t*2)*.02,rowL)
   boat(W*.72-a*W*.07,by2,.04+sin(t*2+1)*.02,rowR)
   character('arlen',W*.28+a*W*.07,Y-by2-4,.55,false,{pose:'row',row:rowL,mood:'sad',phase:0})
   character('alex',W*.72-a*W*.07,Y-by2-4,.55,false,{pose:'row',row:rowR,mood:'sad',phase:2})
   letterObject(W*.5,Y*.48+sin(t*2)*3,true)
  }
  if(v==='roblox'){
   let gy=Y*.71,fx=W*.5
   glow(fx,gy-8,42+sin(t*6)*6,'#ffb05a66')
   for(let i=0;i<4;i++)box(fx-8+i*5,gy-2,4,3,'#3a2330')
   for(let i=0;i<7;i++){
    let fh=10+Math.abs(sin(t*6+i*.7))*12-Math.abs(i-3)*1.5
    box(fx-7+i*2,gy-4-fh,3,round(fh),i%3===0?'#ffe08a':(i%3===1?'#ff9a4d':'#ff6b3d'))
   }
   for(let i=0;i<6;i++){let sp=(t*.65+i*.19)%1;box(fx-8+sin(t*3+i)*10,gy-16-sp*40,2,2,i%2?'#ffd69e':'#ff8a4d')}
   let bm=(STORY[nodeIdx].beats[beatIdx]||{}).mood||'smile'
   character('arlen',W*.36,Y-gy+4,.62,false,{pose:'sit',mood:beatIdx>=4?'smile':'calm',phase:0})
   character('alex',W*.64,Y-gy+4,.62,false,{pose:'sit',mood:bm,phase:2})
   for(let i=0;i<3;i++){let a=(t*.35+i*.33)%1;heart(W*(.45+i*.05)+sin(t+i)*3,gy-46-a*26,.55,a>.12&&a<.95)}
  }
  if(v==='finalPhoenix'){
   let f=smooth(clock/7)
   phoenix(W*.5,Y*.98-f*58,1+f*.28,2,1)
   featherField(26,.85)
   character('arlen',W*.5,Y*.22,.62,false,{mood:'smile',alpha:1-smooth((clock-2)/2.5),phase:0})
  }
  if(v==='ending'){
   character('arlen',W*.38,Y*.05,1.3,false,{mood:'smile',phase:0})
   if(data.secrets.length>=totalSecrets-2||((STORY[nodeIdx].beats[beatIdx]||{}).who==='alex'))character('alex',W*.66,Y*.05,1.3,false,{mood:'calm',phase:2,alpha:.9})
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
function fitLabel(str,x,y,maxSize,maxW,color,depth=1,align='center',edge=3){
 let size=maxSize
 c.font='bold '+size+'px p,monospace'
 while(size>9&&Math.max(...String(str).split('\n').map(l=>c.measureText(l).width))>maxW){size--;c.font='bold '+size+'px p,monospace'}
 label(str,x,y,size,color,depth,align,edge)
}
function dialogueMetrics(who,text){
 let hasWho=!!who
 let x=W*.06,w=W*.88
 let face=hasWho?Math.min(50,Math.max(38,round(H*.14))):0
 let tx=hasWho?x+face+24:x+18,tw=hasWho?w-(face+42):w-36
 let fs=Math.max(13,Math.min(17,round(H/21))),full=wrapText(text||'',tw,fs)
 while(full.length>3&&fs>11){fs--;full=wrapText(text||'',tw,fs)}
 let gap=round(fs*1.4),padTop=hasWho?30:16,h=padTop+full.length*gap+12,y=8
 return {x,y,w,h,fs,gap,full,tx,tw,padTop,face,hasWho,lines:full.length}
}
function dialogueBox(who,text,alpha=1){
 if(!text)return
 let m=dialogueMetrics(who,text),b=STORY[nodeIdx].beats[beatIdx]
 let mood=b&&b.mood||'calm',sp=SPK[who==='alex'?'alex':'arlen']
 c.save();c.globalAlpha=alpha;c.translate(0,round((1-alpha)*-5))
 framePanel(m.x,m.y,m.w,m.h,sp.bg+'f2',sp.rim,sp.rim+'55')
 if(who){
  faceBadge(who,mood,m.x+14+m.face/2,m.y+m.h/2+2,m.face)
  label(who==='alex'?'Alex':'Arlen',m.tx,m.y+14,11,sp.label,0,'left',2)
 }
 let chars=Math.min(text.length,Math.floor(Math.max(0,beatT)*TYPE_CPS))
 drawLines(wrapText(text.slice(0,chars),m.tw,m.fs),m.tx,m.y+m.padTop,m.fs,m.gap,'#fff2e2',4)
 if(chars>=text.length&&Math.sin(t*6)>-.3){
  let ax=m.x+m.w-16,ay=m.y+m.h-10
  box(ax-5,ay-3,3,2,'#ffd69e');box(ax-2,ay-1,3,2,'#ffd69e');box(ax+1,ay-3,3,2,'#ffd69e')
 }
 c.restore()
}
function captionBox(){
 if(!caption)return
 let who=caption.who,hasWho=!!who
 let x=W*.08,w=W*.84
 let face=hasWho?Math.min(42,Math.max(32,round(H*.11))):0
 let tx=hasWho?x+face+18:x+15,tw=hasWho?w-(face+34):w-30
 let fs=Math.max(12,Math.min(16,round(H/22))),full=wrapText(caption.text,tw,fs)
 while(full.length>2&&fs>11){fs--;full=wrapText(caption.text,tw,fs)}
 let gap=round(fs*1.4),padTop=hasWho?24:12,y=toast?128:92
 let h=padTop+full.length*gap+8,sp=SPK[who==='alex'?'alex':'arlen']
 framePanel(x,y,w,h,(hasWho?sp.bg:'#100922')+'e8',hasWho?sp.rim:'#ff9db4',hasWho?sp.rim+'55':'#ff9db455')
 if(hasWho){
  faceBadge(who,caption.mood||'calm',x+10+face/2,y+h/2,face)
  label(who==='alex'?'Alex':'Arlen',tx,y+11,10,sp.label,0,'left',2)
 }
 let chars=Math.min(caption.text.length,Math.floor(caption.age*TYPE_CPS))
 drawLines(wrapText(caption.text.slice(0,chars),tw,fs),tx,y+padTop,fs,gap,'#fff2e2',3)
}
function hud(node){
 let x=round(W*.05),w=Math.min(155,W*.28)
 label('Recuerdos de Arlen',x,25,12,'#fff2fa',1,'left',2)
 label(love()+'%',x+w+7,43,12,'#ff86aa',1,'left',2)
 box(x-2,36,w+4,14,'#f8b3d5');box(x-1,37,w+2,12,ink)
 box(x+1,39,(w-2)*love()/100,8,'#f6235c');box(x+1,39,(w-2)*love()/100,3,'#ff8da5')
 for(let i=0;i<3;i++)heart(x+8+i*21,67,1.25,i<life)
 label('Secretos  '+data.secrets.length+'/'+totalSecrets,W*.83,25,12,'#ffd69e',1,'right',2)
 label(ACTS[node.act],W*.83,43,11,'#ffb3d5',1,'right',2)
 let width=W*.46,a=(W-width)/2
 box(a,H-16,width,4,'#493556');box(a,H-16,width*dist/node.len,4,'#e32e63')
 heart(a+width*dist/node.len,H-14,1.1)
 box(a+width,H-26,2,17,'#f4dbe7');box(a+width+2,H-26,10,7,'#ff3761')
 for(let p of node.checkpoints||[])box(a+width*p/node.len-1,H-19,2,10,'#ffd69e99')
}
function thinkPos(node,who){
 let alex=who==='alex'
 switch(node.id){
  case 'child': return [W*.80,Y*.40,1,0]
  case 'windows': return [alex?W*.68:W*.32,Y*.42,1,alex?0:1]
  case 'question': return [alex?W*.69:W*.31,Y*.43,1,alex?0:1]
  case 'ashes': case 'phoenix': return [alex?W*.62:W*.29,Y*.42,1,alex?0:1]
  case 'act3': case 'metalBed': return [W*.48,Y*.43,1,0]
  case 'fourteen': return [W*.29,Y*.42,1,0]
  case 'numb': return [W*.58,Y*.43,1,0]
  case 'twoBoats': return [alex?W*.76:W*.26,Y*.42,1,alex?0:1]
  case 'roblox': return [alex?W*.72:W*.30,Y*.40,1,alex?0:1]
  case 'finalPhoenix': return [W*.86,Y*.36,.9,0]
  case 'ending': return [alex?W*.79:W*.27,Y*.40,1,alex?0:1]
 }
 return [alex?W*.69:W*.31,Y*.45,1,alex?0:1]
}
function drawScene(node){
 drawBG(node.bg,node)
 drawProps(node)
 let b=node.beats[beatIdx]
 if(b&&b.think&&b.text){
  let tw=b.thinkWho||b.who,tp=thinkPos(node,tw)
  if(tp)thinkAt(b,tw,tp[0],tp[1],tp[2],beatT,tp[3])
 }
 if(b&&b.big){
  let a=smooth(beatT*2.5)
  c.save();c.globalAlpha=a
  let lines=b.big.split('\n').length,m=b.text?dialogueMetrics(b.who,b.text):{y:8,h:0}
  let top=(b.text?m.y+m.h:0)+10,bot=H*.50,cy=round((top+bot)/2)
  let fsMax=lines>1?Math.min(22,W/30):Math.min(30,W/19)
  fitLabel(b.big,W/2,cy,fsMax,W*.9,'#ff416a',3,'center',5)
  c.restore()
 }
 if(b&&b.text)dialogueBox(b.who,b.text,smooth(Math.min(1,beatT*4)))
 let hint=coarse?'Toca para continuar':'Clic, espacio o E para continuar'
 label(hint,W*.94,H-12,10,'#e8c7dcaa',0,'right',1)
}
function drawPlay(node){
 drawBG(node.bg,node)
 if(node.fadeWarm){let f=smooth((dist-2500)/2000)*.4;c.save();c.globalAlpha=f;box(0,0,W,H,'#202b3d');c.restore()}
 for(let p of node.checkpoints||[]){let sx=p-dist;if(sx>-40&&sx<W+40)lantern(sx,Y-12,dist>=p)}
 for(let sec of node.secrets||[]){
  if(data.secrets.includes(sec.id))continue
  let sx=sec.x-dist
  if(sx>-30&&sx<W+30){glow(sx,Y-sec.h,26+sin(t*5)*5,'#ffd69e77');jewel(sx,Y-sec.h,7,'#ffd69e');star(sx,Y-sec.h,3,'#fff2e2')}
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
  character(node.player,px,air,.61,true,{spin,land,air,mood,alpha:blink})
 }
 if(nearObj&&!nearObj.used){
  let sx=px+nearObj.x-dist
  label(coarse?'Toca «Leer»':'Pulsa E para leer',sx,Y-nearObj.h-22,11,'#ffd69e',1)
 }
 hud(node)
 captionBox()
 if(hurt>1.18){c.globalAlpha=hurt-1.18;box(0,0,W,H,'#ff0a3a');c.globalAlpha=1}
 if(mode==='lost'){box(0,0,W,H,'#0a061bad');fitLabel('El olvido te alcanzó',W/2,H*.4,30,W*.9,'#ff6989',3);label('Tus faroles siguen encendidos',W/2,H*.48,14,'#ffd69e',1)}
 if(mode==='pause'){box(0,0,W,H,'#0a061bad');label('Pausa',W/2,H*.4,Math.min(34,W/12),'#ff6989',3)}
}
function drawLetter(){
 box(0,0,W,H,'#070512e0')
 let w=Math.min(W*.78,470),h=Math.min(H*.74,290),x=(W-w)/2,y=(H-h)/2
 framePanel(x,y,w,h,'#f4e3c6','#8b5570')
 label(reading.title,W/2,y+24,Math.max(13,Math.min(18,round(W/26))),'#7c2047',0)
 box(x+24,y+40,w-48,1,'#c49a7a')
 let fs=Math.max(12,Math.min(15,round(W/34)))
 let count=()=>reading.lines.reduce((n,l)=>n+wrapText(l,w-56,fs).length,0)
 while(count()*round(fs*1.5)>h-118&&fs>10)fs--
 let gap=round(fs*1.5),ly=y+60
 for(let line of reading.lines){
  for(let l of wrapText(line,w-56,fs)){
   label(l,round(x+28),round(ly),fs,'#3a2238',0,'left',0);ly+=gap
  }
  ly+=round(gap*.45)
 }
 label(coarse?'Toca para seguir':'Espacio / E para seguir',W/2,y+h-18,11,'#8b5570',0)
}
function drawSecretNote(){
 let n=secretNote,a=Math.min(1,n.age*5)
 c.save();c.globalAlpha=a
 box(0,0,W,H,'#07051290')
 let w=Math.min(W*.78,470),fs=Math.max(12,Math.min(16,round(W/34))),lines=wrapText(n.text,w-48,fs)
 let gap=round(fs*1.5),h=80+lines.length*gap,x=(W-w)/2,y=Math.max(24,round((H-h)/2))
 framePanel(x,y,w,h,'#1a0f2ef5','#ffd69e','#ffd69e55')
 heart(x+24,y+23,1.15)
 label('SECRETO ENCONTRADO',x+w/2+6,y+23,11,'#ffd69e',0)
 label(n.name,x+w/2,y+45,Math.max(13,Math.min(19,round(W/26))),'#fff2e2',1)
 box(x+20,y+58,w-40,1,'#ffd69e44')
 let ly=y+68
 for(let l of lines){label(l,x+w/2,ly,fs,'#ffe9d6',0,'center',1);ly+=gap}
 label(coarse?'Toca para seguir':'Clic o espacio para seguir',x+w/2,y+h-11,10,'#c9a2ff',0)
 c.restore()
}
function enterMini(n){
 mode='mini';dist=0;button('');pause.hidden=true;interactButton('')
 mini={game:n.game,score:0,need:n.need||6,done:0,phase:0,adv:0,wob:0,items:[],order:[]}
 if(n.game==='lanterns'){
  let spots=[[.15,.43],[.35,.52],[.50,.40],[.65,.52],[.85,.43],[.26,.62],[.50,.64],[.74,.61]]
  for(let k=0;k<mini.need;k++){
   let sp=spots[k%spots.length]
   mini.items.push({nx:sp[0]+(k>=spots.length?(k%2?.06:-.06):0),ny:sp[1]+(k>=spots.length?.05:0),phase:k*1.3,lit:false,rise:0})
  }
  mini.order=[2,0,4,1,5,3,6,7].filter(k=>k<mini.need)
 }else if(n.game==='hearts'){
  for(let k=0;k<mini.need;k++)mini.items.push({nx:.12+.76*((k*37%100)/100),y:-18-k*44,vy:42+(k%3)*6,phase:k*1.3,got:false})
 }
 if(n.intro)toastMsg(n.intro)
 tone(523,.25,.06);saveGame()
}
function lanternActive(){
 if(!mini)return -1
 for(let q of mini.order){if(q<mini.items.length&&!mini.items[q].lit)return q}
 for(let i=0;i<mini.items.length;i++)if(!mini.items[i].lit)return i
 return -1
}
function advanceMini(dt){
 let n=STORY[nodeIdx]
 mini.wob=Math.max(0,mini.wob-dt*2)
 mini.adv=Math.max(0,mini.adv-dt*2.4)
 if(mini.done>0){mini.done+=dt;if(mini.done>1.15)nextNode();return}
 if(n.game==='row'){
  mini.phase+=dt*.85
  if(sin(t*1.9)>.993)flash=1
 }else if(n.game==='lanterns'){
  for(let it of mini.items)if(it.lit)it.rise=Math.min(26,it.rise+dt*22)
 }else if(n.game==='hearts'){
  for(let it of mini.items){
   if(it.got)continue
   it.y+=it.vy*dt
   if(it.y>H-14){it.y=-22;it.nx=.12+.76*((Math.sin(it.phase*7.3+t)*1+1)/2)}
  }
 }
}
function miniTap(mx,my){
 if(mode!=='mini'||!mini||mini.done)return
 let n=STORY[nodeIdx],hit=false
 if(n.game==='row'){
  let cyc=mini.phase%1,rr=46-38*cyc
  hit=Math.abs(rr-20)<11
  if(hit){mini.score++;burst(W*.5,Y*.47,'#ffd69e',16);tone(660,.25,.08);tone(880,.3,.06,.07)}
  else{mini.wob=1;tone(196,.16,.07)}
  mini.phase=Math.floor(mini.phase)+1
 }else if(n.game==='lanterns'){
  let k=-1
  if(mx==null)k=lanternActive()
  else{
   for(let i=0;i<mini.items.length;i++){
    let it=mini.items[i];if(it.lit)continue
    let x=W*it.nx+sin(t*1.1+it.phase)*5,y=Y*it.ny+sin(t*1.8+it.phase)*4
    if(Math.hypot(mx-x,my-y)<44){k=i;break}
   }
  }
  if(k>=0&&k<mini.items.length&&!mini.items[k].lit){
   mini.items[k].lit=true;hit=true;mini.score++
   burst(W*mini.items[k].nx,Y*mini.items[k].ny,'#ffd69e',18)
   tone(784,.3,.08);tone(1046,.4,.07,.08)
  }
 }else if(n.game==='hearts'){
  let k=-1
  if(mx==null){
   let best=-1e9
   for(let i=0;i<mini.items.length;i++){let it=mini.items[i];if(it.got)continue;if(it.y>best){best=it.y;k=i}}
  }else{
   for(let i=0;i<mini.items.length;i++){
    let it=mini.items[i];if(it.got)continue
    let x=it.nx*W+sin(t*1.4+it.phase)*18
    if(Math.hypot(mx-x,my-it.y)<38){k=i;break}
   }
  }
  if(k>=0&&mini.items[k]&&!mini.items[k].got){
   let it=mini.items[k];it.got=true;hit=true;mini.score++
   burst(it.nx*W+sin(t*1.4+it.phase)*18,it.y,'#ff6f9b',16)
   tone(880,.25,.08);tone(1174,.35,.06,.07)
  }
 }
 if(hit){
  mini.adv=1
  if(mini.score>=mini.need&&!mini.done){mini.done=.001;toastMsg(n.doneText||'¡Listo!');tone(1046,.5,.07);tone(1568,.6,.05,.1)}
 }
}
function drawMiniRow(){
 let adv=mini.adv,wob=sin(t*30)*mini.wob*3
 let bx=W*.5+adv*14+sin(t*1.8)*6,by=Y*.72+sin(t*2.6)*2+wob
 let row=t*4.2
 boat(bx,by,sin(t*2.2)*.03+adv*.06,row)
 character('arlen',bx,Y-by-4,.55,false,{pose:'row',row,mood:mini.done?'smile':(mini.wob>.25?'sad':'calm'),phase:0})
 let cx=W*.5,cy=Y*.47,cyc=mini.phase%1,rr=46-38*cyc,inZone=Math.abs(rr-20)<11
 glow(cx,cy,inZone?38:24,inZone?'#ffd69eaa':'#ff9dc766')
 ring(cx,cy,20,inZone?'#fff2c2':'#ffb8d8',3)
 ring(cx,cy,rr,inZone?'#fff2c2':'#ffd69e',3)
 heart(cx,cy,1.15,true)
 label(inZone?'¡Ahora!':'Esperá…',cx,cy-46,11,inZone?'#fff2c2':'#ffb8d8',1)
 if(mini.wob>.1)label('Casi…',W*.5,Y*.61,12,'#ffb8d8',1)
}
function drawMiniLanterns(){
 let active=lanternActive()
 for(let k=0;k<mini.items.length;k++){
  let it=mini.items[k],x=W*it.nx+sin(t*1.1+it.phase)*5,y=Y*it.ny+sin(t*1.8+it.phase)*4
  if(it.lit){
   let ly=y-it.rise
   glow(x,ly,32+sin(t*3+k)*4,'#ffd69e99')
   box(x-9,ly-11,18,22,'#2b1a30');box(x-7,ly-9,14,18,'#ffd69e');box(x-5,ly-7,10,14,'#fff2c2');box(x-1,ly-5,2,10,'#ffb37a')
   box(x-5,ly-13,10,2,'#2b1a30');box(x-3,ly+11,6,2,'#2b1a30')
  }else{
   let isAct=k===active
   if(isAct){glow(x,y,30+sin(t*5)*5,'#ffd69e88');ring(x,y,26+sin(t*4)*2,'#ffe9b0',3)}
   box(x-8,y-10,16,20,'#2b1a30');box(x-6,y-8,12,16,isAct?'#b06a8a':'#5a3a66');box(x-4,y-6,8,12,isAct?'#8a4a6e':'#3d2a4e')
   box(x-4,y-12,8,2,'#2b1a30');box(x-2,y+10,4,2,'#2b1a30')
   if(isAct){star(x+10,y-12,2,'#fff2c2');star(x-11,y+8,1,'#ffd69e')}
  }
 }
}
function drawMiniHearts(){
 for(let i=0;i<14;i++){let x=((i*173+t*16*(1+(i%3)*.2))%W),y=((i*97+t*22)%H);petal(x,y,i%2?'#ffc7dd':'#fff0f6',1)}
 for(let it of mini.items){
  if(it.got)continue
  let x=it.nx*W+sin(t*1.4+it.phase)*18,y=it.y
  glow(x,y,20+sin(t*4+it.phase)*4,'#ff7ea877')
  heart(x,y,1.55+sin(t*3+it.phase)*.06,true)
  if(Math.sin(t*5+it.phase)>.6)star(x+11,y-12,2,'#fff2c2')
 }
}
function drawMini(node){
 drawBG(node.bg,node)
 if(node.game==='row')drawMiniRow()
 else if(node.game==='lanterns')drawMiniLanterns()
 else drawMiniHearts()
 let done=Math.min(mini.score,mini.need),gen=node.game
 let txt=(gen==='row'?'Remo':gen==='lanterns'?'Faroles':'Corazones')+'  '+done+' / '+mini.need
 label(txt,W/2,20,13,'#fff2e2',1)
 let n=mini.need,tw=n*14,tx=W/2-tw/2
 for(let i=0;i<n;i++){
  let on=i<done
  if(gen==='row')box(tx+i*14,30,10,4,on?'#ffd69e':'#5a3a66')
  else if(gen==='lanterns'){box(tx+i*14,29,8,9,on?'#ffd69e':'#4a2d5e');box(tx+i*14+2,28,4,2,'#2b1a30')}
  else heart(tx+i*14+4,32,.5,on)
 }
 if(mini.done){let a=Math.min(.5,mini.done*.45);c.save();c.globalAlpha=a;box(0,0,W,H,'#fff2d0');c.restore()}
 let hint=gen==='row'?(coarse?'Toca cuando el anillo coincida':'Clic o espacio cuando el anillo coincida'):gen==='lanterns'?(coarse?'Toca el farol que brilla':'Clic en el farol que brilla, o espacio'):(coarse?'Toca los corazones que caen':'Clic en los corazones, o espacio')
 label(hint,W/2,H-14,11,'#ffe9d6',1)
}
function drawMenu(){
 let s=loadGame()
 bgCalmSea(0)
 let row=t*1.8,by=Y*.82+sin(t*2)*2
 boat(W*.28,by,-.04+sin(t*1.7)*.02,row,false)
 character('arlen',W*.28,Y-by-4,.55,false,{pose:'row',row,mood:'calm',phase:0})
 phoenix(W*.76,Y*.6,.85+sin(t*1.4)*.04,0,1)
 for(let i=-1;i<=1;i++)heart(W*.5+i*48,Y*.72+sin(t*2+i)*3,1.3)
 fitLabel('Arlen',W/2,H*.19,Math.min(52,W*.095),W*.9,'#fff3dd',4,'center',6)
 fitLabel('La última batalla de un ave fénix',W/2,H*.3,Math.min(24,W/30),W*.9,'#ff416a',3,'center',5)
 fitLabel('Una historia sobre amar, esperar y aprender a soltar',W/2,H*.39,Math.min(14,W/38),W*.92,'#ffd69e',1)
 if(s)label('N: empezar de nuevo',W/2,H*.72,12,'#e8c7dcaa',0)
}
function drawEnd(){
 bgShore(true)
 drawProps(STORY[STORY.length-1])
 box(0,0,W,H,'#0c061cd0')
 label('Fin',W/2,H*.22,46,'#ff416a',3)
 fitLabel('La última batalla de un ave fénix',W/2,H*.33,Math.min(19,W/20),W*.9,'#ffd69e',2)
 label('Recuerdos  '+love()+'%   ·   Secretos  '+data.secrets.length+'/'+totalSecrets,W/2,H*.44,14,'#fff2e2',1)
 if(data.secrets.length>=totalSecrets-2)fitLabel('El mar quedó en calma. Ella se eligió a sí misma.',W/2,H*.52,Math.min(15,W/25),W*.92,'#ff9db4',1)
 else fitLabel('Aunque el mar no terminó, ella aprendió a levantarse.',W/2,H*.52,Math.min(15,W/25),W*.92,'#ff9db4',1)
}
function render(){
 if(mode==='menu'){drawMenu();return}
 let node=STORY[nodeIdx]
 if(mode==='scene')drawScene(node)
 else if(mode==='mini')drawMini(node)
 else if(mode==='end')drawEnd()
 else{
  drawPlay(node)
  if(mode==='letter')drawLetter()
 }
 if(secretNote){drawSecretNote();return}
 if(toast){
  let a=1-smooth((toast.age-3.2)/.8)
  c.save();c.globalAlpha=a
  let w=Math.min(W*.8,520),x=(W-w)/2,y=54
  let fs=Math.max(10,Math.min(13,round(W/52))),lines=wrapText(toast.text,w-24,fs)
  while(lines.length>2&&fs>9){fs--;lines=wrapText(toast.text,w-24,fs)}
  let gap=round(fs*1.35),h=12+lines.length*gap+2
  framePanel(x,y,w,h,'#100922e8','#ffd69e')
  drawLines(lines.slice(0,2),x+12,y+9,fs,gap,'#ffd69e',2)
  c.restore()
 }
 for(let f of fx){c.globalAlpha=1-f.age/.57;box(f.x,f.y,3,3,f.col)}
 c.globalAlpha=1
 if(trans){
  let p=trans.phase==='out'?trans.t/trans.dur:1-trans.t/trans.dur
  let a=smooth(limit(p))
  c.save();c.globalAlpha=a;box(0,0,W,H,'#090418');c.restore()
  let ha=a>.25?(a-.25)/.75:0
  if(ha>0){c.save();c.globalAlpha=ha;glow(W/2,H*.5,52+sin(t*4)*6,'#ff7ea866');heart(W/2,H*.5,1.25+sin(t*5)*.1,true);c.restore()}
 }
}
function frame(now){
 let dt=Math.min(.06,(now-last)*.001);last=now
 if(mode!=='pause'&&mode!=='letter'&&!document.hidden){
  while(dt>0){let step=Math.min(dt,1/90);advance(step);dt-=step}
 }
 render();requestAnimationFrame(frame)
}
addEventListener('resize',resize);resize();button(loadGame()?'Continuar':'Jugar',45);requestAnimationFrame(frame)
