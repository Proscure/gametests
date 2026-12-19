// Aether: flight, shared team resources, card actions and timeline.
const pics=['cast','flight','sigils'].map(name=>{let im=new Image();im.src=name+'.png';return im});
const names=['Kael','Lyra','Veyr','Nova','Mistral','Aswacht','Orakel','Basalt','Nox'];
const tones=['#ffbf6b','#78f7d8','#c5b7ff'];
let state='title',keys=new Set(),paused=false,rate=1,ctx,noiseOn=false,elapsed=0,frames=0,fps='–',last=0,density=1,lightMode=false;
let player,loot,foes,battle,target,near,toast='',until=0,trail=[],cool=0,zoom=1,face=1;
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const power=()=>10+player.wins*4+player.shards*2;
const maximum=()=>155+player.wins*12+player.shards*5;
const openGate=()=>player.wins>=3&&player.shards>=6;
const xp=()=>1+floor((power()-10)/8);
const isle=()=>islands.find(([x,y,w,h])=>((player.x-x)/(w*.96))**2+((player.y-y)/(h*.96))**2<1);
function reset(){
 player={x:390,y:945,hp:155,wins:0,shards:0,land:false};
 loot=[[520,943],[262,815],[1150,480],[1020,1430],[1710,884],[2000,1020],[2200,365],[2230,1450],[2820,800],[3400,455]].map(([x,y])=>({x,y,item:true}));
 foes=[[794,905,4,10],[1120,615,5,16],[1045,1310,4,12],[1670,1030,5,21],[2100,485,6,27],[2350,1440,7,32],[2760,905,6,36],[3360,575,7,42],[3390,1270,8,56]].map(([x,y,id,p])=>({x,y,ox:x,oy:y,id,p}));
 battle=near=target=null;trail=[];zoom=1;cool=0;face=1;until=0;keys.clear()
}
function say(s,n=2.35){toast=s;until=time+n}
function sound(freq,dur=.15,type='sine',end=freq*1.25){
 if(!noiseOn||!ctx)return;let a=ctx.createOscillator(),g=ctx.createGain(),u=ctx.currentTime;a.type=type;a.frequency.value=freq;a.frequency.exponentialRampToValueAtTime(end,u+dur);g.gain.value=.066;g.gain.exponentialRampToValueAtTime(.0001,u+dur);a.connect(g).connect(ctx.destination);a.start();a.stop(u+dur)
}
function begin(){reset();$('end').hidden=$('start').hidden=true;$('hud').hidden=false;state='flight';say('Vlieg rechts naar de gouden scherf  ·  E om op te pakken',4)}
function pause(){paused=!paused;$('help').hidden=!paused;keys.clear();last=0}
function cycle(){style=(style+1)%3;mode()}
function speed(){rate=rate%3+1;$('speed').textContent=rate+'×'}
$('speed').onclick=speed;$('style').onclick=cycle;$('go').onclick=begin;$('guide').onclick=$('info').onclick=$('close').onclick=pause;
$('audio').onclick=()=>{ctx??=new AudioContext();ctx.resume();noiseOn=!noiseOn;$('audio').textContent=noiseOn?'Geluid aan':'Geluid uit';sound(435)};
$('leave').onclick=()=>escapeFight(false);$('nova').onclick=transform;
function flight(dt){
 let p=player;cool=max(0,cool-dt);const held=(a,b)=>Number(keys.has(a)||keys.has(b));
 let x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),y=held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
 if(x||y)target=null;
 if(target){x=target.x-p.x;y=target.y-p.y;if(hypot(x,y)<10){x=y=0;target=null}}
 let m=hypot(x,y),dash=m&&!p.land&&held('ShiftLeft','ShiftRight'),v=dt*(p.land?118:dash?508:247);
 zoom+=((dash?.82:1)-zoom)*min(1,dt*4);
 if(m){let old=[p.x,p.y];p.x=clamp(p.x+v*x/m,40,3840);p.y=clamp(p.y+v*y/m,55,1780);if(p.land&&!isle()){[p.x,p.y]=old;target=null;say('Spatie · stijg op om verder te vliegen',.6)}
  if(x)face=Math.sign(x);if(!p.land)trail.push({x:p.x,y:p.y,life:.36,fast:dash})}
 if(p.land)p.hp=min(maximum(),p.hp+21*dt);
 trail=trail.filter(t=>(t.life-=dt)>0);
 near=null;let best=105;
 for(let thing of [...loot,...foes]){
  let d=dist(thing,p);
  if(!thing.item){
   thing.hostile=thing.p>=power()&&(thing.id!==8||openGate());
   let hunt=thing.hostile&&d<265&&cool===0&&!p.land;
   let to=hunt?p:{x:thing.ox+sin(time*.61+thing.id)*36,y:thing.oy+cos(time*.72)*25},dx=to.x-thing.x,dy=to.y-thing.y,s=min(1,(hunt?108:33)*dt/max(.001,hypot(dx,dy)));
   thing.x+=dx*s;thing.y+=dy*s;
   if(hunt&&d<53){engage(thing);return}
  }
  if(d<best){best=d;near=thing}
 }
 let z=zones[region(p.x)],info=`<small>${z} · Lv. ${xp()}</small>♥ ${Math.ceil(p.hp)} / ${maximum()}　⚡ ${power()}　◆ ${p.shards}/10　⚔ ${p.wins}<br>${openGate()?'Versla Nox in het zuidoosten':'Doel · 6 scherven en 3 wachters'}`;
 if($('hud').innerHTML!==info)$('hud').innerHTML=info
}
function interact(){
 if(!near)return say('Kom dichter bij een scherf of vijand');
 if(near.item){loot.splice(loot.indexOf(near),1);player.shards++;player.hp=min(maximum(),player.hp+30);sound(580,.36,'sine',1200);say(openGate()?'De poort is open · Nox wacht in het zuidoosten':'Zonnescherf  ·  +2 kracht  ·  +5 maximaal leven');near=null}
 else engage(near)
}
function sprite(id,f,x,y,size,dir=1,fly=false){
 let n=fly?64:96;c.save();c.translate(round(x),round(y));c.scale(dir,1);c.imageSmoothingEnabled=false;c.drawImage(pics[fly?1:0],n*f,n*id,n,n,-size/2,-size/2,size,size);c.restore()
}
function pill(x,y,str,color='#fff3c6',size=17){
 c.font=`bold ${size}px system-ui`;let w=c.measureText(str).width+28;
 rect(x-w/2,y-23,w,34,'#0e1632eb');text(str,x,y,size,color)
}
function radar(){
 let x=1048,y=569;rect(x-5,y-5,210,111,'#0d1533e3');
 function loc(a,b){return [x+a*.051,y+b*.054]}
 islands.forEach(([a,b,w,h,z])=>oval(...loc(a,b),w*.051,h*.054,colors[z][1]));
 loot.forEach(a=>oval(...loc(a.x,a.y),3,3,'#ffec70'));
 foes.forEach(a=>oval(...loc(a.x,a.y),a.id===8?6:3,a.id===8?6:3,a.id===8?'#ef72ff':a.hostile?'#ff5362':'#cbd2e5'));
 oval(...loc(player.x,player.y),5,5,'#fff','#182547',2);
 text('W  ·  NOORD',x+100,y-12,12,'#fff')
}
function renderFlight(){
 let p=player;world(p.x,p.y,zoom);c.save();c.translate(640,360);c.scale(zoom,zoom);c.translate(-p.x,-p.y);
 for(let a of loot){let y=a.y+sin(time*3+a.x)*6;halo(a.x,y,50,'#ffe05dcc');gem(a.x,y,22,'#ffbd23');for(let j=0;j<4;j++)rect(a.x+sin(time+j*3)*21,y+cos(j+time)*22,3,3,'#fff6b8')}
 for(let a of foes){if(dist(a,p)>960)continue;
  oval(a.x,a.y+44,31,9,'#171c414a');sprite(a.id,(floor(time*3)%2),a.x,a.y+sin(time*3)*4,a.id===8?146:96);
  pill(a.x,a.y-(a.id===8?89:57),`${names[a.id]}  ${a.p} ${a.id===8&&!openGate()?'◆':a.hostile?'!':'·'}`,a.hostile?'#ff9b96':'#e0e6f4',14)
 }
 for(let t of trail){c.globalAlpha=t.life*1.45;oval(t.x-face*21,t.y+7,t.fast?25:10,7,t.fast?'#fff5b2':'#a9fffd')}c.globalAlpha=1;
 for(let i=2;i>=0;i--){
  let x=p.x-(i?64:0)*face,y=p.y+(i===1?-41:i===2?43:0),b=p.land?0:sin(time*4+i)*4;
  oval(x,y+(p.land?29:51),23,7,'#10224756');if(zoom<.96)halo(x,y,54,'#fcf78aaa');
  sprite(i,p.land?0:1,x,y+b,i?68:80,face,true)
 }
 c.restore();radar();
 let label=near?(near.item?'E · Pak zonnescherf':near.id===8&&!openGate()?'Nox · vereist 6 scherven en 3 zeges':'E · Daag '+names[near.id]+' uit'):p.land?'Je herstelt  ·  Spatie om op te stijgen':'WASD · vliegen    Shift · sprint    Spatie · landen    E · actie';
 pill(640,679,label);if(time<until)pill(640,138,toast,'#ffdc84')
}
// Each hero owns five tactics. Positive costs spend energy; negatives generate it.
const deck=[
 ['Zonnevuist',-2,18,0,0,'slag'],['Gloedwacht',-2,6,17,0,'blok'],['Fakkelstoot',1,27,0,0,'slag'],['Zonnekern',3,45,0,0,'straal'],['Sterrenval',4,57,0,0,'meteoor'],
 ['Koraalslag',-2,13,0,6,'slag'],['Jadeschild',-1,0,24,0,'blok'],['Bronlicht',1,0,0,28,'heel'],['Levensgolf',3,12,8,32,'heel'],['Prisma',3,35,14,0,'straal'],
 ['Vonkslag',-2,15,0,0,'slag'],['Faseveld',-1,8,16,0,'blok'],['Resonantie',0,9,0,0,'boost'],['Donderboog',2,33,0,0,'bliksem'],['Singulariteit',4,54,0,0,'vortex']
];
function engage(e){
 if(e.id===8&&!openGate())return say('Verzamel 6 scherven en versla 3 wachters');
 let hp=e.id===8?625:100+e.p*4;
 battle={e,hp,max:hp,charge:0,energy:3,shield:0,round:1,used:[],boost:false,nova:false,anim:null,msg:'Kies per held één kaart',hand:[]};
 state='combat';target=near=null;keys.clear();$('hud').hidden=true;sound(188,.44,'triangle',58);deal()
}
function intent(){let b=battle;return floor((19+b.e.p*.52)*(b.round%3===0?1.7:1))}
function legal(i){let b=battle;return b&&!b.anim&&!b.used.includes(floor(i/5))&&deck[i][1]<=b.energy}
function deal(){
 let b=battle;b.hand=[];
 for(let i=0;i<3;i++)if(!b.used.includes(i))b.hand.push(i*5+floor(Math.random()*2));
 let pool=deck.map((_,i)=>i).filter(i=>!b.used.includes(floor(i/5))&&!b.hand.includes(i));
 while(b.hand.length<5)b.hand.push(pool.splice(floor(Math.random()*pool.length),1)[0]);cards()
}
function damage(i){let b=battle;return round(deck[i][2]*(1+.055*(xp()-1))*(b.nova&&i<5?1.75:1)*(b.boost?1.55:1))}
function cards(){
 let b=battle,box=$('cards');box.hidden=$('choices').hidden=false;box.innerHTML='';
 b.hand.forEach((i,j)=>{
  let [n,cost,atk,guard,heal,kind]=deck[i],h=floor(i/5),el=document.createElement('button');
  el.disabled=!legal(i);el.style.setProperty('--tone',['#884035','#175659','#543a81'][h]);el.style.setProperty('--tint',tones[h]);
  el.innerHTML=`<small>${j+1} · ${names[h]}</small><i></i><b>${n}</b><span>${[atk?damage(i)+' schade':'',guard?'+'+guard+' schild':'',heal?'+'+heal+' leven':'',kind==='boost'?'volgende slag +55%':''].filter(Boolean).join(' · ')}</span><em>${cost>0?'Kost '+cost:cost===0?'Gratis':'+'+(-cost)} energie</em>`;
  let icon=el.querySelector('i');icon.style.backgroundImage=`url("${pics[2].src}")`;icon.style.backgroundPosition=`${100*i/14}% 0`;
  el.onclick=()=>play(j);box.append(el)
 });
 $('nova').disabled=b.charge<100||b.nova||!!b.anim;$('nova').textContent=b.nova?'Nova actief':`N · Nova ${b.charge}%`;$('leave').disabled=!!b.anim
}
function transform(){let b=battle;if(!b||b.anim||b.nova||b.charge<100)return;b.nova=true;b.msg='Kael ontwaakt · +75% schade';b.anim={age:0,dur:1.13,h:0,kind:'nova',done:false};sound(180,.8,'triangle',950);cards()}
function play(j){
 let b=battle;if(!b||b.anim||paused)return;
 let i=b.hand[j];if(i===undefined||!legal(i))return;
 let [n,cost,atk,shield,heal,kind]=deck[i],h=floor(i/5);
 b.used.push(h);b.energy=clamp(b.energy-cost,0,9);b.msg=names[h]+'  /  '+n;
 b.anim={age:0,h,kind,dmg:damage(i),shield,heal,dur:i%5>2?1.16:.71,done:false};
 sound(220+h*80,.22,'triangle',590);cards()
}
function combat(dt){
 let b=battle,a=b.anim;if(!a)return;
 a.age+=dt*rate;
 if(!a.done&&a.age>=a.dur*.55){
  a.done=true;
  if(a.kind==='enemy'){let d=max(0,intent()-b.shield);player.hp=max(0,player.hp-d);a.dmg=d;b.shield=0;b.msg=d?'Tegenslag  ·  −'+d+' leven':'Volledig geblokkeerd'}
  else if(a.kind!=='nova'){
   b.hp=max(0,b.hp-a.dmg);player.hp=min(maximum(),player.hp+a.heal);b.shield+=a.shield;b.charge=min(100,b.charge+25);
   if(a.dmg)b.boost=false;if(a.kind==='boost')b.boost=true
  }
  sound(a.heal?570:122,.19,'triangle',a.heal?900:39)
 }
 if(a.age<a.dur)return;
 b.anim=null;
 if(!b.hp)return victory();
 if(!player.hp)return escapeFight(true);
 if(a.kind==='nova'){cards();return}
 if(a.kind==='enemy'){b.round++;b.used=[];b.msg='Ronde '+b.round+' · kies je aanval'}
 if(b.used.length===3){b.anim={age:0,dur:1,h:-1,kind:'enemy',done:false};b.msg=names[b.e.id]+' valt aan!';cards();return}
 deal()
}
function leave(){battle=null;state='flight';keys.clear();near=null;cool=3;zoom=1;$('choices').hidden=$('cards').hidden=true;$('hud').hidden=false}
function escapeFight(lost){
 if(!battle||battle.anim||paused)return;leave();if(lost){player.x=390;player.y=945;player.hp=maximum()}else player.x=clamp(player.x-178,40,3840);
 say(lost?'Terug in Lentebaai · je voortgang blijft bewaard':'Ontsnapt · 3 seconden veilig',3)
}
function victory(){
 let e=battle.e;foes=foes.filter(a=>a!==e);player.wins++;player.hp=min(maximum(),player.hp+48);leave();sound(330,.55,'triangle',990);
 if(e.id!==8)return say(names[e.id]+' verslagen  ·  +4 kracht  ·  +12 maximaal leven',3);
 state='end';$('hud').hidden=true;$('end').hidden=false;
 $('end').innerHTML=`<small>De hemel is weer vrij</small><h2>Nox is verslagen</h2><p>${player.shards}/10 zonnescherven　·　${player.wins} overwinningen　·　Niveau ${xp()}</p><button id="more">Verder verkennen</button> <button class="primary" id="again">Opnieuw</button>`;
 $('again').onclick=begin;$('more').onclick=()=>{$('end').hidden=true;$('hud').hidden=false;state='flight'}
}
function meter(x,y,w,n,limit,color){rect(x,y,w,11,'#08132f');rect(x,y,w*clamp(n/limit,0,1),11,color)}
function arena(){
 let b=battle,a=b.anim,u=a?min(1,a.age/a.dur):0,k=a?.kind,z=region(b.e.x),flash=a?max(0,1-abs(u-.55)*10):0;
 sky(200+time*8,0,z);c.save();c.translate(sin(time*130)*flash*7,cos(time*103)*flash*5);
 let idx=[0,3,6][z];if(!cache.has(idx))cache.set(idx,terrain(idx));c.imageSmoothingEnabled=style===2;
 c.globalAlpha=.76;c.drawImage(cache.get(idx),300,-209,780,780);c.globalAlpha=1;
 if(a&&['vortex','nova','meteoor','straal','bliksem'].includes(k))rect(-12,-12,1310,760,`rgba(17,12,52,${.6*sin(PI*u)})`);
 let ex=1017+flash*25,ey=320+sin(time*2.7)*11;
 halo(ex,ey,197,'#ef4c9f96');sprite(b.e.id,floor(time*3)%2,ex,ey,b.e.id===8?308:221);
 for(let j=2;j>=0;j--){
  let h=(j+1)%3,active=a&&a.h===h,xx=[350,170,165][h],yy=[311,205,381][h]+sin(time*3+h)*8;
  if(k==='enemy')xx-=flash*30;
  if(active&&k==='slag')xx+=514*sin(u*PI)**3;
  if(b.nova&&!h||active){halo(xx,yy,135,h===0?'#ffe850ec':tones[h]+'bb');for(let l=0;l<14;l++)gem(xx+sin(l*23+time)*80,yy+87-((time*115+l*45)%171),6,tones[h])}
  if(b.shield)oval(xx,yy,88,102,'#85fff518','#acffffa8',3);
  sprite(b.nova&&!h?3:h,active?(k==='slag'?2:k==='blok'?4:3):k==='enemy'?4:0,xx,yy,h===0?192:153);
  if(active&&u>.15&&u<.79){
   let v=min(1,(u-.15)/.4),end=xx+65+(ex-xx-65)*v,cy=yy+(ey-yy)*v;
   if(k==='bliksem'||k==='straal'||k==='boost'){
    let ps=Array.from({length:15},(_,j)=>[xx+66+(end-xx-66)*j/14,yy+(cy-yy)*j/14+(k==='bliksem'?sin(time*80+j*513)*27:0)]);
    line(tones[h],k==='straal'?41:16,...ps);line('#fffdeb',7,...ps)
   }
   if(k==='vortex'||k==='meteoor'){for(let j=0;j<9;j++){let q=j*T/9+u*7;let x=ex+cos(q)*188*(1-v),y=ey+sin(q)*142*(1-v)-(k==='meteoor'?520*(1-v):0);halo(x,y,71,tones[h]+'cc');gem(x,y,28,tones[h])}}
   if(k==='heel'||k==='blok'||k==='nova')for(let j=1;j<=3;j++)oval(xx,yy,85*v*j,95*v*j,null,tones[h],4)
  }
 }
 if(k==='enemy'&&u<.76){let xx=ex-(ex-340)*min(1,u/.55);line('#fa4a91',22,[ex,ey],[xx,320]);halo(xx,320,99,'#ff5788fa');oval(xx,320,31,31,'#fff9ec')}
 if(flash&&a.dmg){let x=k==='enemy'?330:ex;halo(x,320,220,'#fffcddfe');for(let i=0;i<25;i++){let q=i*2.4,r=20+120*(1-flash);line('#fff4c4',5,[x+r*cos(q),320+r*sin(q)],[x+(r+44)*cos(q),320+(r+44)*sin(q)])}}
 if(a?.done&&a.dmg!==undefined)pill(k==='enemy'?320:ex,246-95*(u-.5),a.dmg?'−'+a.dmg:a.heal?'+'+a.heal:'Schild',a.heal&&!a.dmg?'#a1ffe7':'#ffe6a1',27);
 c.restore();rect(0,0,1280,119,ramp(0,119,'#0b1336fa','#101c399a'));rect(0,436,1280,284,ramp(436,284,'#0c193400','#0c1538','#0c1538'));
 text(`Team  ${Math.ceil(player.hp)}/${maximum()}   ·   Schild ${b.shield}`,34,36,19,'#fff','left');meter(34,49,330,player.hp,maximum(),'#57e5bc');
 text(`Energie ${b.energy} / 9   ·   Ronde ${b.round}`,34,89,17,'#ffe383','left');
 text(`${names[b.e.id]}   ${b.hp} / ${b.max}`,402,36,19,'#fff','left');meter(402,49,308,b.hp,b.max,'#ff7581');
 text('Aanval na je teambeurt: '+intent(),402,89,17,'#ffcab1','left');pill(630,146,b.msg);
 text('Aan zet: '+[0,1,2].filter(h=>!b.used.includes(h)).map(h=>names[h]).join(' · ')+(b.boost?'   +55%':''),57,489,19,'#fff5c3','left')
}
function title(){
 sky(0,0,0);if(!cache.has(0))cache.set(0,terrain(0));c.imageSmoothingEnabled=style===2;c.drawImage(cache.get(0),450,-141,1050,1150);
 for(let j of [1,2,0]){let x=[917,732,1102][j],y=[334,226,239][j]+sin(time*2+j)*9;halo(x,y,152,tones[j]+'91');sprite(j,1,x,y,j?174:248,-1)}
}
function tick(now){
 let delta=last?(now-last)/1000:0;last=now;let dt=min(.055,delta);
 let res=!lightMode&&style===2&&view.getBoundingClientRect().width*(window.devicePixelRatio||1)>1520?2:1;
 if(res!==density){density=res;view.width=1280*res;view.height=720*res;main.setTransform(res,0,0,res,0,0)}
 if(!paused){time+=dt;if(state==='flight')flight(dt);else if(state==='combat')combat(dt)}
 if(state==='title')title();else if(state==='combat')arena();else renderFlight();
 elapsed+=delta;frames++;if(elapsed>1){fps=round(frames/elapsed);if(density===2&&fps<34&&delta<.2)lightMode=true;frames=elapsed=0}
 text(fps+' FPS',1255,705,13,'#fff','right');requestAnimationFrame(tick)
}
window.addEventListener('keydown',e=>{
 let k=e.code;if(['Space','ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(k))e.preventDefault();
 if(e.repeat)return;if(k==='KeyH'||k==='Escape'){pause();return}if(paused)return;
 keys.add(k);if(k==='KeyG')cycle();if(k==='Enter'&&state==='title'){begin();return}
 if(state==='combat'){if(/^Digit[1-5]$/.test(k))play(Number(k.slice(-1))-1);if(k==='KeyN')transform();if(k==='KeyQ')escapeFight(false)}
 if(state==='flight'){if(k==='KeyE')interact();if(k==='Space'){if(isle())player.land=!player.land;else say('Vlieg boven een eiland om te landen')}}
});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();if(!paused&&['flight','combat'].includes(state))pause()});
view.onclick=e=>{if(state!=='flight'||paused)return;let r=view.getBoundingClientRect();target={x:player.x+((e.clientX-r.left)*1280/r.width-640)/zoom,y:player.y+((e.clientY-r.top)*720/r.height-360)/zoom}};
reset();mode();Promise.all(pics.map(p=>p.decode())).then(()=>requestAnimationFrame(tick)).catch(()=>{$('start').textContent='Sprites niet geladen. Open de zelfstandige HTML in Chrome.'});
