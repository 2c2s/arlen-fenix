// Paleta y primitivas del motor original, extendidas para las escenas nuevas.
const ink='#080619',hair='#161128',light='#322543',rim='#b85581',skin='#f8c6b5',shade='#c77b82'
const P={
  ink:'#080619', night:'#0d071c', deep:'#160b2c', plum:'#2a1445', violet:'#48206d',
  magenta:'#a9337c', rose:'#ff5477', pink:'#ff9db4', cream:'#fff2e2', gold:'#ffd69e',
  cold:'#7ea6c8', frost:'#c7e2f2', ash:'#7a6c82', ember:'#ff6b3d', fire:'#ffcf6b',
  sea:'#1a3654', seaHi:'#4b7b98', rain:'#9ec2d8', moss:'#2b4a3e', warm:'#f6b26b'
}
// Colores de burbuja por hablante: Alex violeta, Arlen rosa con fondo azul.
const SPK={alex:{rim:'#b388ff',bg:'#2a1748',label:'#c9a2ff',glow:'#b388ff44'},arlen:{rim:'#ff9dc7',bg:'#18284d',label:'#ffb8d8',glow:'#ff9dc744'}}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');box(x-r,y-r,2*r,2*r,g)}
function oval(x,y,w,h,col){for(let i=-h;i<=h;i++){let k=round(w*Math.sqrt(1-i*i/(h*h)));box(x-k,y+i,k*2+1,1,col)}}
function star(x,y,s,col){box(x-s,y,2*s+1,1,col);box(x,y-s,1,2*s+1,col);if(s>2)box(x-1,y-1,3,3,col)}
function pine(x,y,h,col){
 box(x-1,y-h,2,h,col)
 for(let j=0;j<h*.94;j++){let w=(.036+j/h*.17)*h*(.5+(j%(h*.16))/(h*.21))*(.7+rnd()*.5)
 box(x-w,y-h+j,w*2,1,col)}
}
function poly(col,...p){
 let ys=p.filter((_,i)=>i%2)
 for(let y=Math.min(...ys);y<Math.max(...ys);y++){
 let edges=[]
 for(let i=0;i<p.length;i+=2){
 let j=(i+2)%p.length
 if((p[i+1]>y)!=(p[j+1]>y))edges.push(round(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1])))
 }
 edges.sort((a,b)=>a-b);for(let i=0;i<edges.length;i+=2)box(edges[i],y,edges[i+1]-edges[i],1,col)
 }}
function rod(x1,y1,x2,y2,width,color){
 let n=Math.max(1,Math.ceil(Math.hypot(x1-x2,y1-y2)))
 for(let i=0;i<=n;i++)box(x1+(x2-x1)*i/n-width/2,y1+(y2-y1)*i/n-width/2,width,width,color)
}
function limb(x,y,a,b,u,v,col,w){
 for(let k of [w,w-3]){let p=k===w?ink:col;rod(x,y,a,b,k,p);rod(a,b,u,v,k,p)}
}
function label(str,x,y,size,color=P.cream,depth=1,align='center',edge=3){
 if(size<13)edge=Math.min(edge,2)
 c.save();c.textAlign=align;c.textBaseline='middle';c.font='bold '+size+'px p,monospace';c.lineJoin='round';c.lineWidth=edge;c.strokeStyle='#140820'
 let lines=String(str).split('\n'),gap=round(size*1.3),first=round(y-(lines.length-1)*gap/2),rx=round(x)
 for(let i=0;i<lines.length;i++){
  let ly=first+i*gap
  if(depth){c.strokeText(lines[i],rx,ly+depth);c.fillStyle='#7c2047';c.fillText(lines[i],rx,ly+depth)}
  if(edge)c.strokeText(lines[i],rx,ly)
  c.fillStyle=color;c.fillText(lines[i],rx,ly)
 }
 c.restore()
}
const blinking=(phase=0)=>((t+phase)%3.9)<.12
function heart(x,y,s,lit=true){
 c.save();c.translate(round(x),round(y));c.scale(s,s)
 if(lit)glow(0,0,17,'#ff1e50bb')
 let rows=['..aaa...aaa..','.abbba.abbba.','abccbbbbbbbba','abcbbbbbbbbba','abbbbbbbbbbra','abbbbbbbbbbra','.abbbbbbbbra.','..abbbbbbra..','...abbbbra...','....abbra....','.....ara.....','......a......']
 for(let i=0;i<rows.length;i++)for(let j=0;j<13;j++){
 let ch=rows[i][j]
 if(ch!=='.')box(j-6,i-6,1,1,(lit?{a:'#640d36',b:'#ff2752',c:'#fff5ed',r:'#bb093a'}:{a:'#a46692',b:ink,c:light,r:hair})[ch])
 }
 c.restore()
}
function jewel(x,y,r,color){
 for(let j=-r;j<=r;j++){
 let w=round(r*.48*(1-Math.abs(j)/r)**2)
 box(x-w,y+j,w*2+1,1,color)
 }}
function framePanel(x,y,w,h,fill='#120924e8',border='#9776bc',hl='#ff9db455'){
 box(x,y,w,h,fill);box(x,y,w,2,border);box(x,y+h-2,w,2,border)
 box(x,y,2,h,border);box(x+w-2,y,2,h,border)
 box(x+3,y+3,w-6,1,hl);box(x+3,y+h-4,w-6,1,hl)
}

// Fondos pintados con la misma técnica de gradiente + siluetas que el original.
function skyGradient(stops,y0=0,y1=Y){
 let g=c.createLinearGradient(0,y0,0,y1)
 stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
 box(0,y0,W,y1-y0,g)
}
function starsField(n=90,maxY=210,alpha=1){
 c.save();c.globalAlpha=alpha
 for(let i=0;i<n;i++){
 let x=rnd()*W,y=rnd()*maxY
 box(x,y,1,1,['#fcbcd1','#9878ad','#644c87','#ffe3fe'][i%4])
 if(i%11===0)star(x,y,1,'#ffe3fe')
 }
 c.restore()
}
function moon(x,y,r,col='#fff3d8',halo='#ff7a9780'){
 glow(x,y,r*4.4,halo)
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(i*i+j*j<=r*r&&(i-10)**2+(j+8)**2>432)box(x+i,y+j,1,1,i+j>14?'#ffacac':col)
}
function rainLayer(n,alpha=.35,col=P.rain){
 c.save();c.globalAlpha=alpha
 for(let i=0;i<n;i++){
 let x=((i*137.5+t*190)%W+W)%W,y=((i*211.3+t*470)%H+H)%H
 box(x,y,1,5+(i%4)*2,col)
 }
 c.restore()
}
function seaLayer(y0,storm,phase=0){
 let amp=storm?6:2,deep=storm?'#0d1c34':'#142c47',mid=storm?'#1c3b59':'#25506b',hi=storm?'#4b7896':'#689db0'
 box(0,y0,W,H-y0,deep)
 // línea de horizonte
 for(let x=0;x<W;x+=3)if(((x/3)|0)%5<2)box(x,y0,3,1,storm?'#4b789666':'#ffd9b655')
 for(let k=0;k<4;k++){
  let y=y0+k*(H-y0)/4,col=[deep,mid,mid,hi][k]
  for(let x=0;x<W;x+=2){
   let ph=x*(storm?.045:.025)+t*(storm?3.6:1.3)+k*1.7+phase
   let crest=sin(ph)
   let yy=y+crest*amp+sin(x*.11-t*2+k)*amp*.35
   box(x,yy,2,H-yy,col)
   if(storm&&k<3&&crest>.9)box(x,yy-1,2,1,'#c7e2f2')
   else if(!storm&&k>0&&crest>.965)box(x,yy,2,1,'#ffd9b6aa')
  }
 }
 for(let i=0;i<(storm?38:14);i++){
  let x=((i*197.2-t*(storm?90:28))%W+W)%W,y=y0+12+(i*53)%(H-y0-16)
  box(x,y,storm?5+i%9:2+i%5,1,storm?'#a8cde0aa':'#ffd9b688')
 }
}
function lightning(){
 for(let x=0;x<W;x+=3)box(x,0,1,H*.68,'#dfe9ff18')
 poly('#f4f0ffaa',W*.63,0,W*.66,0,W*.61,H*.24,W*.65,H*.24,W*.57,H*.62,W*.63,H*.3,W*.59,H*.3)
}
function bgStorm(phase=0,flash=0){
 seed=3434;stars=[]
 skyGradient(['#05050d','#0d0b1f','#1a1633','#282645','#3a4460'],0,Y*.58)
 starsField(30,Y*.42,.28)
 // nubes lejanas
 for(let i=0;i<6;i++){
  let x=((i*193-t*8)%(W+220)+W+220)%(W+220)-110,y=58+(i*29)%72
  oval(x,y,74+i%3*26,14+i%2*5,'#141129dd');oval(x+22,y-7,48,12,'#1d1936cc')
 }
 // nubes bajas con borde iluminado
 for(let i=0;i<7;i++){
  let x=((i*211-t*16)%(W+260)+W+260)%(W+260)-130,y=92+(i*37)%68
  oval(x,y,66+i%3*30,13+i%2*6,'#100d22ee');oval(x+16,y-6,44,11,'#1b1736ee')
  for(let k=-50;k<54;k+=3){
   let yy=y-15-Math.round(4*sin((k+i*20)*.07))
   box(x+k,yy,3,1,flash>0&&i<3?'#b9c7ffaa':'#3b3466aa')
  }
 }
 // lluvia lejana tras la tormenta
 c.save();c.globalAlpha=.10
 for(let i=0;i<44;i++){let x=(i*97+t*32)%W;box(x,Y*.28,1,Y*.26,'#9ec2d8')}
 c.restore()
 if(flash>0){c.save();c.globalAlpha=flash*.8;glow(W*.6,H*.2,220,'#cfd8ff66');c.restore()}
 seaLayer(Y*.52,true,phase)
 if(flash>0){c.save();c.globalAlpha=flash;lightning();c.restore()}
 // rocío y espuma sobre las olas
 c.save();c.globalAlpha=.55
 for(let i=0;i<18;i++){
  let x=((i*173+t*(60+i%5*20))%W+W)%W,y=Y*.56+(i*37)%(H-Y*.56-16)
  box(x,y,2+i%3,1,'#c7e2f288')
 }
 c.restore()
 rainLayer(round(W*.5),.3)
}
function bgCalmSea(dawn=0){
 seed=3434;stars=[]
 let stops=dawn?['#160c2a','#3d1f54','#8a3b72','#e07b8a','#ffc79d']:['#0b0922','#241340','#522759','#ab4c78','#e88f8e']
 skyGradient(stops,0,Y*.62)
 starsField(80,Y*.46,1-dawn*.65)
 // nubes suaves cerca del horizonte
 c.save();c.globalAlpha=dawn?.5:.4
 for(let i=0;i<6;i++){
  let x=((i*173+t*(3+i%2))%(W+200)+W+200)%(W+200)-100,y=Y*.36+(i*23)%(Y*.20)
  oval(x,y,58+i%3*26,7+i%2*3,dawn?(i%2?'#ffb8a0':'#c46a94'):(i%2?'#8a4a86':'#5a3278'))
 }
 c.restore()
 let hz=Y*.62
 // islas lejanas
 poly(dawn?'#5a2a58':'#2a1540',0,hz,W*.06,hz-9,W*.14,hz-15,W*.22,hz-7,W*.3,hz,W*.52,hz)
 poly(dawn?'#4a2250':'#221038',W*.66,hz,W*.77,hz-7,W*.87,hz-3,W*.93,hz-10,W,hz-8,W,hz)
 moon(W*.78,Y*.44,20,dawn?'#fff0cc':'#fff3d8',dawn?'#ffcf9d55':'#ff7a9780')
 seaLayer(hz,false)
 // reflejo de la luna en el agua
 for(let i=0;i<22;i++){
  let yy=hz+4+i*3.4,w=6+((i*7+Math.floor(t*5+i))%5)*3+sin(t*2.4+i*.9)*3
  let dx=sin(t*1.8+i*.7)*3
  box(W*.78-w/2+dx,yy,w,1,dawn?'#ffe0b099':'#ffd69e88')
 }
 // velero lejano
 let sx=((t*5)%(W+60))-30,sy=hz-1
 box(sx,sy-1,10,2,dawn?'#3a1c3c':'#150b25');box(sx+4,sy-9,1,8,dawn?'#3a1c3c':'#150b25');poly(dawn?'#7a3558':'#2b1338',sx+5,sy-9,sx+5,sy-3,sx+10,sy-3)
 // destellos del agua
 for(let i=0;i<16;i++){
  let x=((i*167.3+sin(t+i)*3)%W+W)%W,y=hz+16+(i*47)%(H-hz-22)
  glow(x,y,5,'#ffd69e66');box(x,y,2,1,'#fff2e2')
 }
}
function bgRoom(cold=true,warmth=0){
 seed=3434;stars=[]
 skyGradient(cold?['#0a0e1e','#111b33','#1b2b47']:['#1a1024','#2b1a38','#452644'],0,Y*.70)
 // papel tapiz con listas tenues y zócalo
 for(let x=0;x<W;x+=18)box(x,0,2,Y*.70,cold?'#ffffff05':'#ffffff08')
 box(0,Y*.47,W,2,cold?'#ffffff0d':'#ffffff12')
 let fy=Y*.68
 box(0,fy,W,H-fy,cold?'#101629':'#1a1026')
 for(let x=0;x<W;x++)box(x,fy+sin(x*.2)*2,1,3,'#080b16')
 box(0,fy,W,3,cold?'#26334d':'#3c2745')
 for(let y=fy+16;y<H;y+=18)box(0,y,W,1,cold?'#0b1020':'#140c1e')
 for(let i=0;i<11;i++){let x=(i*89+31)%W;box(x,fy+14+((i*37)%(H-fy-14)),1,14,cold?'#0b1020':'#140c1e')}
 // Ventana con luz de luna o amanecer (bajo el panel de diálogo)
 let wx=W*.62,wy=Y*.30,ww=W*.2,wh=Y*.34
 poly(cold?'#9ec2d810':'#ffc98a14',wx,wy+wh*.4,wx+ww,wy+wh*.4,wx+ww+W*.10,H,wx-W*.04,H)
 box(wx-6,wy-6,ww+12,wh+12,'#0a0718');box(wx-3,wy-3,ww+6,wh+6,cold?'#4a5f7d':'#8e5a6d')
 let g=c.createLinearGradient(0,wy,0,wy+wh)
 if(cold){g.addColorStop(0,'#0e1b38');g.addColorStop(1,'#355478')}else{g.addColorStop(0,'#3c214f');g.addColorStop(1,warmth>.5?'#ffb38a':'#c9678a')}
 box(wx,wy,ww,wh,g)
 for(let i=0;i<12;i++)box(wx+6+rnd()*(ww-12),wy+6+rnd()*(wh*.5),1,1,'#ffffff88')
 moon(wx+ww*.66,wy+wh*.26,7,cold?'#e4f0ff':'#fff0d8',cold?'#9ec2d855':'#ffcf9d66')
 box(wx+ww/2-1,wy,2,wh,'#0a0718');box(wx,wy+wh/2,ww,2,'#0a0718')
 let cur=cold?'#2b3654':'#6a3552'
 box(wx-12,wy-10,ww+24,4,cold?'#1b2239':'#3a2138')
 box(wx-10,wy-8,16,wh+18,cur);box(wx+ww-6,wy-8,16,wh+18,cur)
 for(let j=0;j<wh+12;j+=10){box(wx-8,wy-4+j,2,6,cold?'#39486c':'#84446a');box(wx+ww+2,wy-4+j,2,6,cold?'#39486c':'#84446a')}
 box(wx-10,wy+wh+6,ww+20,4,cold?'#3d4d68':'#78405c')
 // planta en el alféizar
 let px=wx+ww-14,py=wy+wh+6
 box(px-4,py-8,8,8,'#5a3b46');box(px-3,py-10,6,3,'#2f4a3f')
 for(let i=0;i<4;i++)box(px-5+i*3,py-16-(i%2)*3,2,7,cold?'#315b52':'#3f7359')
 // Puerta entreabierta con luz cálida del otro cuarto
 let dx=W*.14,dy=Y*.30,dw=W*.14,dh=Y*.38
 box(dx-4,dy-4,dw+8,dh+4,'#080616');box(dx,dy,dw*.35,dh,'#2b1c2e');box(dx+dw*.35,dy,dw*.65,dh,'#ffd09a2e')
 box(dx+dw*.35-1,dy,2,dh,'#150d20');box(dx+4,dy+8,dw*.28-8,32,'#241629');box(dx+4,dy+48,dw*.28-8,42,'#241629')
 glow(dx+dw*.55,dy+dh*.45,dw*1.3,'#ffbe8555')
 // Cuadro en la pared
 let fx=W*.385,fy2=Y*.39,fw=W*.07,fh=Y*.11
 box(fx-2,fy2-2,fw+4,fh+4,'#0b0716');box(fx,fy2,fw,fh,cold?'#26405a':'#6e4a6c');box(fx+3,fy2+3,fw-6,fh-6,cold?'#182a40':'#4d304d')
 moon(fx+fw/2,fy2+fh/2,3,cold?'#cfe6f5':'#ffe0b8','transparent')
 // Alfombra
 oval(W*.49,Y*.89,W*.27,9,cold?'#1d2942':'#3a2140');oval(W*.49,Y*.89,W*.25,7,cold?'#243250':'#48294d')
 // Mesa de luz
 let tx=W*.66,ty=Y*.80
 box(tx,ty,W*.10,4,'#3b2640');box(tx+3,ty+4,3,Y-ty-4,'#1d1428');box(tx+W*.10-6,ty+4,3,Y-ty-4,'#1d1428')
 box(tx+W*.05-4,ty+9,8,2,'#241629')
 box(tx+W*.03,ty-9,10,9,'#5a3a5e');box(tx+W*.03+2,ty-7,6,5,cold?'#c7e2f2':'#ffd69e')
 glow(tx+W*.03+5,ty-5,18,cold?'#9ec2d833':'#ffd69e44')
 // Cama de metal
 let bx=W*.26,by=Y*.62,bw=W*.34
 box(bx-6,Y-4,bw+12,4,'#0b091855')
 for(let i=0;i<bw;i+=9){box(bx+i,by,2,Y-by-4,'#5b6a7d');box(bx+i,by,2,3,'#9fb0c0')}
 box(bx-6,by-5,bw+12,5,'#38465a');box(bx-6,by-5,bw+12,1,'#8ea1b3')
 box(bx-6,by+Y*.13,bw+12,4,'#38465a');box(bx-6,by+Y*.12,bw+12,4,'#263344')
 box(bx,by+Y*.05,bw,7,'#435570');for(let i=0;i<bw;i+=16)box(bx+i,by+Y*.05+1,12,4,'#6b7f99')
 box(bx+2,by+Y*.05-7,36,8,'#8ea1b3');box(bx+4,by+Y*.05-5,32,3,'#dbe6f2')
 box(bx-6,by-32,3,32,'#5b6a7d');box(bx+bw+3,by-32,3,32,'#5b6a7d');box(bx-6,by-32,bw+12,4,'#5b6a7d')
 // polvo flotando en la luz de la ventana
 for(let i=0;i<8;i++){let px2=wx+ww*(.1+.012*i)+sin(t*.5+i)*10,py2=wy+wh*.5+((t*6+i*17)%70);box(px2,py2,1,1,cold?'#c7e2f266':'#ffd69e66')}
}
function hugSilhouette(x,y,a=1){
 c.save();c.globalAlpha=a
 glow(x,y,46,'#ffd09a66')
 // Madre abrazando a la hermana, de espaldas en la puerta iluminada
 poly('#5a2c47',x-17,y+2,x+1,y+2,x-3,y-40,x-13,y-40)
 oval(x-8,y-58,8,9,'#5a2c47');oval(x-8,y-57,6,7,'#6e3a56')
 poly('#7a4560',x+4,y+2,x+19,y+2,x+15,y-26,x+7,y-26)
 oval(x+11,y-40,6,7,'#7a4560');oval(x+11,y-39,5,5,'#8a5570')
 limb(x-8,y-42,x+4,y-36,x+17,y-29,'#5a2c47',5)
 limb(x+11,y-30,x+2,y-34,x-8,y-37,'#7a4560',4)
 box(x+16,y-24,2,20,'#ffd09a55')
 c.restore()
}
function bgPark(warm=true,desat=0,off=0){
 seed=3434;stars=[]
 let stops=warm?['#1a1030','#49235f','#a34b7b','#f5a08e']:['#101424','#232b3e','#465067','#778297']
 skyGradient(stops,0,Y*.7)
 starsField(60,Y*.42,1-desat*.5)
 moon(W*.8,68,16,warm?'#ffe3c7':'#dbe6f0',warm?'#ff8fa855':'#9ec2d855')
 // nubes suaves
 c.save();c.globalAlpha=warm?.55:.4
 for(let i=0;i<5;i++){
  let x=((i*191+t*(2+i%2))%(W+220)+W+220)%(W+220)-110,y=104+(i*29)%56
  oval(x,y,52+i%3*22,7+i%2*3,warm?(i%2?'#ffb0a0':'#b0608a'):(i%2?'#7f8aa4':'#5d6780'))
 }
 c.restore()
 for(let k=0;k<3;k++){
  let col=warm?['#5e2a63','#3d1e4d','#231338'][k]:['#3a4459','#262e40','#171d2c'][k],v=0
  for(let x=0;x<W;x++){
   v=.9*v+rnd()*3-1.5
   let y=Y*.58+k*16-28*Math.abs(1-2*x/W)+7*sin(x/45+k)+v
   box(x,y,1,Y-y,col)
  }
 }
 let g=c.createLinearGradient(0,Y*.62,0,H)
 g.addColorStop(0,warm?'#352544':'#252b3a');g.addColorStop(1,warm?'#160d26':'#121722')
 box(0,Y*.62,W,H-Y*.62,g)
 for(let i=0;i<W;i++)box(i,Y*.62+sin(i*.08)*2,1,3,'#0b0918')
 // pasto y flores
 for(let i=0;i<42;i++){
  let x=rnd()*W,y=Y*.66+rnd()*(Y-Y*.66-4)
  box(x,y,2+(i%3),2,warm?'#462c5e':'#2c3446')
 }
 if(warm)for(let i=0;i<24;i++){let x=rnd()*W,y=Y*.72+rnd()*(Y-Y*.72-8);box(x,y,2,2,i%3?'#ffb3c8':'#ffd69e');box(x,y+2,1,2,'#3a2450')}
 // arbustos lejanos con parallax
 let bushOff=-((off*.5)%96)
 for(let x=bushOff;x<W+50;x+=96){
  oval(x,Y*.68,22,9,warm?'#2a183e':'#1c2434');oval(x+16,Y*.685,16,7,warm?'#241337':'#182030')
 }
 // pinos lejanos
 let pineOff=-((off*.55)%156)
 for(let x=pineOff;x<W+60;x+=156)for(let j=0;j<3;j++)pine(x+j*23,Y*.66,28+j*9+(j%2)*6,warm?'#1b1230':'#161c2c')
 // farolas del sendero
 let lampOff=-((off*.35)%230)
 for(let x=lampOff;x<W+40;x+=230){
  box(x-1,Y-108,3,110,'#171226');box(x-4,Y-4,9,3,'#120d1f')
  glow(x,Y-112,38,warm?'#ffbd8466':'#a8c4da44')
  box(x-6,Y-121,13,11,'#1d1730');box(x-4,Y-119,9,7,'#ffdfad');box(x-6,Y-123,13,3,'#2a2140')
  if(warm){c.save();c.globalAlpha=.12;oval(x,Y-10,38,8,'#ffcf9d');c.restore()}
 }
 // banco que pasa una sola vez por tramo
 let bx=W+90-(off%(W+340)),by=Y-44
 if(bx>-140){
  box(bx+4,Y-5,78,3,'#0b091855')
  box(bx,by-17,86,4,'#3b2440');box(bx,by-11,86,3,'#33203a');box(bx-2,by,90,5,'#4a2d4a');box(bx-2,by,90,1,'#6b4468')
  box(bx+4,by-17,4,17,'#1d142a');box(bx+78,by-17,4,17,'#1d142a')
  box(bx+6,by+5,4,Y-by-9,'#1d142a');box(bx+76,by+5,4,Y-by-9,'#1d142a')
 }
 // luciérnagas / pétalos
 for(let i=0;i<14;i++){
  let lx=((i*173+t*(22+desat*14))%W+W)%W,ly=Y*.64+((i*97+t*18)%(H-Y*.64))
  let a=.55+.45*sin(t*2+i)
  if(a>0)glow(lx,ly,4,warm?'#ffd69e88':'#a8c4da55')
  box(lx,ly,2,1,warm?'#ff9fa8':'#8a95a8')
 }
}
function bgStation(night=true){
 seed=3434;stars=[]
 skyGradient(night?['#0a0820','#28143f','#6b2c63','#c75c80']:['#1d1535','#4c2a58','#985078','#e59a86'],0,Y*.62)
 starsField(70,Y*.44,night?1:.3)
 moon(W*.76,Y*.34,15,'#fff0d8','#ff8fa855')
 c.save();c.globalAlpha=.4
 for(let i=0;i<4;i++){let x=((i*197+t*2)%(W+180)+W+180)%(W+180)-90,y=Y*.28+(i*27)%36;oval(x,y,52+i%3*20,8+i%2*3,night?'#7a3d7a':'#c77a9a')}
 c.restore()
 for(let k=0;k<3;k++){
  let col=['#3a1c4a','#27143a','#180d2b'][k]
  for(let x=0;x<W;x++){
   let y=Y*.53+k*14-18*Math.abs(1-2*x/W)+4*sin(x/30+k)
   box(x,y,1,Y*.64-y,col)
  }
 }
 // ciudad lejana con ventanitas
 for(let i=0;i<22;i++){
  let bx2=(i*61)%W,bh=8+(i*13)%18,by2=Y*.64-bh
  box(bx2,by2,14+(i%3)*5,bh,'#140b24')
  if(i%2===0)box(bx2+3,by2+3+(i%5),2,2,i%4===0?'#ffd6a488':'#c7e2f266')
 }
 // tren lejano con vapor
 let tx=W*.78
 box(tx,Y*.55,W*.27,Y*.085,'#160e24');box(tx,Y*.55,W*.27,3,'#2c1d3e')
 for(let i=0;i<4;i++){box(tx+12+i*46,Y*.575,28,11,'#ffd6a455');box(tx+12+i*46,Y*.575,28,2,'#ffe9c8aa')}
 box(tx-4,Y*.60,8,4,'#ffd6a4');glow(tx,Y*.61,34,'#ffd6a444')
 for(let i=0;i<4;i++){let px=tx+10+i*22+sin(t*1.2+i)*4;oval(px,Y*.535-(i*5)%12,8+i*2,4+i,'#2b1c44aa')}
 // andén y vías
 box(0,Y*.64,W,H-Y*.64,'#20152e')
 box(0,Y*.64,W,4,'#9b6f8a');box(0,Y*.665,W,2,'#d2a076');box(0,Y*.68,W,3,'#4b2b4c')
 for(let y=Y*.70;y<H;y+=14)box(0,y,W,1,'#1a1128')
 for(let x=0;x<W;x+=26)box(x,Y*.72,16,2,'#3c2a3e')
 box(0,Y*.85,W,3,'#5c4a5a');box(0,Y*.9,W,3,'#6a5668')
 for(let x=0;x<W;x+=14)box(x,Y*.85,10,6,'#2c1e32')
 for(let i=0;i<3;i++){let px=W*(.10+i*.22),py=Y*(.74+i%2*.04);oval(px,py,20-i*3,4,'#7ea6c826');box(px-7,py-1,12,1,'#c7e2f244')}
 // techo, reloj y farol colgante
 let rx=W*.05,rw=W*.30,ry=Y*.31
 box(rx,ry,rw,8,'#180e26');box(rx,ry,rw,2,'#2a1b3c')
 for(let x=rx+6;x<rx+rw-4;x+=12)box(x,ry+8,6,2,'#261737')
 box(rx+6,ry+8,4,Y*.64-ry-8,'#180e26');box(rx+rw-10,ry+8,4,Y*.64-ry-8,'#180e26')
 rod(rx+8,ry+34,rx+rw*.4,ry+9,3,'#180e26');rod(rx+rw-12,ry+34,rx+rw*.6,ry+9,3,'#180e26')
 let cx=rx+rw*.5,cy=ry+31
 box(cx-1,ry+8,2,cy-ry-8-13,'#180e26')
 oval(cx,cy,14,14,'#180e26');oval(cx,cy,11,11,'#f6e2c8');oval(cx,cy,9,9,'#fff3e0')
 box(cx,cy,1,7,'#2a1630');box(cx,cy,5,1,'#2a1630')
 let lx=rx+rw*.22
 box(lx,ry+8,2,12,'#180e26');box(lx-4,ry+20,10,7,'#2a1738');box(lx-2,ry+22,6,4,'#ffd6a4');glow(lx,ry+24,26,'#ffd6a455')
 // banco
 let bx=W*.10,by=Y*.70
 box(bx,by,72,4,'#4d2d47');box(bx,by-13,72,4,'#4d2d47');box(bx,by-7,72,2,'#3a2138')
 box(bx+4,by-13,4,13,'#231428');box(bx+64,by-13,4,13,'#231428')
 box(bx+6,by+4,4,16,'#231428');box(bx+62,by+4,4,16,'#231428')
}
function bgShore(dawn=true,off=0){
 bgCalmSea(dawn?1:0)
 seed=3434
 let sy=Y*.78
 let g=c.createLinearGradient(0,sy,0,H)
 g.addColorStop(0,dawn?'#6b4560':'#33203e');g.addColorStop(.35,dawn?'#54344e':'#2b1a35');g.addColorStop(1,dawn?'#3d2439':'#1d1126')
 for(let x=0;x<W;x++){
  let y=sy+sin((x+off*.25)*.03)*6+sin((x+off*.4)*.09)*2
  box(x,y,1,H-y,g)
 }
 // espuma de la orilla en dos pasadas
 for(let pass=0;pass<2;pass++){
  for(let x=0;x<W;x++){
   let y=sy+sin((x+off*.25)*.03+pass*.5)*6+sin((x+off*.4)*.09)*2+pass*3+sin(t*1.4+pass+x*.05)*1.5
   if((x+pass*3)%7<4)box(x,y,2,1,pass?'#fff2e2aa':'#ffd9c0cc')
   if(pass===0&&x%11===0)box(x,y+2,3,1,'#fff2e266')
  }
 }
 for(let i=0;i<22;i++){
  let x=((i*173.3+off*.85)%W+W)%W,y=sy+6+((i*47)%30)
  box(x,y,1+(i%4),1,'#ffe9d488')
 }
 // piedritas y conchitas
 for(let i=0;i<18;i++){
  let x=((i*197.1+off*.8)%W+W)%W,y=sy+16+((i*53)%(H-sy-24))
  if(i%3===0){oval(x,y,3,2,dawn?'#e8b79a':'#9c7896');box(x,y-1,2,1,'#fff2e2aa')}
  else box(x,y,2+(i%3),1,dawn?'#7a4e60':'#3a2742')
 }
 // estrella de mar ocasional
 let stx=((W*.62-off*.8)%(W+40)+W+40)%(W+40)-20,sty=sy+34
 if(stx>-20&&stx<W+20){star(stx,sty,3,dawn?'#ff9f8f':'#c97898');box(stx-1,sty-1,3,3,dawn?'#ffc2aa':'#d998b0')}
 // hierba de duna en primer plano
 for(let i=0;i<9;i++){
  let x=((i*211-off*.55)%(W+80)+W+80)%(W+80)-40
  for(let j=0;j<3;j++)box(x+j*4,Y-12+(j%2)*2,1,12-j*2,i%2?(dawn?'#4a2a44':'#2a1836'):(dawn?'#3d2238':'#22132c'))
 }
 // faro lejano sobre su islote
 let fx=W*.88,fy=Y*.56
 oval(fx+5,fy+56,16,6,dawn?'#3b2244':'#20132e')
 for(let y=fy;y<fy+56;y+=10)box(fx,y,10,10,(y/10|0)%2?'#4a2448':'#2a1738')
 box(fx-2,fy-10,14,10,'#4a2448');box(fx+1,fy-7,8,5,'#ffe3aa');box(fx-3,fy-12,16,3,'#2a1738')
 glow(fx+5,fy-5,58,'#ffd69e55')
 for(let i=0;i<6;i++)box(fx+4+((i*7)%8),fy+10+i*8,3,2,dawn?'#ffd69e55':'#c7e2f244')
}
// Barco, remos, olas y partículas.
function boat(x,y,tilt=0,row=0,lantern=true){
 c.save();c.translate(round(x),round(y));c.rotate(tilt)
 // Estela detrás del casco
 for(let i=0;i<8;i++){
 let wx=-42-i*11,wy=10+sin(t*4+i)*2
 box(wx,wy,round(7-i*.6),1,i<4?'#c7e2f2aa':'#c7e2f255')
 }
 poly(ink,-43,-2,43,-2,32,14,-32,14)
 poly('#3b2440',-41,0,41,0,30,12,-30,12)
 box(-39,-2,78,2,'#a46882');box(-27,4,54,1,'#5e3752')
 for(let i=-28;i<28;i+=14)box(i,2,1,8,'#291936')
 box(-36,9,72,1,'#24152f')
 // Remo con ciclo de remado sincronizado con los brazos
 let a=sin(row)*.52
 c.save();c.translate(12,-15+sin(row)*4);c.rotate(.28+a)
 rod(0,0,38,16,3,'#2b1a30');rod(0,0,38,16,1,'#c08a68')
 poly('#e0ab80',34,13,46,14,47,23,36,21)
 c.restore()
 if(lantern){
 let lx=-30
 box(lx,-19,2,18,'#2b1a30');box(lx-3,-27,8,9,'#2b1a30');box(lx-1,-25,4,5,'#ffd69e')
 glow(lx+1,-22,28,'#ffbe7b80')
 }
 let dip=sin(row)>.72
 if(dip)for(let i=0;i<4;i++)box(30+i*3,20-Math.abs(sin(t*9+i))*6,2,2,'#c7e2f2aa')
 c.restore()
}
function wisp(x,y,phase=0){
 let bob=sin(t*3.2+phase)*6,dx=sin(t*1.7+phase)*5
 c.save();c.translate(round(x+dx),round(y+bob))
 glow(0,0,26,'#7a3c8c66')
 // Alas de polilla con aleteo
 let flap=sin(t*9+phase)*5
 for(let s of [-1,1]){
  c.save();c.scale(s,1)
  poly('#3b1d52',4,-3,18,-13-flap,21,-3-flap*.4,14,6,4,4)
  poly('#5d2c6d',6,-3,16,-10-flap,18,-3-flap*.3,12,3)
  box(16,-7-flap*.7,2,2,'#ff9db4')
  c.restore()
 }
 // Cola de humo
 for(let i=0;i<5;i++){
 let yy=7+i*4,xx=sin(t*4+i+phase)*5
 box(xx-3+i*.4,yy,6-i,2,'#2a1740aa')
 }
 oval(0,0,10,10,'#0d081a');oval(0,-2,8,8,'#3a1f4d')
 poly('#241238',-10,-3,-7,-15,-2,-8,3,-17,7,-8,10,-4)
 box(-4,-3,2,2,'#ff6b8a');box(3,-3,2,2,'#ff6b8a')
 box(-3,-6,1,1,'#ffd69e');box(4,-6,1,1,'#ffd69e')
 c.restore()
 return {x:x+dx,y:y+bob}
}
function emberField(n,alpha=1){
 c.save();c.globalAlpha=alpha
 for(let i=0;i<n;i++){
 let x=((i*149.7+sin(t*1.4+i)*24)%W+W)%W
 let y=((i*93.1-t*(26+i%7*9))%(H+40)+(H+40))%(H+40)-20
 let s=i%5===0?2:1
 box(x,y,s,s,i%3===0?'#ffd69e':i%3===1?'#ff6b3d':'#ff3b6b')
 }
 c.restore()
}
function featherField(n,alpha=1){
 c.save();c.globalAlpha=alpha
 for(let i=0;i<n;i++){
 let x=((i*181.3+sin(t*.9+i)*40)%W+W)%W
 let y=((i*113.7+t*(12+i%5*4))%(H+40)+(H+40))%(H+40)-20
 let s=1+i%3
 box(x,y,s*2,1,i%2?'#ffb3c8':'#fff2e2');box(x+s,y-1,s,1,'#ff5477')
 }
 c.restore()
}
function phoenix(x,y,s,phase=0,rising=1){
 c.save();c.translate(round(x),round(y+sin(t*2.2)*4));c.scale(s,s)
 let flap=sin(t*8+phase),spread=rising*(.55+.45*flap)
 glow(0,-24,86*rising,'#ff547766')
 // Cola de plumas y cenizas
 for(let i=0;i<9;i++){
 let a=PI*.62+i*.11+sin(t*2+i)*.08,len=34+(i%3)*14
 poly(i%2?'#ff6b3d':'#ffcf6b',0,-12,cos(a)*len,-12+sin(a)*len,cos(a+.12)*(len-9),-12+sin(a+.12)*(len-9))
 }
 // Alas
 for(let side of [-1,1]){
 c.save();c.scale(side,1)
 poly('#a9337c',3,-25,24,-52+spread*14,52,-64+spread*30,44,-36+spread*18,60,-28+spread*14,34,-18,8,-15)
 poly('#ff5477',6,-24,25,-48+spread*14,48,-58+spread*28,35,-38+spread*17,48,-30+spread*13,28,-20)
 poly('#ffcf6b',10,-24,26,-44+spread*12,42,-50+spread*24,30,-34+spread*15)
 for(let j=0;j<4;j++){
 let fx=26+j*7,fy=-42+spread*20+j*5
 box(fx,fy,8,1,'#ffd69e')
 }
 c.restore()
 }
 // Cuerpo y cabeza
 oval(0,-18,13,19,'#ff5477');oval(0,-19,9,14,'#ffcf6b');oval(0,-20,5,9,'#fff2e2')
 poly('#ff6b3d',-9,-34,-3,-47,0,-39,3,-47,9,-34)
 oval(0,-34,7,7,'#ffcf6b');poly('#ffd69e',4,-36,13,-33,4,-31)
 box(2,-36,2,2,'#fff2e2')
 c.restore()
 emberField(28,.75)
 featherField(14,.6)
}

// Muñequitos: mismos rasgos del original, con poses y estados nuevos.
function arlenHead(mood='calm',sleep=0){
 let d=sleep
 c.save();c.translate(0,round(3*smooth(d)))
 oval(0,-68,21,20,ink);oval(0,-68,19,18,hair)
 oval(0,-65,16,15,shade);oval(0,-64,15,14,skin)
 for(let a of [-1,1]){
 c.save();c.scale(a,1)
 oval(16,-61,3,4,ink);oval(16,-61,2,3,shade)
 box(10,-59,4,2,'#e88b96');box(4,-69,4,1,'#5a2440');box(8,-68,4,1,'#5a2440')
 let eye=blinking(1.3)?0:round((1-smooth(d))*6)
 if(eye===0)box(5+a*2,-60,6,1,ink)
 if(eye>1){
 box(5+a*2,-60-eye,5,1+eye,ink);box(11,-60-eye,1,1,ink)
 if(eye>3){box(6+a*2,-62,3,2,'#61314a');box(6+a*2,-60-eye,2,2,'#fff5ee')}
 if(mood==='cry')box(6+a*2,-54,2,round(5+sin(t*3+a)*2),'#b5c9ff')
 }
 c.restore()}
 box(-2,-55,4,1,'#762e48')
 if(mood==='sad'||mood==='cry'||mood==='numb')box(-2,-51,4,1,'#a24d63')
 if(mood==='smile')box(-3,-53,6,1,'#8c3a52')
 // Cabello largo con mechones y brillo rosa
 poly(ink,-21,-59,-26,-63,-22,-65,-26,-72,-22,-71,-23,-80,-19,-79,-18,-86,-13,-85,-7,-91,-2,-90,-4,-95,4,-91,12,-93,11,-89,20,-85,19,-81,25,-77,23,-73,27,-68,22,-68,23,-60,18,-63,16,-56,13,-70,9,-67,10,-73,3,-65,2,-72,-6,-66,-5,-71,-13,-65,-14,-69,-17,-57)
 poly(hair,-21,-64,-23,-69,-20,-68,-21,-77,-17,-76,-16,-83,-12,-82,-6,-88,1,-87,0,-91,5,-89,10,-90,8,-87,18,-84,16,-80,23,-76,20,-73,23,-70,19,-71,20,-65,16,-69,15,-75,11,-71,12,-77,5,-70,5,-76,-3,-70,0,-77,-11,-69,-9,-74,-15,-71,-17,-64,-18,-69)
 poly(light,-19,-76,-14,-82,-10,-82,-6,-86,1,-85,6,-87,14,-84,11,-83,19,-79,10,-80,12,-82,5,-81,6,-84,-4,-80,-2,-83,-12,-78,-10,-81)
 box(14,-84,4,2,rim);box(18,-80,4,2,rim);box(21,-77,2,3,'#ff9da1');box(-18,-81,2,3,'#75426c')
 c.restore()
}
function alexHead(mood='calm',sleep=0){
 c.save();c.translate(0,round(3*smooth(sleep)))
 oval(0,-68,22,21,ink);oval(0,-68,20,19,hair)
 oval(0,-65,17,16,shade);oval(0,-64,16,15,skin)
 for(let a of [-1,1]){
 c.save();c.scale(a,1)
 oval(17,-61,3,4,ink);oval(17,-61,2,3,shade)
 box(10,-59,5,2,'#f49d9e');box(4,-69,4,1,'#642a40');box(8,-68,4,1,'#642a40')
 let eye=blinking(.4)?0:round((1-smooth(sleep))*(mood==='numb'?4:7))
 if(eye===0)box(5+a*2,-60,6,1,ink)
 if(eye>2){box(5+a*2,-60-eye,6,1+eye,ink);box(11,-60-eye,1,1,ink)
 box(6+a*2,-62,4,2,'#61314a');box(6+a*2,-60-eye,2,2,'#fff5ee');box(9+a*2,-63,1,1,'#ff99a7')
 if(mood==='numb')box(4+a*2,-60,8,1,'#5a2a44')
 if(mood==='cry')box(9+a*3,-57,2,round(4+sin(t*2.6+a)*2),'#b5c9ff')}
 c.restore()}
 box(-2,-55,4,1,'#762e48')
 if(mood==='sad'||mood==='cry'){box(-3,-51,6,1,'#a24d63');box(-4,-50,2,1,'#a24d63');box(3,-50,2,1,'#a24d63')}
 else if(mood==='numb')box(-2,-53,4,1,'#7d3a52')
 else if(mood==='smile'){box(-3,-53,6,1,'#8c3a52');box(-4,-54,2,1,'#8c3a52');box(3,-54,2,1,'#8c3a52')}
 // Cabello corto despeinado
 poly(ink,-19,-62,-23,-70,-17,-72,-15,-81,-6,-78,-2,-87,7,-81,14,-84,21,-77,17,-69,20,-64,14,-72,5,-72,-3,-69,-12,-68)
 poly(hair,-18,-66,-20,-72,-15,-74,-12,-80,-4,-77,0,-84,7,-79,13,-81,19,-75,14,-73,6,-74,-3,-72,-12,-71)
 box(7,-77,4,2,light);box(-9,-74,4,1,light)
 c.restore()
}
function character(who,x,y,z,running=false,opt={}){
 const pose=opt.pose||'stand',mood=opt.mood||'calm',t0=opt.phase||0
 const isA=who==='alex',seated=pose==='row'||pose==='sit'
 const wave=running?t*15:0,up=opt.air>0&&running&&!seated
 const bob=seated?sin(t*2.2+t0)*1.2:running&&!up?-Math.abs(sin(wave))*4:sin(t*3+t0)*1.4
 const slump=mood==='numb'||mood==='sad'?4:0
 c.save();c.translate(round(x),Y);if(!seated)oval(0,1,round(z*24),3,'#090414')
 c.translate(0,-round(y))
 let sq=opt.land||0
 c.scale(z*(1+sq*.06),z*(1-sq*.09))
 if(opt.spin){c.translate(0,-30);c.rotate(-PI*2*(1-opt.spin));c.translate(0,30)}
 if(opt.alpha!=null)c.globalAlpha=opt.alpha
 if(running&&pose==='stand')c.translate(0,round(bob))
 // Piernas (quietas y recogidas cuando va sentado en el barco)
 if(!seated)for(let side of [-1,1]){
 let stride=up?side*.84:running?sin(wave)*side:0
 let lx=side*6+stride*16,bend=up?(side>0?11:5):Math.max(0,-side*cos(wave))*10
 let knee=side*6+stride*7+(running?7:0),b=-17+bob-bend*.5
 limb(side*5,-29+bob+slump,knee,b,lx,-5-bend,isA?light:'#3a2444',11)
 box(lx-5,-7-bend,15,7,ink);box(lx-3,-6-bend,10,3,'#5d3d60');box(lx-4,-2-bend,14,1,rim)
 }
 c.translate(running&&!seated?3:0,round(bob+slump))
 if(running&&!seated)c.rotate(.09)
 if(seated)c.rotate(opt.row!=null?sin(opt.row)*.06+.04:.03)
 if(isA){
 // Bufanda roja con física de arrastre
 for(let i=8;i<58;i++){
 let yy=-52+sin(i*.16-t*6)*3+(i-8)*(running?-.05:.2+.09*sin(t*3))
 box(-i,yy,2,10,ink);box(-i,yy+1,2,8,'#ac0838');box(-i,yy+1,2,4,'#ff3353')
 if(i>51)box(-i,yy+4,2,2,ink)
 }
 poly(ink,-13,-51,13,-51,16,-23,-16,-23)
 poly(hair,-11,-49,11,-49,13,-26,-13,-26)
 box(3,-42,2,16,light);box(-11,-45,2,18,light)
 for(let j=-38;j<-25;j+=5)box(6,j,2,2,'#986078')
 }else{
 // Abrigo largo de Arlen, con vuelo al correr y botones
 let sway=running?sin(wave)*4:sin(t*2)*1
 poly(ink,-14-slump*.4,-51,14-slump*.4,-51,18+sway,-13,-15+sway,-13)
 poly('#3d294e',-12,-49,12,-49,15+sway,-15,-13+sway,-15)
 box(-5,-45,3,3,'#ff9db4');box(-5,-36,3,3,'#ff9db4');box(-5,-27,3,3,'#ff9db4')
 box(6,-49,2,30,'#52365f')
 for(let i=8;i<40;i++){
 let yy=-47+sin(i*.14-t*4)*3+(i-8)*(running?-.07:.24)
 box(-i,yy,2,7,ink);box(-i,yy+1,2,5,'#8a3a63');box(-i,yy+1,2,2,'#ff8ea8')
 }
 }
 // Brazos según pose
 let swing=up?-14:running?sin(wave)*14:0
 for(let a of [1,-1]){
 let hand,hy
 if(pose==='row'){
 let cycle=opt.row!=null?opt.row:t*3.2
 hand=a<0?a*16:a*18;hy=-34+sin(cycle+(a<0?PI:0))*8
 limb(a*11,-44,a*15,-37,hand,hy,isA?'#2e203e':'#4a3056',10)
 }else if(pose==='reach'){
 hand=a*18;hy=-58+sin(t*2)*3
 limb(a*11,-44,a*16,-50,hand,hy,isA?'#2e203e':'#4a3056',10)
 }else if(pose==='write'){
 hand=a*14;hy=-44+sin(t*4)*2
 limb(a*11,-44,a*15,-38,hand,hy,isA?'#2e203e':'#4a3056',10)
 }else{
 let sw=up?-a*14:a*swing
 hand=a*15+sw,hy=-29-Math.abs(sw)*.65+slump
 limb(a*11,-44+slump,a*16+sw*.72,-37,hand,hy,isA?'#2e203e':'#4a3056',10)
 }
 box(hand-3,hy-3,7,6,shade);box(hand-2,hy-3,6,4,skin)
 }
 c.translate(3,0)
 if(isA){
 alexHead(mood);oval(-2,-49,16,5,ink);oval(-2,-49,15,4,'#ae0634')
 box(-16,-52,26,3,'#ff2c49');box(-11,-49,14,2,'#df1642');box(9,-52,4,3,'#ff6467')
 }else{
 arlenHead(mood);oval(-2,-49,15,5,ink);oval(-2,-49,14,4,'#8a3a63')
 box(-15,-52,24,3,'#ff8ea8');box(-10,-49,12,2,'#d94f7a')
 }
 c.restore()
}
function portrait(who,mood,x,y,s=2.4){
 c.save();c.translate(x,y+68*s);c.scale(s,s)
 if(who==='alex')alexHead(mood);else arlenHead(mood)
 c.restore()
}
function faceBadge(who,mood,x,y,size){
 let sp=SPK[who==='alex'?'alex':'arlen'],h=size/2,rim=sp.rim
 c.save()
 glow(x,y,size*1.2,sp.glow)
 box(x-h-2,y-h-2,size+4,size+4,'#12081f')
 box(x-h,y-h,size,size,rim)
 box(x-h+2,y-h+2,size-4,size-4,sp.bg)
 box(x-h,y-h,2,2,'#12081f');box(x+h-2,y-h,2,2,'#12081f');box(x-h,y+h-2,2,2,'#12081f');box(x+h-2,y+h-2,2,2,'#12081f')
 c.beginPath();c.rect(x-h+2,y-h+2,size-4,size-4);c.clip()
 let s=(size-4)/48
 portrait(who,mood||'calm',x,y+3.5*s,s)
 c.restore()
}
function letterObject(x,y,glowIt=true){
 glow(x,y,18,'#ffd69e77')
 box(x-9,y-6,18,12,ink);box(x-8,y-5,16,10,'#f6e2c2')
 box(x-6,y-3,10,1,'#b88d70');box(x-6,y,8,1,'#b88d70');box(x-6,y+3,9,1,'#b88d70')
 heart(x+4,y+2,.45,true)
}
function lantern(x,y,active=true){
 glow(x,y-8,active?34:12,active?'#ffd69e88':'#6a5a7a44')
 box(x-1,y-6,2,18,'#2b1a30');box(x-5,y-16,10,11,ink);box(x-3,y-14,6,7,active?'#ffd69e':'#3d2f4a')
 box(x-6,y-17,12,2,'#2b1a30')
}
function windowObject(x,y,open=0){
 box(x-2,y-2,34,40,'#0a0718');box(x,y,30,36,'#4a5f7d')
 let g=c.createLinearGradient(0,y,0,y+36);g.addColorStop(0,'#1a2b4d');g.addColorStop(1,'#6e8fb3')
 box(x+2,y+2,26,32,g)
 // Batiente que se abre
 let w=round(13*(1-open*.7))
 box(x+2,y+2,w,32,'#0a0718');box(x+2,y+2,w,2,'#9fb0c0');box(x+2+w-1,y+2,2,32,'#9fb0c0')
 if(open>0){
 glow(x+22,y+18,42*open,'#ffd69e66')
 featherField(6,open)
 }
}
