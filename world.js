const $=id=>document.getElementById(id),view=$('view'),main=view.getContext('2d',{alpha:false});
let c=main,time=0,style=1,seed=5;
const {sin,cos,PI,max,min,hypot,floor,abs,round}=Math,T=2*PI,clamp=(n,a,b)=>min(b,max(a,n)),rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function paint(fill,edge,w){if(fill){c.fillStyle=fill;c.fill()}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}}
function oval(x,y,w,h,col,edge='',l=1){c.beginPath();c.ellipse(x,y,w,h,0,0,T);paint(col,edge,l)}
function poly(col,...a){c.beginPath();c.moveTo(...a[0]);for(let p of a.slice(1))c.lineTo(...p);c.closePath();paint(col)}
function line(col,w,...a){c.beginPath();c.moveTo(...a[0]);for(let p of a.slice(1))c.lineTo(...p);paint('',col,w)}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function text(s,x,y,size=18,col='#fff9db',align='center'){c.textAlign=align;c.font=`bold ${size}px system-ui`;c.fillStyle=col;c.fillText(s,x,y)}
function ramp(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function halo(x,y,r,col){if(!style)return;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g)}
function gem(x,y,r,col){poly('#342755',[x,y-r],[x+r*.62,y],[x,y+r],[x-r*.62,y]);poly(col,[x,y-r+3],[x+r*.62-2,y],[x,y+r-3],[x-r*.62+2,y]);poly('#fff8da',[x,y-r+3],[x,y+2],[x-r*.62+2,y])}
const zones=['Lentebaai','Amberwoud','Nox • hemelstad'],colors=[
 ['#266780','#3f996e','#8cdc75','#cff285','#38c5ae','#1a7f86','#92ffda'],
 ['#84455c','#df7950','#ffb957','#ffdf88','#ec576b','#ab395e','#ffd78a'],
 ['#3f387e','#7464a5','#aa91d7','#e7c7fe','#8da2ff','#5140ac','#8efffb']];
const islands=[[480,930,450,247,0],[1140,480,330,182,0],[1070,1410,400,212,0],[1800,915,475,275,1],[2200,365,293,168,1],[2210,1460,330,186,1],[2820,820,346,204,2],[3430,480,307,180,2],[3390,1310,435,232,2]];
const region=x=>x<1390?0:x<2550?1:2;
function tree(x,y,s,p){
 c.save();c.translate(x,y);c.scale(s,s);oval(8,0,31,9,'#12284642');
 poly('#543153',[-8,2],[-2,-34],[-22,-54],[0,-43],[15,-70],[6,-34],[10,2]);line('#ba7162',3,[-4,-3],[0,-33]);
 for(let [a,b,r] of [[-18,-43,23],[16,-46,25],[0,-69,28]]){
  if(style===2){
   oval(a,b,r,r*.79,ramp(b-r,r*2,p[6],p[4],p[5]));oval(a-6,b-10,r*.62,r*.29,'#ffffff3a')
  }else{
   for(let j=0;j<3;j++){let v=r-j*5;poly([p[5],p[4],p[6]][j],[a-v,b-j*6],[a-v*.76,b-v*.56-j*6],[a+v*.45,b-v*.65-j*6],[a+v,b-j*6],[a+v*.6,b+v*.56-j*6],[a-v*.52,b+v*.52-j*6])}
  }
  for(let j=0;j<(style?10:3);j++)rect(a+r*(rnd()*1.5-.8),b+r*(rnd()-.7),4,2,p[6])
 }c.restore()
}
function landmark(i,p){
 if(i===2){
  for(let j=-3;j<=3;j++){let x=j*45,y=10+abs(j)*9,h=205-abs(j)*36+rnd()*40;rect(x-20,y-h,40,h,'#343467');rect(x-19,y-h,14,h,'#68559d');
   poly(p[2],[x-24,y-h],[x+24,y-h],[x,y-h-46]);for(let a=1;a<h/20;a++)rect(x+3,y-a*19,12,4,p[6]);line('#fb98ff',3,[x-20,y-h],[x+19,y-h])}
  oval(0,-153,115,115,null,'#ffc29a',4);gem(0,-185,44,'#ec58db')
 }else if(i===1){
  for(let x of [-92,-49,48,90]){rect(x-14,-110,28,133,'#a94943');rect(x-6,-109,6,128,'#ffb449');rect(x-20,-15,40,29,'#6c3643')}
  for(let j=0;j<3;j++){let w=146-j*31,y=-92-j*41;poly('#4a324a',[-w,y-25],[-w+20,y+4],[w-20,y+4],[w,y-25],[0,y-54]);line('#f8c575',5,[-w,y-25],[-w+20,y+4],[w-20,y+4],[w,y-25])}
  gem(0,-49,28,'#ffba47')
 }else{
  for(let j=-1;j<=1;j++){let x=j*77,h=abs(j)*26;rect(x-34,-68+h,68,70,'#e8c79b');rect(x-11,-38+h,22,40,'#553c53');oval(x,-40+h,11,11,'#553c53');poly('#285571',[x-49,-58+h],[x,-125+h],[x+49,-58+h]);poly('#438d95',[x-49,-58+h],[x,-125+h],[x-8,-58+h]);line('#fce49c',4,[x-48,-58+h],[x+48,-58+h]);line('#513944',3,[x,-120+h],[x,-154+h]);poly('#fa6858',[x,-154+h],[x+29,-145+h],[x,-136+h])}
 }
}
function terrain(idx){
 let [, ,w,h,z]=islands[idx],p=colors[z],el=document.createElement('canvas'),s=[.28,.53,1.35][style];
 el.width=Math.ceil((w*2+160)*s);el.height=Math.ceil((h*2+670)*s);c=el.getContext('2d');c.scale(s,s);c.translate(w+80,h+320);seed=idx+311;
 // Layered basalt, hanging shards and river
 for(let j=0;j<50;j++){let x=(rnd()*2-1)*w*.94,y=h*(1-(x/w)**2)**.5-12,a=24+rnd()*42,b=50+rnd()*145;
  poly('#312956',[x-a,y-32],[x+a,y-32],[x+10,y+b],[x-21,y+b*.68]);poly(p[0],[x-a,y-28],[x,y-9],[x+10,y+b],[x-22,y+b*.67]);if(j%3===0)gem(x,y+b+28,7,p[6])
 }
 for(let j=0;j<5;j++)oval(0,55-j*14,w-j*1.7,h,[p[0],'#384264',p[1],p[3],style===2?ramp(-h,h*2,p[3],p[2],p[1]):p[2]][j]);
 c.save();c.beginPath();c.ellipse(0,0,w-10,h-2,0,0,T);c.clip();
 for(let j=0;j<(style?760:160);j++){let x=(rnd()*2-1)*w,y=(rnd()*2-1)*h;oval(x,y,rnd()*12+1,rnd()*3+1,j%3?'#fffbd83d':'#16446b22')}
 let rx=w*.32;
 for(let j=0;j<3;j++){c.beginPath();c.moveTo(rx,-h-12);if(style===2)c.bezierCurveTo(rx+205,-45,rx-164,35,rx,h);else for(let k=0;k<=18;k++)c.lineTo(rx+sin(k*PI/9)*61,h*(k/9-1));paint('',[p[3],'#edffff','#45cdd5'][j],[88,70,62][j])}
 for(let j=0;j<60;j++){let y=rnd()*2*h-h;rect(rx+sin((y/h+1)*PI)*50+rnd()*36-21,y,9,2,'#bcfffa')}
 c.restore();
 rect(rx-33,h*.93,66,300,ramp(h*.93,300,'#b4ffff','#52cfe9ac','#86dbff00'));
 for(let k=-2;k<=2;k++)rect(rx+k*14,h*.93,4,270,ramp(h*.93,270,'#ffffff','#ffffff00'));
 for(let j=0;j<26;j++){let a=j*T/26;if(abs(sin(a))<.38&&cos(a)>0||abs(cos(a))<.12||abs(cos(a)-.32)<.22)continue;tree(w*.8*cos(a),h*.78*sin(a),.78+rnd()*.68,p)}
 c.save();c.translate(-w*.26,-h*.23);landmark(z,p);c.restore();
 for(let j=0;j<9;j++){rect(rx-59+j*14,-27,13,54,'#8e514a');rect(rx-58+j*14,-25,10,47,'#d79860')}
 for(let j=0;j<42;j++){let a=rnd()*T,x=cos(a)*w*.71,y=sin(a)*h*.71;oval(x,y,4,3,j%2?'#fffbd6':p[6]);line(p[1],2,[x,y+3],[x-4,y-4])}
 c=main;return el
}
let cache=new Map();
function mode(){cache.clear();$('style').textContent='G  ·  '+['Retro','Modern','Hybrid HD'][style]}
function cloud(x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);
 for(let j=0;j<6;j++){
  if(!style){for(let h=-3;h<4;h++)rect((j-3)*49-60+abs(h)*10,cos(j*3)*18+h*14,120-abs(h)*20,15,h<1?'#fffbd9':'#c3d4ef')}
  else oval((j-3)*49,cos(j*3)*18,75,47+sin(j)*15,style===2?ramp(-57,120,'#fffde8','#f4e3fd','#a9ceec'):'#fffaf1')
 }c.restore()
}
function driftingRocks(x,y,z){
 let p=colors[z];
 for(let j=0;j<15;j++){
  let a=(j*361+4200-x*.43)%1660-190,b=(j*191+2220-y*.35)%900-90+sin(time*.6+j)*10,r=24+(j*47)%74;
  c.globalAlpha=.4;poly(p[0],[a-r,b],[a+r,b],[a+.15*r,b+1.35*r],[a-.54*r,b+.61*r]);
  poly('#222357',[a+r,b],[a+.15*r,b+1.35*r],[a-.16*r,b+.18*r]);
  oval(a,b,r,r*.28,p[2]);rect(a+r*.54,b,6,r*2,ramp(b,r*2,'#eeffff','#ffffff00'));
  if(style===2){halo(a,b,r,'#fff4bf72');for(let k=0;k<4;k++)tree(a+sin(j+k*3)*r*.69,b,.25+r*.003,p)}
 }c.globalAlpha=1
}
function sky(x,y,z){
 rect(0,0,1280,720,ramp(0,720,...[['#407fca','#91e0ef','#fff0cc'],['#8e639f','#fdad86','#ffe2ad'],['#24194f','#6450a8','#ee90b8']][z]));
 halo(940,144,238,'#fff5b9c9');oval(940,144,59,59,'#fff4c4');
 if(z===2)for(let i=0;i<98;i++)rect((i*437)%1280,(i*139)%390,2,2,'#fffbc5');
 for(let k=0;k<2;k++){
  c.globalAlpha=.21+k*.16;
  for(let i=0;i<12;i++){let a=(i*293-x*(.05+k*.08)+2200)%1780-245,b=350+sin(i*25)*116+k*158-y*.042;poly('#36477a',[a-280,780],[a-125,b+102],[a-97,b+104],[a,b],[a+34,b+21],[a+183,780]);poly('#fcdfdc',[a,b],[a-98,b+106],[a-37,b+77]);}
  for(let i=0;i<13;i++)cloud(((i*381+time*(7+3*k)-x*(.21+k*.13)+5000)%1900)-270,((i*101-y*.13+1200)%710)+50,.5+k*.37+sin(i)*.27)
 }c.globalAlpha=1;seed=391;driftingRocks(x,y,z);
 if(style===2){
  c.save();c.globalAlpha=.34;
  for(let j=0;j<8;j++){let v=780+j*62+sin(j*3+time*.15)*28;poly(ramp(0,720,'#fffae5aa','#fffde800'),[v,0],[v+33,0],[v-224,720],[v-340,720])}c.restore()
 }
}
function world(x,y,zoom){
 sky(x,y,region(x));c.save();c.translate(640,360);c.scale(zoom,zoom);c.translate(-x,-y);
 islands.forEach(([a,b,w,h,z],i)=>{
  if(abs(a-x)>w+880/zoom||abs(b-y)>h+780/zoom)return;
  if(!cache.has(i))cache.set(i,terrain(i));
  c.imageSmoothingEnabled=style===2;c.drawImage(cache.get(i),a-w-80,b-h-320,2*w+160,h*2+670);
  for(let j=0;j<14;j++){let dy=(j*27+time*157)%213;rect(a+w*.32-29+(j*17)%58,b+h*.96+dy,3,14,'#ffffff88')}
  if(style!==0){halo(a-110,b-80,159,'#fff6b233');for(let j=0;j<30;j++)oval(a+sin(j*3.8)*w*.93,b+cos(j*7.3)*h-20+sin(time+j)*10,2,2,'#fff7b6')}
 });c.restore();
 if(style===2){
  c.globalAlpha=.18;for(let i=0;i<5;i++)cloud((i*455+8300-x*1.35+time*16)%2110-330,663+sin(i+y*.004)*127,1.3);c.globalAlpha=1
 }
}
