'use strict';
{
const $=i=>document.getElementById(i),cv=$('g'),cx=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const touch=VIEW.touch;
// ===== Предметы =====
const IT={
 can:{n:'Тушёнка',d:'Сытость +40',food:40},meat:{n:'Мясо',d:'Сытость +28. Можно дать собаке',food:28},berries:{n:'Ягоды',d:'Сытость +10, вода +8',food:10,water:8},
 water:{n:'Вода',d:'Вода +45',water:45},soda:{n:'Газировка',d:'Вода +25, сытость +8',water:25,food:8},
 bandage:{n:'Бинт',d:'Здоровье +25',heal:25},medkit:{n:'Аптечка',d:'Здоровье +70',heal:70},mushroom:{n:'Лечебный гриб',d:'Здоровье +12',heal:12,food:4},
 scrap:{n:'Металлолом',d:'Нужен торговцу'},cloth:{n:'Ткань',d:'Нужна торговцу'},iron:{n:'Железо',d:'Для печей и турбины, нужно торговцу'},copper:{n:'Медь',d:'Нужна торговцу'},tin:{n:'Олово',d:'Нужно торговцу'},alum:{n:'Алюминий',d:'Нужен торговцу'},titan:{n:'Титан',d:'Для реактора, нужен торговцу'},gold:{n:'Золото',d:'Редкий металл, нужно торговцу'},coal:{n:'Уголь',d:'Для печей угольной станции'},
 elec:{n:'Электроника',d:'Для пультов станций'},wire:{n:'Провода',d:'Для ремонта станций'},blade:{n:'Деталь ветряка',d:'Для ремонта ветряков'},key:{n:'Ключ-карта',d:'Открывает одну запертую дверь'},
 pipe:{n:'Труба',d:'Для скважин газовой станции'},uran:{n:'Обработанный уран',d:'Топливо для реактора'},sensor:{n:'Датчик утечки',d:'Нужен атомной станции'},tank:{n:'Цистерна с водой',d:'Для противопожарной системы'},ball:{n:'Газовый баллон',d:'Для противопожарной системы'},
 resp:{n:'Респиратор',d:'Защищает от газа. Надевается сам'},hazmat:{n:'Химкостюм',d:'Защищает от радиации. Надевается сам'},vest2:{n:'Тяжёлая броня',d:'Урон меньше вдвое. Надевается сама'},
 vest:{n:'Бронежилет',d:'Урон меньше на треть. Надевается сам'},a9:{n:'Патроны 9 мм',d:'Для пистолета'},a12:{n:'Дробь',d:'Для дробовика'},a762:{n:'Патроны 7,62',d:'Для автомата и снайперки'},
 knife:{n:'Нож',d:'Быстрый удар вблизи'},axe:{n:'Топор',d:'Сильный удар вблизи'},pick:{n:'Кирка',d:'Добывает руду'},pistol:{n:'Пистолет',d:'10 патронов'},shotgun:{n:'Дробовик',d:'5 патронов, силён вблизи'},rifle:{n:'Автомат',d:'30 патронов, стреляет очередью'},sniper:{n:'Снайперка',d:'5 патронов, бьёт далеко'}};
const WP={knife:{m:1,dmg:20,cd:.34,r:34},axe:{m:1,dmg:36,cd:.6,r:38},pick:{m:1,dmg:24,cd:.5,r:38},
 pistol:{dmg:24,cd:.26,mag:10,am:'a9',sp:.04,rl:1.1,v:640},shotgun:{dmg:13,n:7,cd:.8,mag:5,am:'a12',sp:.17,rl:1.7,v:560,rg:230},rifle:{dmg:17,cd:.105,mag:30,am:'a762',sp:.07,rl:1.8,v:700,auto:1},sniper:{dmg:85,cd:1.15,mag:5,am:'a762',sp:.004,rl:2,v:1100,rg:900}};
const ORDER=['knife','axe','pick','pistol','shotgun','rifle','sniper'];
const TRADES=[[['scrap',5],['bandage',1]],[['scrap',4],['water',1]],[['cloth',2],['can',1]],[['iron',3],['a9',14]],[['copper',3],['a12',6]],[['coal',4],['can',2]],[['tin',2],['a9',10]],[['alum',2],['a762',18]],[['titan',1],['a762',40]],[['titan',2],['vest',1]],[['gold',1],['medkit',2]],[['gold',2],['resp',1]],[['titan',3],['hazmat',1]],[['scrap',8],['pipe',1]],[['copper',4],['wire',2]],[['alum',3],['elec',1]]];
const WEAR={vest:['vest',1,'бронежилет'],vest2:['vest',2,'тяжёлая броня'],resp:['resp',1,'респиратор'],hazmat:['haz',1,'химкостюм']};
const worn=id=>WEAR[id]&&P[WEAR[id][0]]>=WEAR[id][1];

// ===== Состояние =====
let W=640,H=360,Z=2,buf=cnv(8,8),bx=buf.getContext('2d'),lit=cnv(8,8),lx=lit.getContext('2d');
const cam={x:0,y:0,s:0},keys={},M={x:0,y:0,d:false,p:false},S={run:false,time:0,day:1,t:.12,rain:0,rainT:70,quest:0,gate:0,pw:[0,0,0,0],fix:[],doors:{},found:[],regs:[],kills:0,ui:null,credits:0};
let P,guards=[],beasts=[],shots=[],parts=[],floats=[],bags=[],mines=[],booms=[],near=null,mute=false,amb=[1,1,1];
const newP=()=>({x:TENT.x*T+70,y:(TENT.y+2)*T+20,hp:100,food:85,water:80,inv:[{id:'knife',n:1},{id:'can',n:1},{id:'water',n:1},{id:'bandage',n:1}],cur:'knife',mag:{},rl:0,cd:0,sw:0,an:0,mv:0,dir:'d',fl:1,aim:0,hurt:0,st:100,vest:0,noise:0,dead:0});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const count=id=>P.inv.reduce((s,i)=>s+(i.id==id?i.n:0),0);
function add(id,n=1){if(WEAR[id]){const[k,v,t]=WEAR[id];if((P[k]||0)<v){P[k]=v;toast('Надето: '+t)}return}if(WP[id]&&count(id)){const w=WP[id];if(w.am)add(w.am,Math.ceil(w.mag/2));return}const e=P.inv.find(i=>i.id==id);e?e.n+=n:P.inv.push({id,n});if(WP[id]&&!P.mag[id])P.mag[id]=WP[id].mag||0;hot()}
function take(id,n=1){const e=P.inv.find(i=>i.id==id);if(!e||e.n<n)return false;e.n-=n;if(!e.n)P.inv.splice(P.inv.indexOf(e),1);return true}

// ===== Звук =====
let ac=null,nb=null;
function audio(){if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){}}
function noise(t,f,v,ty='lowpass'){if(!ac||mute)return;const s=ac.createBufferSource(),g=ac.createGain(),q=ac.createBiquadFilter();s.buffer=nb;q.type=ty;q.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t);s.connect(q).connect(g).connect(ac.destination);s.start(0,Math.random()*.5,t)}
function tone(f,t,v,ty='square',to){if(!ac||mute)return;const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,ac.currentTime);if(to)o.frequency.exponentialRampToValueAtTime(to,ac.currentTime+t);g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+t)}
const SFX={shot:v=>{noise(.18,1800,.5*v);tone(150,.12,.25*v,'square',50)},big:v=>{noise(.35,900,.8*v);tone(90,.25,.4*v,'square',35)},boom:v=>{noise(.8,420,1*v);tone(60,.6,.6*v,'sine',25)},swing:v=>noise(.12,2400,.16*v,'bandpass'),hit:v=>{noise(.09,700,.4*v);tone(120,.08,.2*v,'triangle',60)},pick:()=>{tone(520,.06,.08);setTimeout(()=>tone(780,.08,.08),60)},step:()=>noise(.05,500,.05),stone:()=>{noise(.08,3200,.25,'highpass');tone(900,.05,.08,'triangle')},eat:()=>noise(.15,1100,.15,'bandpass'),rl:()=>{noise(.05,3000,.18,'highpass');setTimeout(()=>noise(.05,2200,.2,'highpass'),260)},hurt:()=>tone(190,.18,.2,'sawtooth',80),alert:v=>{tone(660,.09,.12*v);setTimeout(()=>tone(880,.12,.12*v),90)},growl:v=>tone(90,.4,.25*v,'sawtooth',55),bark:v=>{tone(420,.08,.2*v,'sawtooth',200)},ok:()=>[392,494,587,784].forEach((f,i)=>setTimeout(()=>tone(f,.22,.1,'triangle'),i*110)),gate:()=>{noise(2.4,160,.7);tone(45,2.2,.4,'sawtooth',38)}};
const sfx=(k,e)=>SFX[k](e?clamp(1.15-dist(P,e)/620,0,1)||.0001:1);

// ===== Существа =====
const GT={patrol:{hp:60,sp:62,gun:'pistol',dmg:7,cd:.75,sp2:.11,rg:250},op:{hp:115,sp:68,gun:'rifle',dmg:5,cd:.13,burst:4,rest:1.3,sp2:.12,rg:290},stealth:{hp:65,sp:112,gun:'knife',dmg:20,cd:.6,rg:200},leader:{hp:190,sp:60,gun:'sniper',dmg:26,cd:2.3,sp2:.015,rg:380}};
const GN={patrol:'Патрульный',op:'Оперативник',stealth:'Скрытный',leader:'Лидер'};
function guard(k,x,y,terr,route,where,skin){const t=GT[k];guards.push({id:guards.length,k,skin:skin||k,x:x*T+16,y:y*T+20,hx:x*T+16,hy:y*T+20,hp:t.hp,terr,route,ri:0,w:rnd(0,2),st:'idle',aw:0,aim:Math.PI/2,cd:1,bu:0,an:0,mv:0,dir:'d',fl:1,path:null,pt:0,seen:null,srch:0,nade:4,am:7,where,hidden:k=='stealth',ls:0,hurt:0})}
const BT={rabbit:{hp:14,run:165,walk:35,fear:115,meat:1,cap:12,r:6},deer:{hp:50,run:158,walk:32,fear:150,meat:2,cap:8,r:8},fox:{hp:32,run:140,walk:42,fear:105,meat:1,cap:5,r:7},wolf:{hp:58,run:118,walk:38,ag:165,dmg:11,cd:.95,meat:1,cap:6,r:8},bear:{hp:190,run:104,walk:26,ag:115,dmg:24,cd:1.35,meat:3,cap:4,r:11},dog:{hp:90,run:138,walk:40,meat:0,cap:2,r:7,dmg:14,cd:.7}};
function beast(k,x,y){const b={k,x,y,hp:BT[k].hp,st:'w',tx:x,ty:y,w:rnd(0,3),an:0,mv:0,fl:Math.random()<.5?1:-1,cd:0,hurt:0,hx:x,hy:y};beasts.push(b);return b}
function spawnBeast(k,far){for(let i=0;i<60;i++){const x=rnd(3,MW-3)|0,y=rnd(12,MH-4)|0,t=at(x,y),ok={rabbit:[GRASS,FIELD,FOREST],deer:[FOREST,GRASS],fox:[FOREST,SAND],wolf:[FOREST,SAND,DEAD],bear:[FOREST],dog:[GRASS]}[k];if(!ok.includes(t)||solid[I(x,y)])continue;const e={x:x*T+16,y:y*T+20};if(dist(e,P)<(far?620:400))continue;if((k=='wolf'||k=='bear')&&Math.hypot(x-TENT.x,y-TENT.y)<28)continue;return beast(k,e.x,e.y)}}
function populate(){guards=[];beasts=[];mines=[];
  const s=ST;guard('patrol',90,80,s,[[90,80],[90,85]],'st');guard('patrol',101,74,s,[[99,74],[106,74]],'st');guard('patrol',96,83,s,[[96,76],[96,87],[105,88]],'st');guard('patrol',111,78,s,[[111,78],[111,87],[103,87]],'st');
  guard('op',98,87,s,[[97,88],[108,86]],'st');guard('op',109,83,s,[[109,83],[109,75]],'st');guard('op',93,78,s,null,'st');guard('leader',103,86,s,null,'st');
  const g={x:52,y:4,w:22,h:12};guard('leader',63,6,g,null,'gate');for(const[x,y]of[[58,8],[60,11],[62,8],[66,8],[68,11]])guard('op',x,y,g,x%4?[[x,y],[x+2,y+2]]:null,'gate');guard('stealth',56,13,g,null,'gate');guard('stealth',71,12,g,null,'gate');
  const r={x:70,y:59,w:22,h:17};guard('patrol',79,72,r,[[76,72],[87,72]],'lab');guard('patrol',84,67,r,null,'lab');guard('stealth',73,66,r,null,'lab');
  for(const[x,y]of[[60,13],[67,13],[74,72]])mines.push({x:x*T+16,y:y*T+20,t:0});
  for(const k of['rabbit','deer','fox','wolf','bear'])for(let i=0;i<BT[k].cap;i++)spawnBeast(k);
  beast('bear',107*T,20*T);beast('dog',37*T,55*T);beast('dog',84*T,45*T);beast('dog',98*T,110*T);newGuards(guard,mines)}

// ===== Движение =====
function step(e,dx,dy,r){let m=0;if(dx&&!blocked(e.x+dx,e.y,r)){e.x+=dx;m=1}if(dy&&!blocked(e.x,e.y+dy,r)){e.y+=dy;m=1}return m}
function go(e,x,y,sp,dt,box){const d=Math.hypot(x-e.x,y-e.y);if(d<5)return true;let tx=x,ty=y;
  if(!walkLine(e.x,e.y,x,y)){e.pt-=dt;if(e.pt<=0||!e.path){e.pt=.7;const B=box||{x:Math.min(e.x,x)/T-7|0,y:Math.min(e.y,y)/T-7|0,w:(Math.abs(e.x-x)/T|0)+15,h:(Math.abs(e.y-y)/T|0)+15};e.path=path(e.x,e.y,x,y,B)}
    if(e.path&&e.path.length){[tx,ty]=e.path[0];if(Math.hypot(tx-e.x,ty-e.y)<6){e.path.shift();return false}}else return true}else e.path=null;
  const a=Math.atan2(ty-e.y,tx-e.x);step(e,Math.cos(a)*sp*dt,Math.sin(a)*sp*dt);e.mv=1;e.an+=dt*sp/11;return false}
function face(e,a){e.aim=a;const c=Math.cos(a),s=Math.sin(a);if(Math.abs(c)>Math.abs(s)*.9){e.dir='s';e.fl=c<0?-1:1}else e.dir=s<0?'u':'d'}
function clampT(t,x,y){return[clamp(x,(t.x+1)*T,(t.x+t.w-1)*T),clamp(y,(t.y+1)*T,(t.y+t.h-1)*T)]}
const inT=(t,e)=>e.x>t.x*T&&e.y>t.y*T&&e.x<(t.x+t.w)*T&&e.y<(t.y+t.h)*T;

// ===== Бой =====
function bullet(o,a,dmg,v,rg,pl){shots.push({x:o.x+Math.cos(a)*16,y:o.y-13+Math.sin(a)*12,a,vx:Math.cos(a)*v,vy:Math.sin(a)*v,dmg,l:rg/v,pl,v})}
function puff(x,y,c,n=6,v=60,z=10){for(let i=0;i<(calm?n/2:n);i++){const a=rnd(0,6.3),s=rnd(.2,1)*v;parts.push({x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7,vz:rnd(20,90),l:rnd(.3,.8),c:Array.isArray(c)?c[Math.random()*c.length|0]:c,s:Math.random()<.4?3:2})}}
function shake(v){if(!calm)cam.s=Math.max(cam.s,v)}
function dirt(x,y){puff(x,y,['#a39a8c','#7d7468','#d0c6b4'],4,40,8)}
function gunshotNoise(x,y,r){for(const g of guards)if(g.hp>0&&Math.hypot(g.x-x,g.y-y)<r&&g.st!='fight'){g.seen={x,y};if(g.st!='cover'){g.st='search';g.srch=5}}for(const b of beasts)if(BT[b.k].fear&&Math.hypot(b.x-x,b.y-y)<r*1.1){b.st='flee';b.w=2;b.fx=x;b.fy=y}}
function attack(){const w=WP[P.cur];if(P.cd>0||P.rl>0)return;const a=P.aim;
  if(w.m){P.cd=w.cd;P.sw=.2;sfx('swing');let any=false;
    for(const e of[...guards,...beasts])if(e.hp>0&&!e.pet&&dist(e,P)<w.r+(BT[e.k]?.r||0)&&Math.abs(((Math.atan2(e.y-P.y,e.x-P.x)-a+9.425)%6.283)-3.1416)<1){hurt(e,w.dmg*(e.k in GT&&e.st!='fight'?3.2:1),1);any=true}
    const X=P.x+Math.cos(a)*26,Y=P.y-4+Math.sin(a)*26;for(const n of nodes)if(n.hp>0&&Math.hypot(n.x-X,n.y-8-Y)<24){if(P.cur!='pick'){toast('Нужна кирка');break}n.hp--;n.sh=.2;sfx('stone');puff(n.x,n.y-6,['#9c948a','#645e5d','#e8e0d0'],7,70);const k=n.hp?1:2;add(n.ore,k);floats.push({x:n.x,y:n.y-30,t:`+${k} ${IT[n.ore].n}`,l:1.2,c:'#ffe9a8'});if(!n.hp){solid[I(n.tx,n.ty)]=opaque[I(n.tx,n.ty)]=0;puff(n.x,n.y,R4,16,90)}break}
    if(any)shake(2);return}
  if(!(P.mag[P.cur]>0)){if(count(w.am))reload();else{P.cd=.4;tone(300,.04,.1);toast('Нет патронов')}return}
  P.mag[P.cur]--;P.cd=w.cd;P.kick=1;P.fla=.05;sfx(P.cur=='pistol'||P.cur=='rifle'?'shot':'big');shake(P.cur=='rifle'?1.5:P.cur=='pistol'?2:5);
  for(let i=0;i<(w.n||1);i++)bullet(P,a+rnd(-1,1)*w.sp*(P.mv>1?2:1),w.dmg,w.v*rnd(.93,1.05),w.rg||460,1);
  parts.push({x:P.x,y:P.y+2,z:16,vx:-Math.sin(a)*40,vy:20,vz:70,l:.7,c:'#d8b04a',s:2});gunshotNoise(P.x,P.y,430);hudAmmo()}
// помощь прицелу для пальца: чуть доворачиваем к врагу рядом с линией огня
function assist(a){let b=a,m=.24;for(const e of[...guards,...beasts]){if(e.hp<=0||e.pet||e.hidden||!(e.k in GT||BT[e.k].ag))continue;const d=dist(e,P);if(d>380)continue;const t=Math.atan2(e.y-P.y,e.x-P.x),q=Math.abs(((t-a+9.425)%6.283)-3.1416);if(q<m&&los(P.x,P.y-6,e.x,e.y-6)){m=q;b=t}}return b}
function reload(){const w=WP[P.cur];if(!w.mag||P.rl>0||P.mag[P.cur]>=w.mag||!count(w.am))return;P.rl=w.rl;SFX.rl()}
function hurt(e,d,melee){const g=e.k in GT;e.hp-=d;e.hurt=.12;floats.push({x:e.x+rnd(-6,6),y:e.y-36,t:Math.round(d)+'',l:.7,c:'#ffd0a0'});puff(e.x,e.y-4,['#a8302a','#7d1f20'],5,55,14);sfx('hit',e);
  if(g){e.hidden=false;e.ls=0;if(e.hp>0){if(!inT(e.terr,P)&&!melee){alarm(e,'cover')}else{e.seen={x:P.x,y:P.y};fight(e)}}}
  else if(BT[e.k].fear){e.st='flee';e.w=3;e.fx=P.x;e.fy=P.y}else e.mad=8;
  if(e.hp<=0)die(e)}
function die(e){S.kills++;
  if(e.k in GT){const L=[];if(Math.random()<.75)e.k=='patrol'?L.push({id:'a9',n:3+rnd(0,6)|0}):L.push({id:'a762',n:6+rnd(0,9)|0});if(Math.random()<.28)L.push({id:'bandage',n:1});if(Math.random()<.2)L.push({id:e.k=='patrol'?'can':'water',n:1});
    if(e.k=='patrol'&&Math.random()<.4)L.push({id:'pistol',n:1});if(e.k=='op'&&Math.random()<.3)L.push({id:'rifle',n:1});if(e.k=='stealth')L.push({id:'mushroom',n:2});if(e.k=='leader'){L.unshift({id:'key',n:1});L.push({id:'medkit',n:1})}
    e.bag={name:GN[e.k],items:L,x:e.x,y:e.y,body:e};bags.push(e.bag);
    if(!guards.some(g=>g.hp>0&&g.where==e.where))toast({gate:'Охрана у ворот побеждена',lab:'Корпус зачищен',lab2:'Центр зачищен',mine2:'Шахта зачищена',farm:'Ферма зачищена'}[e.where]||'Станция зачищена',1);save()}
  else{const m=BT[e.k].meat;if(e.k=='dog')toast('Собака погибла');if(m){e.bag={name:'Добыча',items:[{id:'meat',n:m}],x:e.x,y:e.y,body:e};bags.push(e.bag)}}}
function harm(d,x,y){if(P.dead||S.credits)return;d*=[1,.66,.5][P.vest||0];P.hp-=d;P.hurt=1;shake(4);SFX.hurt();puff(P.x,P.y-4,['#a8302a','#7d1f20'],4,50,14);if(P.hp<=0)death()}
function boom(x,y,r,d,pl){booms.push({x,y,r,l:.5});shake(9);SFX.boom(clamp(1.2-Math.hypot(P.x-x,P.y-y)/600,.05,1));puff(x,y,['#ffb040','#ff7030','#5a5250','#3a3434'],34,190);const q=Math.hypot(P.x-x,P.y-y);if(q<r)harm(d*(1-q/r*.6));for(const e of[...guards,...beasts])if(e.hp>0&&Math.hypot(e.x-x,e.y-y)<r&&!e.pet)hurt(e,d*.7)}
function death(){P.dead=1;P.hp=0;ui(null);const L=P.inv.filter(i=>i.id!='knife');if(L.length)bags.push({name:'Твои вещи',items:L,x:P.x,y:P.y,own:1});P.inv=[{id:'knife',n:1}];P.cur='knife';hot();
  modal(`<div class="pn" style="width:min(440px,100%)"><header><h2>Ты погиб</h2></header><p>Вещи остались на месте смерти, их можно забрать. Место отмечено на карте.</p><button class="bt" id="rs">Очнуться у палатки</button></div>`,'dead');
  $('rs').onclick=()=>{const n=newP();Object.assign(P,{x:n.x,y:n.y,hp:60,food:60,water:60,dead:0,rl:0});for(const g of guards)if(g.hp>0){g.st='idle';g.x=g.hx;g.y=g.hy;g.aw=0;g.hp=GT[g.k].hp}for(const b of beasts)b.mad=0;ui(null);save()}}

// ===== Охрана =====
function fight(g){if(g.st=='fight')return;g.st='fight';g.aw=1;g.hidden=false;g.cd=Math.max(g.cd,.35);sfx('alert',g);for(const o of guards)if(o!=g&&o.hp>0&&o.where==g.where&&dist(o,g)<230&&o.st!='fight'&&o.st!='cover'){o.seen={x:P.x,y:P.y};if(o.k!='stealth'){o.st='search';o.srch=5}}}
function alarm(g){for(const o of guards)if(o.hp>0&&o.where==g.where&&dist(o,g)<270){o.st='cover';o.srch=6;o.cov=null;o.seen={x:P.x,y:P.y}}sfx('alert',g)}
function cover(g){let b=null,m=1e9;for(let i=0;i<34;i++){const[x,y]=clampT(g.terr,g.x+rnd(-190,190),g.y+rnd(-190,190));if(blocked(x,y)||los(x,y,P.x,P.y))continue;const d=Math.hypot(x-g.x,y-g.y);if(d<m){m=d;b=[x,y]}}return b||[g.x,g.y]}
function sees(g){const d=dist(g,P);let r=g.k=='leader'?330:270;const n=night();if(n>.5&&!lampNear(P))r*=.72;if(d>r||P.dead)return 0;const da=Math.abs(((Math.atan2(P.y-g.y,P.x-g.x)-g.aim+9.425)%6.283)-3.1416);if(da>1.05&&d>46&&g.st!='fight')return 0;return los(g.x,g.y-6,P.x,P.y-6)?1.3-d/r:0}
function lampNear(e){return lamps.some(l=>Math.hypot(l.x-e.x,l.y+48-e.y)<l.r*.8)||P.fla>0}
function updGuard(g,dt){const t=GT[g.k];g.mv=0;g.hurt-=dt;g.cd-=dt;if(dist(g,P)>900)return;const v=sees(g),d=dist(g,P);
  if(g.k=='stealth'&&g.hidden){if(d<150&&v){g.hidden=false;fight(g);puff(g.x,g.y,G4,10,80);sfx('growl',g)}return}
  if(v){g.aw=Math.min(1,g.aw+dt*(1.1+v*2.6));if(g.aw>=1||g.st=='search'&&g.aw>.4)fight(g)}else if(g.st!='fight')g.aw=Math.max(0,g.aw-dt*.35);
  if(g.st=='idle'){if(g.route){const[a,b]=g.route[g.ri];if(g.w>0){g.w-=dt;if(Math.random()<dt)face(g,g.aim+rnd(-1.2,1.2))}else{const ox=g.x,oy=g.y;if(go(g,a*T+16,b*T+20,t.sp*.55,dt,g.terr)){g.ri=(g.ri+1)%g.route.length;g.w=g.k=='op'?rnd(3,6):rnd(1,2.5)}else if(g.x!=ox||g.y!=oy)face(g,Math.atan2(g.y-oy,g.x-ox))}}
    else{if(Math.hypot(g.x-g.hx,g.y-g.hy)>10){const ox=g.x,oy=g.y;go(g,g.hx,g.hy,t.sp*.6,dt,g.terr);face(g,Math.atan2(g.y-oy,g.x-ox))}else if(Math.random()<dt*.5)face(g,rnd(0,6.28))}if(g.aw>.15&&v)face(g,Math.atan2(P.y-g.y,P.x-g.x));return}
  if(g.st=='search'){const[a,b]=clampT(g.terr,g.seen.x,g.seen.y),ox=g.x,oy=g.y;if(go(g,a,b,t.sp*.85,dt,g.terr)){g.srch-=dt;if(Math.random()<dt*1.6)face(g,g.aim+rnd(-1.6,1.6));if(g.srch<=0){g.st='idle';g.aw=0}}else{if(g.x!=ox||g.y!=oy)face(g,Math.atan2(g.y-oy,g.x-ox));g.srch-=dt*.25;if(g.srch<=0)g.st='idle'}return}
  if(g.st=='cover'){if(!g.cov)g.cov=cover(g);const ox=g.x,oy=g.y;if(!go(g,g.cov[0],g.cov[1],t.sp*1.35,dt,g.terr)){if(g.x!=ox||g.y!=oy)face(g,Math.atan2(g.y-oy,g.x-ox))}else{face(g,Math.atan2(g.seen.y-g.y,g.seen.x-g.x));if(v&&d<140)fight(g)}g.srch-=dt;if(g.srch<=0){g.st='search';g.srch=3}if(inT(g.terr,P)&&v)fight(g);return}
  // бой
  if(v){g.seen={x:P.x,y:P.y};g.ls=0;face(g,Math.atan2(P.y-g.y,P.x-g.x))}else{g.ls+=dt;if(g.ls>1){g.st='search';g.srch=4;g.aw=.5;g.tel=0;return}}
  const weak=g.hp<t.hp*.28&&g.k!='leader';
  if(g.k=='stealth'){if(d>30){const[a,b]=clampT(g.terr,P.x,P.y);if(d>100&&g.am>0&&v){if(g.cd<=0){g.cd=.55;g.am--;bullet(g,g.aim+rnd(-.1,.1),7,470,240,0);sfx('shot',g);g.fla=.05}go(g,a,b,t.sp*.55,dt,g.terr)}else go(g,a,b,t.sp,dt,g.terr)}else if(g.cd<=0){g.cd=t.cd;g.sw=.2;sfx('swing',g);harm(t.dmg)}g.sw-=dt;return}
  if(g.k=='leader'){g.nade-=dt;if(v&&d<210&&d>60&&g.nade<=0){g.nade=6;booms.push({x:g.x,y:g.y,x0:g.x,y0:g.y,x1:P.x,y1:P.y,f:0,r:70});sfx('swing',g)}
    if(v){g.tel=(g.tel||0)+dt;if(g.tel<.95)g.lock=g.aim;if(g.tel>1.15&&g.cd<=0){g.tel=0;g.cd=1.3;bullet(g,g.lock,t.dmg,900,520,0);sfx('big',g);g.fla=.06}}else g.tel=0;
    if(d<130){const[a,b]=clampT(g.terr,g.x-(P.x-g.x),g.y-(P.y-g.y));go(g,a,b,t.sp,dt,g.terr);if(v)face(g,Math.atan2(P.y-g.y,P.x-g.x))}return}
  if(weak){const[a,b]=clampT(g.terr,g.x-(P.x-g.x)*2,g.y-(P.y-g.y)*2);go(g,a,b,t.sp,dt,g.terr)}
  else if(!v||d>150){const[a,b]=clampT(g.terr,g.seen.x,g.seen.y);go(g,a,b,t.sp,dt,g.terr)}else{g.sd=(g.sd||0)-dt;if(g.sd<=0){g.sd=rnd(.7,1.6);g.sa=g.aim+(Math.random()<.5?1.57:-1.57)}const[a,b]=clampT(g.terr,g.x+Math.cos(g.sa)*18,g.y+Math.sin(g.sa)*18);if(!blocked(a,b)){step(g,(a-g.x)*dt*2.2,(b-g.y)*dt*2.2);g.mv=1;g.an+=dt*4}}
  if(v){face(g,Math.atan2(P.y-g.y,P.x-g.x));if(d<t.rg&&g.cd<=0){bullet(g,g.aim+rnd(-1,1)*t.sp2*(P.mv>1?1.5:1),t.dmg,g.k=='op'?560:500,t.rg+60,0);sfx('shot',g);g.fla=.05;if(t.burst){g.bu++;if(g.bu>=t.burst){g.bu=0;g.cd=t.rest}else g.cd=t.cd}else g.cd=t.cd*rnd(.9,1.4)}}}

// ===== Звери =====
function updBeast(b,dt){const t=BT[b.k];b.mv=0;b.hurt-=dt;b.cd-=dt;if(b.mad)b.mad=Math.max(0,b.mad-dt);const d=dist(b,P);if(d>1000)return;const ox=b.x;
  const wander=(hx,hy,r)=>{b.w-=dt;if(b.w<=0){b.w=rnd(2,6);b.tx=hx+rnd(-r,r);b.ty=hy+rnd(-r,r);b.go=Math.random()<.65}if(b.go&&Math.hypot(b.tx-b.x,b.ty-b.y)>6){const a=Math.atan2(b.ty-b.y,b.tx-b.x);if(!step(b,Math.cos(a)*t.walk*dt,Math.sin(a)*t.walk*dt,t.r))b.go=false;else{b.mv=1;b.an+=dt*5}}};
  if(b.k=='dog'){if(b.pet){let e=null,m=190;for(const o of[...guards.filter(g=>g.st=='fight'||g.st=='search'),...beasts.filter(q=>BT[q.k].ag&&(q.mad||q.st=='hunt'))])if(o.hp>0&&dist(o,b)<m&&dist(o,P)<260){m=dist(o,b);e=o}
      if(e){if(m>26)go(b,e.x,e.y,t.run,dt);else if(b.cd<=0){b.cd=t.cd;sfx('bark',b);hurt(e,t.dmg,1)}}else if(d>420){b.x=P.x-20;b.y=P.y}else if(d>58)go(b,P.x,P.y,d>130?t.run:88,dt);else if(b.hp<t.hp)b.hp+=dt*2}
    else if(d<70)b.mv=0;else wander(b.hx,b.hy,70)}
  else if(t.fear){if(b.st!='flee'&&d<t.fear*(P.mv>1?1.4:1)&&los(b.x,b.y,P.x,P.y)){b.st='flee';b.w=1.6;b.fx=P.x;b.fy=P.y}
    if(b.st=='flee'){b.w-=dt;if(b.w<=0)b.st='w';const a=Math.atan2(b.y-b.fy,b.x-b.fx)+(b.tu||0);if(step(b,Math.cos(a)*t.run*dt,Math.sin(a)*t.run*dt,t.r)){b.mv=1;b.an+=dt*13}else b.tu=rnd(-1.6,1.6)}else{b.tu=0;wander(b.x,b.y,120)}}
  else{const r=t.ag*(b.k=='wolf'&&night()>.5?1.4:1);const see=!P.dead&&(b.mad||d<r)&&d<420;if(see&&b.st!='hunt'){sfx('growl',b);b.st='hunt'}if(!see)b.st='w';
    if(b.st=='hunt'){if(d>t.r+17)go(b,P.x,P.y,t.run,dt);else if(b.cd<=0){b.cd=t.cd;b.lun=.2;harm(t.dmg);sfx('hit',b)}}else wander(b.x,b.y,130)}
  b.lun=(b.lun||0)-dt;if(Math.abs(b.x-ox)>.05)b.fl=b.x<ox?-1:1;else if(b.st=='hunt')b.fl=P.x<b.x?-1:1}

// ===== Взаимодействие =====
function findNear(){let b=null,m=46;const t=(x,y,o,r=0)=>{const d=Math.hypot(x-P.x,y-P.y)-r;if(d<m){m=d;b=o}};
  for(const c of conts)if(Math.abs(c.x-P.x)<90&&Math.abs(c.y-P.y)<90)t(c.x,c.y,{k:'loot',o:c,s:c.open&&!c.items.length?null:'Обыскать: '+c.name},6);
  for(const g of bags)if(g.items.length)t(g.x,g.y,{k:'loot',o:g,s:'Обыскать: '+g.name},4);
  for(const p of picks)if(!p.got)t(p.x,p.y,{k:'pick',o:p,s:'Собрать: '+IT[p.item].n},10);
  for(const p of LOCKS)if(!S.doors[p.did])t(p.x,p.y,{k:'door',o:p,s:count('key')?'Открыть дверь':'Дверь: нужна ключ-карта'},8);
  for(const q of SITES)if(Math.abs(q.x-P.x)<100&&Math.abs(q.y-P.y)<100)t(q.x,q.y,{k:'site',o:q,s:fixed(q)?null:q.n+': '+needs(q)},12);
  t(TRADER.x,TRADER.y+14,{k:'trade',s:'Торговец: обмен'},14);t(TENT.x*T+16,TENT.y*T+44,{k:'tent',s:night()>.4?'Спать до утра':'Палатка: сохранить игру'},12);
  for(const d of beasts)if(d.k=='dog'&&!d.pet&&d.hp>0)t(d.x,d.y,{k:'dog',o:d,s:count('meat')||count('can')?'Накормить собаку':'Собака голодна: нужно мясо или тушёнка'},6);
  if(P.y<7.5*T)t(clamp(P.x,GATE.x*T,(GATE.x+GATE.w)*T),4*T,{k:'gate',s:S.gate>=1?null:'Открыть ворота'},16);
  if(!b){for(const[u,v]of[[0,24],[24,0],[-24,0],[0,-22]])if(at((P.x+u)>>5,(P.y+v)>>5)==WATER){b={k:'drink',s:'Напиться из озера'};break}}
  return b&&b.s?b:null}
function use(){if(!near||P.dead)return;const n=near;
  if(n.k=='loot'){n.o.open=true;loot(n.o)}
  else if(n.k=='pick'){n.o.got=1;add(n.o.item,n.o.item=='berries'?2:1);SFX.pick();toast('+ '+IT[n.o.item].n)}
  else if(n.k=='door'){if(take('key')){S.doors[n.o.did]=1;opendoor(n.o);SFX.ok();toast('Дверь открыта');save()}else toast('Ключ-карту носит лидер охраны')}
  else if(n.k=='site')repair(n.o);
  else if(n.k=='trade')trade();
  else if(n.k=='tent'){if(night()>.4){if(guards.concat(beasts).some(e=>e.hp>0&&(e.st=='fight'||e.st=='hunt')&&dist(e,P)<500))return toast('Рядом враги');if(S.t>.5)S.day++;S.t=.07;P.food=Math.max(8,P.food-15);P.water=Math.max(8,P.water-18);toast('Наступило утро')}save();toast('Игра сохранена')}
  else if(n.k=='dog'){if(take('meat')||take('can')){n.o.pet=1;SFX.ok();toast('Собака теперь идёт с тобой',1)}else toast('Нужно мясо или тушёнка')}
  else if(n.k=='gate'){const gl=guards.some(g=>g.hp>0&&g.where=='gate');if(powered()<4)toast(`Нет энергии. Запущено станций: ${powered()} из 4`);else if(gl)toast('Сначала победи охрану у ворот');else{S.gate=.01;SFX.gate();shake(6);toast('Ворота открываются',1)}}
  else if(n.k=='drink'){if(P.water>=99)return toast('Ты не хочешь пить');P.water=Math.min(100,P.water+30);SFX.eat();puff(P.x,P.y+8,'#9ad8f0',5,30)}
  near=null;quest()}
function opendoor(p){solid[I(p.tx,p.ty)]=opaque[I(p.tx,p.ty)]=0}
// ремонт: у каждой точки свой список деталей, их можно приносить частями
const has=(q,k)=>S.fix[q.id]?.[k]||0,fixed=q=>Object.keys(q.need).every(k=>has(q,k)>=q.need[k]),needs=q=>Object.keys(q.need).map(k=>`${IT[k].n.toLowerCase()} ${has(q,k)}/${q.need[k]}`).join(', '),powered=()=>S.pw.filter(Boolean).length;
function repair(q){const f=S.fix[q.id]=S.fix[q.id]||{};let c=0;for(const k in q.need)while((f[k]||0)<q.need[k]&&take(k)){f[k]=(f[k]||0)+1;c++}
  if(!c)return toast('Нужно: '+needs(q));SFX.stone();puff(q.x,q.y-20,'#ffd890',12);toast(fixed(q)?q.n+': готово':q.n+': '+needs(q));power(q.st)}
function power(i){if(!S.pw[i]&&SITES.every(q=>q.st!=i||fixed(q))){S.pw[i]=1;SFX.ok();toast(STN[i].n+' запущена',1);if(powered()==4)toast('Все станции работают');quest()}save()}
function eat(id){const i=IT[id];if(!take(id))return;if(i.heal){P.hp=Math.min(100,P.hp+i.heal);floats.push({x:P.x,y:P.y-42,t:'+'+i.heal,l:1,c:'#a8f08a'})}if(i.food)P.food=Math.min(100,P.food+i.food);if(i.water)P.water=Math.min(100,P.water+i.water);SFX.eat()}
function heal(){if(P.hp>=99)return toast('Ты здоров');const k=(P.hp<45?['medkit','bandage','mushroom']:['bandage','mushroom','medkit']).find(count);k?eat(k):toast('Нечем лечиться')}

// ===== Интерфейс =====
function toast(t,big){const d=document.createElement('div');d.textContent=t;if(big)d.className='big';const q=$('toast');for(const c of[...q.children])if(c.textContent==t)c.remove();q.append(d);while(q.children.length>3)q.firstChild.remove();setTimeout(()=>d.remove(),big?3600:2200)}
const ic=id=>{const c=cnv(ART.ic[id].width,ART.ic[id].height);c.getContext('2d').drawImage(ART.ic[id],0,0);return c};
function weapons(){return ORDER.filter(count)}
function hot(){if(!P)return;const h=$('hot');h.replaceChildren(...weapons().map((id,i)=>{const b=document.createElement('button');b.className=id==P.cur?'on':'';b.title=IT[id].n;b.setAttribute('aria-label',IT[id].n);const s=document.createElement('small');s.textContent=i+1;b.append(ic(id),s);b.onclick=()=>equip(id);return b}));hudAmmo()}
function equip(id){if(!count(id)||P.cur==id)return;P.cur=id;P.rl=0;P.cd=.2;hot()}
function hudAmmo(){const w=WP[P.cur];$('ammo').textContent=w.mag?(P.rl>0?'Перезарядка':`${P.mag[P.cur]||0} / ${count(w.am)}`):''}
function quest(){const q=$('quest');q.hidden=!S.quest||S.gate>=1;if(S.quest){const g=guards.filter(e=>e.hp>0&&e.where=='gate').length;q.innerHTML=`<b>Открой ворота</b>Станции: ${powered()}/4<br>${g?'Охрана у ворот: '+g:'Охраны у ворот нет'}`}}
function modal(h,k){const m=$('modal');m.innerHTML=h;m.hidden=false;S.ui=k;M.d=false;for(const q in keys)keys[q]=false}
function ui(k){if(!k){$('modal').hidden=true;S.ui=null;cv.focus();return}if(k=='inv')inv();if(k=='map')map()}
const slot=(i,f,sel)=>{const b=document.createElement('button');b.className='it'+(sel?' sel':'');b.title=IT[i.id].n;b.setAttribute('aria-label',IT[i.id].n+' '+i.n);b.append(ic(i.id));if(i.n>1){const s=document.createElement('b');s.textContent=i.n;b.append(s)}b.onclick=f;return b};
const head=t=>`<header><h2>${t}</h2><button class="bt alt" data-x>Закрыть</button></header>`;
function inv(sel){modal(`<div class="pn">${head('Вещи')}<div class="gr" id="gi"></div><div class="info" id="inf"></div></div>`,'inv');$('gi').append(...P.inv.map(i=>slot(i,()=>inv(i.id),i.id==sel)));const f=$('inf'),i=IT[sel],on=[[P.vest==1,'бронежилет'],[P.vest==2,'тяжёлая броня'],[P.resp,'респиратор'],[P.haz,'химкостюм']].filter(q=>q[0]).map(q=>q[1]);
  if(!i||!count(sel)){f.innerHTML=`<p>${on.length?'Надето: '+on.join(', ')+'. ':''}Выбери предмет.</p>`;return}
  f.innerHTML=`<p><b>${i.n}</b><br>${i.d}</p>`;const bt=(t,fn,a)=>{const b=document.createElement('button');b.className='bt'+(a?' alt':'');b.textContent=t;b.onclick=fn;f.append(b)};
  if(i.heal||i.food||i.water)bt('Использовать',()=>{eat(sel);inv(sel)});if(WP[sel])bt('Взять в руки',()=>{equip(sel);ui(null)});if(sel!='knife')bt('Выбросить',()=>{const n=count(sel);take(sel,n);if(P.cur==sel)P.cur='knife';drop(sel,n);hot();inv()},1)}
function drop(id,n){let b=bags.find(q=>q.drop&&dist(q,P)<40);if(!b){b={name:'Мешок',items:[],x:P.x,y:P.y+6,drop:1};bags.push(b)}b.items.push({id,n})}
function loot(c){modal(`<div class="pn">${head(c.name)}<div class="gr" id="gi"></div><div class="info" id="inf"></div></div>`,'loot');const get=i=>{c.items.splice(c.items.indexOf(i),1);add(i.id,i.n);SFX.pick()};
  if(c.items.length){$('gi').append(...c.items.map(i=>slot(i,()=>{get(i);c.items.length?loot(c):ui(null)})));$('inf').innerHTML='<p>Нажми на предмет, чтобы взять.</p>';const b=document.createElement('button');b.className='bt';b.id='all';b.textContent='Взять всё';b.onclick=()=>{[...c.items].forEach(get);ui(null)};$('inf').append(b)}else $('inf').innerHTML='<p>Здесь пусто.</p>'}
function trade(){modal(`<div class="pn">${head('Торговец')}<p>«Деньги тут ничего не стоят. Неси металл».</p><div id="tl"></div></div>`,'trade');
  for(const[[a,n],[b,k]]of TRADES){const r=document.createElement('div');r.className='tr';const s=document.createElement('span'),q=document.createElement('button');s.append(ic(a),`${IT[a].n} ${count(a)}/${n}`,' → ',ic(b),`${IT[b].n} ×${k}`);q.className='bt';q.textContent='Обменять';q.disabled=count(a)<n||worn(b);q.onclick=()=>{take(a,n);add(b,k);SFX.pick();const y=document.querySelector('.pn').scrollTop;trade();document.querySelector('.pn').scrollTop=y};r.append(s,q);$('tl').append(r)}}
let mapImg=null;
function map(){modal(`<div class="pn mp" style="width:min(860px,100%)">${head('Карта')}<canvas id="mapc" width="1232" height="952"></canvas></div>`,'map');
  if(!mapImg){mapImg=cnv(MW*4,MH*4);const x=mapImg.getContext('2d');for(let y=0;y<MH*4;y++)for(let X=0;X<MW*4;X++){const jx=(nz(X*9,y*9)-.5)*6,jy=(nz(X*9+99,y*9)-.5)*6;const u=(X+jx)>>2,w=(y+jy)>>2,t=inM(u,w)?base[I(u,w)]:WALL;const c=PAL[t][clamp(nz(X*7,y*7)*5|0,0,4)];x.fillStyle=`rgb(${c})`;x.fillRect(X,y,1,1)}}
  const x=$('mapc').getContext('2d'),k=7;x.imageSmoothingEnabled=false;x.drawImage(mapImg,0,0,1232,952);x.fillStyle='#e8d8a81f';x.fillRect(0,0,1232,952);
  x.textAlign='center';x.lineJoin='round';const big=touch?1.25:1,lb=(t,a,b,z,c)=>{z*=big;x.font=`${z}px "Russo One",sans-serif`;x.lineWidth=9;x.strokeStyle='#14181cdd';x.strokeText(t,a,b);x.fillStyle=c;x.fillText(t,a,b)};
  for(const[n,a,b,sh]of REGIONS){if(!sh)continue;const w=n.split(' '),h=w.length>1&&n.length>13?[w[0],w.slice(1).join(' ')]:[n];h.forEach((s,i)=>lb(s,clamp(a*k,150,1080),b*k+i*34*big,30,'#f1ead8'))}
  x.fillStyle='#f0a02c';x.fillRect(59*k,8,8*k,34);x.fillStyle='#17131c';x.fillRect(63*k-2,8,4,34);lb('Ворота',63*k,78,30,'#f0a02c');
  STN.forEach((s,i)=>{if(!S.found[i])return;const a=(s.r.x+s.r.w/2)*k,b=(s.r.y+s.r.h/2)*k+(i==3?52:0);x.fillStyle='#17131c';x.fillRect(a-17,b-17,34,34);x.fillStyle=S.pw[i]?'#8bff7a':'#f0a02c';x.beginPath();x.moveTo(a+5,b-14);x.lineTo(a-9,b+2);x.lineTo(a-1,b+2);x.lineTo(a-5,b+14);x.lineTo(a+9,b-3);x.lineTo(a+1,b-3);x.fill()});
  for(const b of bags)if(b.own&&b.items.length)lb('✕',b.x/T*k,b.y/T*k+12,40,'#ff6a50');
  const px=P.x/T*k,py=P.y/T*k;x.fillStyle='#fff';x.strokeStyle='#17131c';x.lineWidth=5;x.beginPath();x.arc(px,py,11,0,7);x.stroke();x.fill();x.fillStyle='#d6493a';x.beginPath();x.arc(px,py,7,0,7);x.fill();lb('Ты',px,py-22,26,'#fff')}

// ===== Сохранение =====
const KEY='the-only-one-demo-1';
function data(){return{v:2,P:{...P},S:{day:S.day,t:S.t,quest:S.quest,gate:S.gate>=1?1:0,pw:S.pw,fix:S.fix,doors:S.doors,found:S.found,regs:S.regs,kills:S.kills,time:S.time},c:conts.filter(c=>c.open).map(c=>[c.id,c.items]),g:guards.filter(g=>g.hp<=0).map(g=>g.id),n:nodes.filter(n=>n.hp<4).map(n=>[n.id,n.hp]),k:picks.filter(p=>p.got).map(p=>p.id),b:bags.filter(b=>b.items.length).map(b=>({name:b.name,items:b.items,x:b.x,y:b.y,own:b.own})),dog:beasts.filter(b=>b.pet&&b.hp>0).length}}
function save(){if(!S.run||P.dead)return;try{localStorage.setItem(KEY,JSON.stringify(data()))}catch(e){}}
function load(d){Object.assign(P,d.P,{dead:0,rl:0,cd:0,hurt:0});Object.assign(S,d.S);for(const[i,t]of d.c)if(conts[i]){conts[i].open=true;conts[i].items=t}for(const i of d.g)if(guards[i])guards[i].hp=0,guards[i].gone=1;for(const[i,h]of d.n){nodes[i].hp=h;if(h<=0)solid[I(nodes[i].tx,nodes[i].ty)]=opaque[I(nodes[i].tx,nodes[i].ty)]=0}for(const i of d.k)picks[i].got=1;bags=d.b;for(const p of LOCKS)if(S.doors[p.did])opendoor(p);if(blocked(P.x,P.y)){const n=newP();P.x=n.x;P.y=n.y}let q=d.dog;for(const b of beasts)if(b.k=='dog'&&q-->0){b.pet=1;b.x=P.x-24;b.y=P.y}if(S.gate)gateOpen()}
function gateOpen(){for(let y=0;y<4;y++)for(let x=61;x<65;x++)solid[I(x,y)]=opaque[I(x,y)]=0}
function read(){let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch(e){}return norm(d)}
// сохранение первой версии демо: вещи и ремонт остаются, ворота закрываются снова, ведь станций теперь четыре
function norm(d){if(!d||!d.P||d.v!=1&&d.v!=2)return null;if(d.v==1){const o=d.S;d.S={day:o.day,t:o.t,quest:o.quest,gate:0,kills:o.kills,time:o.time,pw:[o.power?1:0,0,0,0],doors:o.door?{0:1}:{},found:o.power?[1]:[],regs:[],fix:[...o.tur.map(u=>({blade:u.b,wire:u.w})),{elec:o.pan}]};d.k=[];d.v=2}return d}

// ===== Время суток =====
function night(){const t=S.t;return t<.03?1-t/.03*.6:t<.09?.4*(1-(t-.03)/.06):t<.58?0:t<.7?(t-.58)/.12:1}
const inCave=()=>at(P.x>>5,P.y>>5)==CAVE;
const zone=()=>ZONES.find(z=>P.x>z.x*T&&P.y>z.y*T&&P.x<(z.x+z.w)*T&&P.y<(z.y+z.h)*T&&!(z.k=='gas'&&S.pw[2]));
function ambient(dt){const n=night();let c=[lerp(1,.27,n),lerp(1,.33,n),lerp(1,.62,n)];const t=S.t,du=t>.5&&t<.68?1-Math.abs(t-.59)/.09:t<.1?1-Math.abs(t-.04)/.06:0;if(du>0){c=[c[0]+du*.08,c[1]-du*.12,c[2]-du*.2]}
  if(S.rain>0)c=c.map((v,i)=>v*lerp(1,[.74,.8,.9][i],S.rain));if(inCave())c=[.34,.31,.38];const k=1-Math.exp(-dt*2.6);amb=amb.map((v,i)=>lerp(v,c[i],k))}

// ===== Обновление =====
function update(dt){S.time+=dt;S.t+=dt/480;if(S.t>=1){S.t=0;S.day++}
  S.rainT-=dt;if(S.rainT<0){S.wet=!S.wet;S.rainT=S.wet?rnd(35,60):rnd(90,170)}S.rain=clamp(S.rain+(S.wet?dt:-dt)/5,0,1);ambient(dt);
  // игрок
  if(!P.dead){let dx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+TL.x,dy=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+TL.y;const l=Math.hypot(dx,dy);const run=(keys.ShiftLeft||keys.ShiftRight||Math.hypot(TL.x,TL.y)>.93)&&P.st>0&&l>.2&&!P.tired;
    P.mv=l>.15?(run?2:1):0;if(run){P.st-=dt*17;if(P.st<=0)P.tired=1}else{P.st=Math.min(100,P.st+dt*14);if(P.st>30)P.tired=0}
    if(P.mv){const s=(run?152:98)*Math.min(1,l)*(P.food<=0||P.water<=0?.8:1)*(P.rl>0?.75:1)/l;step(P,dx*s*dt,dy*s*dt);const o=P.an|0;P.an+=dt*(run?12:8.5);if((P.an|0)!=o&&(P.an|0)%2){SFX.step();if(run&&!S.rain)parts.push({x:P.x,y:P.y+3,z:1,vx:rnd(-9,9),vy:0,vz:14,l:.4,c:'#c9bda544',s:4})}}
    if(TR.on)P.aim=assist(Math.atan2(TR.y,TR.x));else if(!touch||M.used)P.aim=Math.atan2(M.y/Z*DP+cam.y-(P.y-13),M.x/Z*DP+cam.x-P.x);else if(P.mv)P.aim=Math.atan2(dy,dx);
    face(P,P.aim);P.cd-=dt;P.sw-=dt;P.fla=(P.fla||0)-dt;P.kick=Math.max(0,(P.kick||0)-dt*8);
    if(P.rl>0){P.rl-=dt;if(P.rl<=0){const w=WP[P.cur],n=Math.min(w.mag-(P.mag[P.cur]||0),count(w.am));take(w.am,n);P.mag[P.cur]=(P.mag[P.cur]||0)+n}hudAmmo()}
    const f=TR.on&&Math.hypot(TR.x,TR.y)>.55;if(M.d||f){const w=WP[P.cur];if(w.auto||w.m||M.p||f){attack();M.p=false}}
    P.food=Math.max(0,P.food-dt*(run?.3:.17));P.water=Math.max(0,P.water-dt*(run?.42:.23));if(P.food<=0||P.water<=0){P.hp-=dt*(P.food<=0&&P.water<=0?1.6:.8);if(P.hp<=0)death()}
    for(const q of['food','water']){if(P[q]<20&&!P['w'+q]){P['w'+q]=1;toast(q=='food'?'Ты голоден':'Ты хочешь пить')}if(P[q]>30)P['w'+q]=0}
    const z=zone();P.zone=z?.k||'';if(z){const ok=z.k=='gas'?P.resp:P.haz;P.zt=(P.zt||0)-dt;if(P.zt<=0){P.zt=ok?1.1:.45;if(z.k=='rad')tone(1900+rnd(0,500),.02,ok?.03:.08)}if(!ok){P.hp-=dt*7;P.hurt=Math.max(P.hurt,.45);P.zw=(P.zw||0)-dt;if(P.zw<=0){P.zw=2.4;toast(z.k=='gas'?'Газ! Нужен респиратор':'Радиация! Нужен химкостюм');if(z.k=='gas')SFX.hurt()}if(P.hp<=0)death()}}
    S.rg=(S.rg||0)-dt;if(S.rg<=0){S.rg=1;const r=region(P.x/T,P.y/T);if(!S.regs.includes(r)){S.regs.push(r);if(r!='Ворота')toast(r)}STN.forEach((s,i)=>{const q=s.r;if(!S.found[i]&&P.x>(q.x-3)*T&&P.x<(q.x+q.w+3)*T&&P.y>(q.y-3)*T&&P.y<(q.y+q.h+3)*T){S.found[i]=1;toast(s.n,1)}})}
    near=findNear();if(!S.quest&&P.y<13*T&&Math.abs(P.x-63*T)<12*T){S.quest=1;SFX.ok();toast('Открой ворота',1);toast('Запусти четыре станции и победи охрану');quest();save()}
    if(S.gate>=1&&!S.seen&&P.y<2.4*T)credits()}
  if(S.gate>0&&S.gate<1){S.gate=Math.min(1,S.gate+dt/3.2);if(!calm)cam.s=Math.max(cam.s,1.5);if(S.gate>=1){gateOpen();quest();save();toast('Путь свободен')}}
  for(const g of guards)if(g.hp>0){updGuard(g,dt);g.fla=(g.fla||0)-dt}
  for(const b of beasts)if(b.hp>0)updBeast(b,dt);
  // пули
  for(const s of shots){let n=Math.ceil(Math.hypot(s.vx,s.vy)*dt/6);s.l-=dt;while(n-->0&&s.l>0){const k=6/s.v;s.x+=s.vx*k;s.y+=s.vy*k;if(hitGrid(opaque,s.x,s.y+11)){s.l=0;dirt(s.x,s.y+8);break}
      if(s.pl){for(const e of[...guards,...beasts])if(e.hp>0&&!e.pet&&Math.abs(e.x-s.x)<(BT[e.k]?BT[e.k].r+3:9)&&s.y>e.y-32&&s.y<e.y+3&&Math.abs(e.y-13-s.y)<17){hurt(e,s.dmg);s.l=0;break}}
      else if(!P.dead&&Math.abs(P.x-s.x)<8&&Math.abs(P.y-13-s.y)<14){harm(s.dmg);s.l=0}
      else for(const e of beasts)if(e.pet&&e.hp>0&&Math.abs(e.x-s.x)<9&&Math.abs(e.y-10-s.y)<9){e.hp-=s.dmg*.5;s.l=0;if(e.hp<=0)die(e);break}}}
  shots=shots.filter(s=>s.l>0);
  for(const m of mines){const c=Math.hypot(P.x-m.x,P.y-m.y)<24&&!P.dead;if(c&&!m.t){m.t=.45;tone(1200,.1,.15)}if(m.t){m.t-=dt;if(m.t<=0){m.x_=1;boom(m.x,m.y,66,46)}}}mines=mines.filter(m=>!m.x_);
  for(const b of booms){if(b.f!==undefined&&b.f<1){b.f+=dt/.75;if(b.f>=1){b.w=.65}}else if(b.w!==undefined&&b.w>0){b.w-=dt;if(b.w<=0){boom(b.x1,b.y1,b.r,38);b.l=-1}}else if(b.l!==undefined)b.l-=dt}booms=booms.filter(b=>b.l===undefined||b.l>0);
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=(p.g??260)*dt;if(p.z<0){p.z=0;p.vx*=.6;p.vy*=.6;p.vz*=-.3}p.l-=dt}parts=parts.filter(p=>p.l>0);if(parts.length>500)parts.splice(0,parts.length-500);
  for(const f of floats){f.y-=dt*24;f.l-=dt}floats=floats.filter(f=>f.l>0);bags=bags.filter(b=>b.items.length||b.body&&!b.body.gone);
  for(const e of[...guards,...beasts])if(e.hp<=0&&!e.gone){e.dt=(e.dt||0)+dt;if(e.dt>150||!e.bag?.items.length&&e.dt>14)e.gone=1}beasts=beasts.filter(b=>!b.gone);
  for(const f of fires)if(Math.random()<dt*9&&Math.abs(f.x-P.x)<500&&Math.abs(f.y-P.y)<400)parts.push({x:f.x+rnd(-5,5),y:f.y,z:10,vx:rnd(-6,6),vy:0,vz:rnd(25,45),g:-6,l:rnd(.6,1.5),c:Math.random()<.6?'#8a827c55':'#ffb040',s:Math.random()<.5?4:2});
  for(const[L,c,n]of[[stacks,['#5a5250aa','#77706caa'],9],[towers,['#e8ecea88','#ffffff66'],16]])for(const q of L)if(S.pw[q.st]&&Math.abs(q.x-P.x)<560&&Math.abs(q.y-P.y)<560&&Math.random()<dt*n)parts.push({x:q.x+rnd(-1,1)*(n>9?40:8),y:q.y,z:q.h,vx:rnd(4,16),vy:0,vz:rnd(18,34),g:-3,l:rnd(1.6,3),c:c[Math.random()*2|0],s:rnd(6,n>9?16:10)|0});
  S.sp=(S.sp||0)+dt;if(S.sp>10){S.sp=0;for(const k of['rabbit','deer','fox','wolf','bear'])if(beasts.filter(b=>b.k==k&&b.hp>0).length<BT[k].cap){spawnBeast(k,1);break}}
  S.sv=(S.sv||0)+dt;if(S.sv>12){S.sv=0;save()}
  P.hurt=Math.max(0,P.hurt-dt*2)}
function credits(){S.seen=1;S.credits=1;save();const m=S.time/60|0;$('stat').textContent=`Дней: ${S.day}. Время в игре: ${m} мин. Побеждено врагов и зверей: ${S.kills}.`;$('cred').hidden=false;SFX.ok()}
$('back').onclick=()=>{$('cred').hidden=true;S.credits=0;P.x=63*T;P.y=9*T;toast('Мир остался открытым');cv.focus()};

// ===== Рисование =====
let DP=1;
function size(){VIEW.fit();DP=Math.min(touch?2:3,devicePixelRatio||1);const w=Math.max(200,VIEW.w*DP|0),h=Math.max(200,VIEW.h*DP|0);cv.width=w;cv.height=h;if(touch)Z=Math.max(1,Math.round(h/330*2)/2,Math.ceil(w/900*2)/2);else{Z=Math.max(1,Math.round(Math.min(w/560,h/360)));if(w/Z>760)Z++}W=Math.ceil(w/Z)+2;H=Math.ceil(h/Z)+2;buf.width=W;buf.height=H;lit.width=W>>1;lit.height=H>>1;bx.imageSmoothingEnabled=false}
addEventListener('resize',size);addEventListener('orientationchange',()=>{size();setTimeout(size,350)});visualViewport?.addEventListener('resize',size);
const shadow=(x,y,a,b=a*.42,al=.28)=>{bx.fillStyle=`rgba(12,10,24,${al})`;bx.beginPath();bx.ellipse(x|0,y|0,a,b,0,0,7);bx.fill()};
function man(e,set,gun){const X=e.x-cam.x|0,Y=e.y-cam.y|0,s=ART.man[set][e.dir][e.mv?(e.an|0)%4:0];
  if(e.hidden){bx.globalAlpha=.2}shadow(X,Y+1,9);const a=e.aim,wp=ART.gun[gun],k=(e.kick||0)*3,sw=e.sw>0?(1-e.sw/.2)*2.2-1.1:0;
  const G=()=>{if(!wp)return;bx.save();bx.translate(X+Math.cos(a)*(4-k),Y-13+Math.sin(a)*3);bx.rotate(a+sw);if(Math.cos(a)<0)bx.scale(1,-1);bx.drawImage(wp,-1,-wp.height/2|0);if(e.fla>0){const L=wp.width;bx.fillStyle='#ffe9a0';bx.fillRect(L-1,-4,7,7);bx.fillStyle='#fff';bx.fillRect(L-1,-2,11,3)}bx.restore()};
  if(Math.sin(a)<-.35)G();if(e.k=='leader'){const f=performance.now()/160;bx.fillStyle='#4a3626';bx.fillRect(X-9*e.fl,Y-62,2,46);for(let i=0;i<9;i++){bx.fillStyle=i%2?'#c23c30':'#a82f28';const o=Math.sin(f+i*.8)*2|0;bx.fillRect(X-9*e.fl+(e.fl>0?-2-i*2:2+i*2),Y-61+o,2,14)}bx.fillStyle='#ffd890';bx.fillRect(X-9*e.fl+(e.fl>0?-12:8),Y-57,5,5)}
  bx.save();bx.translate(X,Y);if(e.dir=='s'&&e.fl<0)bx.scale(-1,1);bx.drawImage(e.hurt>0&&e!=P?flash(s):s,-13,-33);bx.restore();if(Math.sin(a)>=-.35)G();bx.globalAlpha=1}
function body(e){const X=e.x-cam.x|0,Y=e.y-cam.y|0;shadow(X,Y,14,6,.22);bx.save();bx.translate(X,Y);if(e.k in GT){bx.rotate(e.fl*1.57);bx.drawImage(ART.man[e.skin].s[0],-13,-20)}else{bx.scale(e.fl,-1);bx.drawImage(ART.beast[e.k][0],-29,-34)}bx.restore();if(e.bag?.items.length&&performance.now()%900<450){bx.fillStyle='#ffe9a8';bx.fillRect(X-1,Y-20,3,3)}}
function animal(b){const X=b.x-cam.x|0,Y=b.y-cam.y|0,t=BT[b.k];shadow(X,Y,t.r+5);bx.save();bx.translate(X+(b.lun>0?b.fl*5:0),Y);if(b.fl<0)bx.scale(-1,1);const im=ART.beast[b.k][b.mv?(b.an|0)%4:0];bx.drawImage(b.hurt>0?flash(im):im,-29,-43-(b.k=='rabbit'&&b.mv?Math.abs(Math.sin(b.an))*5|0:0));bx.restore();if(b.pet){bx.fillStyle='#d6493a';bx.fillRect(X+b.fl*7-2,Y-20,5,3)}}
function turbine(q,i,now){const X=q.x-cam.x|0,Y=q.y-cam.y|0,ok=fixed(SITES[i]);shadow(X+4,Y,17,7);for(let y=0;y<150;y++){const w=lerp(11,5,y/150)|0;bx.fillStyle='#8d9a9d';bx.fillRect(X-w/2|0,Y-y,w,1);bx.fillStyle='#d8dfdf';bx.fillRect(X-w/2|0,Y-y,w*.4|0,1)}bx.fillStyle='#d6493a';bx.fillRect(X-5,Y-40,10,5);bx.fillStyle='#5b676b';bx.fillRect(X-9,Y-5,18,6);
  if(S.pw[0])q.a+=.045;else if(ok)q.a+=.007;bx.save();bx.translate(X,Y-150);for(let k=0;k<3;k++){if(k==2&&!has(SITES[i],'blade'))continue;bx.save();bx.rotate(q.a+k*2.094);bx.fillStyle='#17131c';bx.fillRect(-5,-73,9,72);bx.fillStyle='#e4e9e8';bx.fillRect(-4,-72,7,70);bx.fillStyle='#a9b5b7';bx.fillRect(1,-72,2,70);bx.fillStyle='#d6493a';bx.fillRect(-4,-72,7,7);bx.restore()}bx.fillStyle='#17131c';bx.fillRect(-7,-7,14,14);bx.fillStyle='#c6cfd0';bx.fillRect(-6,-6,12,12);bx.restore();if(!ok&&Math.random()<.03)parts.push({x:q.x,y:q.y,z:rnd(20,60),vx:rnd(-40,40),vy:10,vz:10,l:.5,c:'#ffe070',s:2})}
function gate(){const X=GATE.x*T-cam.x|0,Y=-cam.y|0;if(Y+140<0)return;const R=(c,a,b,w,h)=>{bx.fillStyle=c;bx.fillRect(X+a,Y+b,w,h)};R('#17131c',-14,14,284,116);R('#6d7577',-12,16,280,12);R('#4c5457',-12,28,12,100);R('#4c5457',256,28,12,100);R('#8f999b',-12,16,280,3);
  const g=bx.createLinearGradient(0,Y+28,0,Y+128);g.addColorStop(0,'#fff6d8');g.addColorStop(.6,'#f2d08a');g.addColorStop(1,'#c9a868');bx.fillStyle=g;bx.fillRect(X,Y+28,256,100);const o=S.gate*112|0;
  bx.save();bx.beginPath();bx.rect(X,Y+28,256,100);bx.clip();for(const s of[0,1]){const a=s?128+o:-o;R('#5a6266',a,28,128,100);for(let i=0;i<4;i++){R('#6f797d',a+4+i*31,34,27,88);R('#474e52',a+4+i*31,116,27,6);R('#8b9599',a+4+i*31,34,27,2)}for(let i=0;i<10;i++){R(i%2?'#17131c':'#e0a02c',a+i*13,74,13,9)}R('#17131c',s?a:a+126,28,2,100)}bx.restore();
  for(let i=0;i<4;i++){const a=84+i*24;R('#17131c',a-3,3,20,15);R(S.pw[i]?'#8bff7a':'#7a2420',a,6,14,9);R(S.pw[i]?'#e8ffe0':'#b04038',a+2,7,4,3)}}
// трубы появляются по мере того, как их приносят
function pipes(){for(const w of PIPES){const q=SITES[w.s],n=has(q,'pipe');if(!n)continue;let L=0;for(let i=1;i<w.p.length;i++)L+=Math.abs(w.p[i][0]-w.p[i-1][0])+Math.abs(w.p[i][1]-w.p[i-1][1]);let left=L*n/q.need.pipe;
  for(let i=1;i<w.p.length&&left>0;i++){const[a,b]=w.p[i-1],[c,d]=w.p[i],l=Math.abs(c-a)+Math.abs(d-b),t=Math.min(1,left/l),x0=a*T+16-cam.x,y0=b*T+20-cam.y,x1=lerp(a,c,t)*T+16-cam.x,y1=lerp(b,d,t)*T+20-cam.y,X=Math.min(x0,x1)|0,Y=Math.min(y0,y1)|0,v=a==c,W1=Math.abs(x1-x0)|0,H1=Math.abs(y1-y0)|0;left-=l;
    if(v){bx.fillStyle='#17131c';bx.fillRect(X-5,Y,11,H1+5);bx.fillStyle='#8d989c';bx.fillRect(X-4,Y,9,H1+4);bx.fillStyle='#c8d0d2';bx.fillRect(X-3,Y,2,H1+4);bx.fillStyle='#5a6468';for(let y=0;y<H1;y+=32)bx.fillRect(X-6,Y+y,13,5)}
    else{bx.fillStyle='#17131c';bx.fillRect(X-5,Y-5,W1+10,11);bx.fillStyle='#8d989c';bx.fillRect(X-4,Y-4,W1+8,9);bx.fillStyle='#c8d0d2';bx.fillRect(X-4,Y-3,W1+8,2);bx.fillStyle='#5a6468';for(let x=8;x<W1;x+=32)bx.fillRect(X+x,Y-6,5,13)}}}}
function jack(p,now){const X=p.x-cam.x|0,Y=p.y-cam.y|0,on=fixed(p.q),a=on?Math.sin(now/420)*.24:.2;const R=(c,x,y,w,h)=>{bx.fillStyle=c;bx.fillRect(x,y,w,h)};shadow(X+8,Y,34,10);R('#17131c',X-29,Y-7,66,10);R('#5a6468',X-28,Y-6,64,8);R('#17131c',X-3,Y-50,14,46);R('#c49a34',X-2,Y-49,12,45);R('#ecca66',X-2,Y-49,3,45);R('#17131c',X+20,Y-22,17,17);R('#7a4a2a',X+21,Y-21,15,15);
  bx.save();bx.translate(X+4,Y-52);bx.rotate(a);R('#17131c',-37,-6,68,12);R('#c49a34',-36,-5,66,10);R('#ecca66',-36,-5,66,3);R('#17131c',-45,-12,13,27);R('#d6493a',-44,-11,11,25);R('#17131c',20,-8,16,17);R('#5a6468',21,-7,14,15);bx.restore();const hy=Y-52+Math.sin(-a)*40+14;R('#2a2830',X-36,hy|0,2,Y-6-hy|0);R('#17131c',X-41,Y-14,12,14);R('#8d989c',X-40,Y-13,10,12)}
function render(now){const f=Math.min(1,cam.lk?1:1);let tx=P.x-W/2,ty=P.y-14-H/2;if(!S.run){tx+=Math.sin(now/7000)*90;ty+=Math.cos(now/9000)*50}else if(!touch||M.used){tx+=clamp((M.x*DP/Z-W/2)*.16,-60,60);ty+=clamp((M.y*DP/Z-H/2)*.16,-45,45)}
  if(cam.init){cam.fx=lerp(cam.fx,tx,.13*f);cam.fy=lerp(cam.fy,ty,.13*f)}else{cam.fx=tx;cam.fy=ty;cam.init=1}cam.fx=clamp(cam.fx,0,MW*T-W);cam.fy=clamp(cam.fy,0,MH*T-H);cam.s*=.86;const sx=cam.fx+(Math.random()-.5)*cam.s,sy=cam.fy+(Math.random()-.5)*cam.s;cam.x=Math.max(0,Math.floor(sx));cam.y=Math.max(0,Math.floor(sy));const ox=clamp(sx-cam.x,0,1),oy=clamp(sy-cam.y,0,1),CX=cam.x,CY=cam.y;
  // земля
  for(let y=CY>>8;y<=(CY+H)>>8;y++)for(let x=CX>>8;x<=(CX+W)>>8;x++)if(x>=0&&y>=0&&x<CW&&y<CH)bx.drawImage(chunk(x,y),x*256-CX,y*256-CY);
  gate();pipes();
  const a0=(CX>>5)-5,a1=((CX+W)>>5)+5,b0=(CY>>5)-1,b1=((CY+H)>>5)+7;
  // вода: блики
  for(let y=b0;y<=b1;y++)for(let x=a0;x<=a1;x++)if(at(x,y)==WATER&&at(x,y-1)==WATER){const r=h2(x,y),t=(now/1000*.45+r*7)%3;if(t<1){bx.fillStyle=`rgba(200,236,240,${Math.sin(t*3.14)*.55})`;const u=x*32-CX+r*18+t*5|0,v=y*32-CY+h2(y,x)*28|0;bx.fillRect(u,v,9,1);bx.fillRect(u+3,v+2,5,1)}if(S.rain>.3&&Math.random()<.02){bx.strokeStyle='#d8f0f499';bx.beginPath();bx.ellipse(x*32-CX+rnd(0,32),y*32-CY+rnd(0,32),4,2,0,0,7);bx.stroke()}}
  // тени зданий
  bx.fillStyle='rgba(12,10,24,.26)';for(const b of blds)bx.fillRect((b.x+b.w)*32-CX,b.y*32-CY,12,b.h*32),bx.fillRect(b.x*32-CX+6,(b.y+b.h)*32-CY,b.w*32+6,7);
  for(const m of mines)bx.drawImage(ART.mine[now%700<130||m.t?1:0],m.x-CX-8|0,m.y-CY-7|0);
  // список по глубине
  const L=[];const push=(y,f)=>L.push([y,f]);
  for(let y=Math.max(0,b0);y<=Math.min(MH-1,b1);y++)for(let x=Math.max(0,a0);x<=Math.min(MW-1,a1);x++){const i=y*MW+x,s=wallSt[i];if(s){const v=wallArt[s][at(x,y+1)==FLOOR&&wallSt[i+MW]?0:h2(x,y,33)>.72?2:h2(x,y,33)<.34?1:0];push((y+1)*32,()=>bx.drawImage(v,x*32-CX,y*32-26-CY))}
    const q=props[i];if(q)for(const p of q){if(p.got&&p.item!='berries'||p.k=='node'&&p.hp<=0||p.k=='door'&&S.doors[p.did])continue;if(p.k=='jack'){push(p.y,()=>jack(p,now));continue}push(p.y,()=>{let X=p.x-CX-p.ax|0,Y=p.y-CY-p.ay|0;const dn=p.q&&fixed(p.q),s=p.got?ART.bush[0]:dn&&p.s2||p.s;
      if(p.big){const mx=p.x-p.ax+s.width/2;shadow(mx-CX+6,p.y-CY,p.k=='tree'?20:s.width*.46,p.k=='tree'?8:s.width*.16,.25);const hid=P.y<p.y-2&&P.y>p.y-p.ay+14&&Math.abs(P.x-mx)<s.width*.46;p.al=lerp(p.al??1,hid?.42:1,.15);bx.globalAlpha=p.al}
      else if(!['fence','wheat','door'].includes(p.k))shadow(p.x-CX+(p.w>1?16:2),p.y-CY-2,s.width*.4,s.width*.15,.25);
      if(p.k=='wheat'){X+=Math.sin(now/600+p.x*.04+p.y*.03)*1.6|0;const d=Math.hypot(P.x-p.x,P.y-p.y);if(d<20)X+=P.x<p.x?4:-4}if(p.sh>0){p.sh-=.016;X+=rnd(-2,2)|0}
      bx.drawImage(s,X,Y);bx.globalAlpha=1;
      if(p.c&&!p.c.open&&Math.hypot(P.x-p.x,P.y-p.y)<190&&(now/500+p.x)%4<.5){bx.fillStyle='#fff3c0';const u=X+s.width/2|0,v=Y+4;bx.fillRect(u-3,v,7,1);bx.fillRect(u,v-3,1,7)}
      if(p.q){if(p.s==ART.panel&&S.pw[p.q.st]&&now%600<300){bx.fillStyle='#8bff7a';bx.fillRect(X+8,Y+13,16,3)}if(!dn&&now%900<450&&Math.hypot(P.x-p.x,P.y-p.y)<230){const u=X+s.width/2|0;bx.fillStyle='#17131c';bx.fillRect(u-3,Y-13,6,12);bx.fillStyle='#f0a02c';bx.fillRect(u-2,Y-12,4,6);bx.fillRect(u-2,Y-5,4,3)}}})}}
  for(const b of blds){const ins=P.x>b.x*32&&P.x<(b.x+b.w)*32&&P.y>b.y*32&&P.y<(b.y+b.h)*32;b.a=lerp(b.a,ins?0:1,.14);if(b.a>.02)push((b.y+b.h)*32+.5,()=>{bx.globalAlpha=b.a;bx.drawImage(b.roof,b.x*32-4-CX,b.y*32-30-CY);if(b.sign){bx.fillStyle='#2c4f5e';bx.fillRect(b.x*32+62-CX,(b.y+b.h)*32-54-CY,132,22);bx.fillStyle='#17313c';bx.fillRect(b.x*32+62-CX,(b.y+b.h)*32-34-CY,132,2);bx.fillStyle='#ffe9b8';bx.font='bold 17px "Russo One",sans-serif';bx.textAlign='center';bx.textBaseline='middle';bx.fillText(b.sign,b.x*32+128-CX,(b.y+b.h)*32-43-CY)}bx.globalAlpha=1})}
  if(CY<29*32)for(const c of CAVES){const caveA=c.a=lerp(c.a,inCave()&&P.x>c.x*32&&P.x<(c.x+c.w)*32?0:1,.1);if(CX+W<c.x*32||CX>(c.x+c.w)*32)continue;if(caveA>.02)push(28*32,()=>{bx.globalAlpha=caveA;bx.drawImage(c.img,c.x*32-CX,c.y*32-CY);bx.globalAlpha=1});
  push(28*32+1,()=>{const X=c.m*32-CX,Y=28*32-CY;bx.fillStyle=`rgba(14,10,16,${caveA})`;bx.fillRect(X+4,Y-46,88,46);const R=(c,a,b,w,h)=>{bx.fillStyle=c;bx.fillRect(X+a,Y+b,w,h)};R('#17131c',-9,-60,114,14);R('#8a5f38',-8,-59,112,11);R('#b5834f',-8,-59,112,3);for(const a of[-6,90]){R('#17131c',a-1,-48,13,48);R('#6f4a2b',a,-48,11,48);R('#94683c',a,-48,3,48)}})}
  turb.forEach((q,i)=>push(q.y,()=>turbine(q,i,now)));
  for(const f of fires)push(f.y,()=>{const X=f.x-CX,Y=f.y-CY-7;for(let i=0;i<7;i++){const h=8+Math.sin(now/90+i*2.1)*5+(3-Math.abs(i-3))*3;bx.fillStyle=['#ff7a28','#ffb23a','#ffe07a'][i%3];bx.fillRect(X-9+i*3|0,Y-h|0,3,h|0)}});
  push(TRADER.y,()=>man({x:TRADER.x+24,y:TRADER.y,dir:'d',mv:0,an:0,aim:1.57,fl:1},'trader'));
  for(const g of guards)if(!g.gone&&Math.abs(g.x-CX-W/2)<W&&Math.abs(g.y-CY-H/2)<H)g.hp>0?push(g.y,()=>man(g,g.skin,GT[g.k].gun)):push(g.y-12,()=>body(g));
  for(const b of beasts)if(Math.abs(b.x-CX-W/2)<W&&Math.abs(b.y-CY-H/2)<H)b.hp>0?push(b.y,()=>animal(b)):push(b.y-12,()=>body(b));
  for(const b of bags)if(!b.body&&b.items.length)push(b.y,()=>{shadow(b.x-CX,b.y-CY,9);bx.drawImage(ART.bag,b.x-CX-11|0,b.y-CY-18|0)});
  if(S.run&&!P.dead)push(P.y,()=>man(P,P.haz&&P.zone=='rad'?'haz':P.resp&&P.zone=='gas'?'resp':'player',P.cur));
  L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
  // пули, частицы
  bx.lineWidth=2;for(const s of shots){bx.strokeStyle=s.pl?'#ffe9a0':'#ff9a60';bx.beginPath();bx.moveTo(s.x-CX,s.y-CY);bx.lineTo(s.x-CX-s.vx*.022,s.y-CY-s.vy*.022);bx.stroke()}
  for(const g of guards)if(g.k=='leader'&&g.tel>0&&g.hp>0&&g.st=='fight'){bx.strokeStyle=`rgba(255,60,40,${clamp(g.tel,.15,.9)})`;bx.lineWidth=1;bx.beginPath();bx.moveTo(g.x-CX,g.y-13-CY);bx.lineTo(g.x-CX+Math.cos(g.lock)*420,g.y-13-CY+Math.sin(g.lock)*420);bx.stroke()}
  for(const p of parts){bx.globalAlpha=clamp(p.l*2.5,0,1);bx.fillStyle=p.c;bx.fillRect(p.x-CX|0,p.y-p.z-CY|0,p.s,p.s)}bx.globalAlpha=1;
  for(const b of booms){if(b.f!==undefined){const t=Math.min(1,b.f),x=lerp(b.x0,b.x1,t)-CX,y=lerp(b.y0,b.y1,t)-CY;bx.strokeStyle='#ff5040aa';bx.lineWidth=1;bx.beginPath();bx.ellipse(b.x1-CX,b.y1-CY,b.r,b.r*.7,0,0,7);bx.stroke();bx.fillStyle='#17131c';bx.fillRect(x-4|0,y-4-Math.sin(t*3.14)*46|0,8,8);bx.fillStyle=now%200<100?'#ff5040':'#4a5a3c';bx.fillRect(x-3|0,y-3-Math.sin(t*3.14)*46|0,6,6)}else{const t=1-b.l/.5;bx.globalAlpha=1-t;bx.fillStyle='#ffd070';bx.beginPath();bx.arc(b.x-CX,b.y-CY-8,b.r*(.35+t*.65),0,7);bx.fill();bx.fillStyle='#fff4d0';bx.beginPath();bx.arc(b.x-CX,b.y-CY-8,b.r*.45*(1-t),0,7);bx.fill();bx.globalAlpha=1}}
  // газ и радиация
  for(const z of ZONES){if(z.k=='gas'&&S.pw[2])continue;const zx=z.x*32-CX,zy=z.y*32-CY,zw=z.w*32,zh=z.h*32;if(zx>W||zy>H||zx+zw<0||zy+zh<0||z.y<27&&!inCave())continue;const g=z.k=='gas';for(let i=0;i<(g?26:34);i++){const x=zx+(h2(i,71)*zw+now*(.006+h2(i,73)*.01))%zw,y=zy+(h2(i,72)*zh+Math.sin(now/1900+i)*14+zh)%zh;if(g){bx.globalAlpha=.2+.07*Math.sin(now/900+i);bx.drawImage(ART.light('#c8cc4a'),x-90,y-60,180,120)}else{bx.globalAlpha=Math.max(0,Math.sin(now/400+i*2))*.9;bx.fillStyle='#a8ff6a';bx.fillRect(x|0,y-(now/40+i*9)%26|0,2,2)}}bx.globalAlpha=1}
  // облака
  if(!inCave()&&!calm)for(let i=0;i<5;i++){const w=520,X=((i*811+now*.011)%(MW*T+w*2))-w-CX,Y=(i*617%(MH*T))-CY;if(X>-w&&X<W&&Y>-w&&Y<H){bx.globalAlpha=.12*(1-night());bx.drawImage(ART.light('#0a0a20'),X,Y,w,w*.6);bx.globalAlpha=1}}
  // дождь
  if(S.rain>.02&&!inCave()){bx.strokeStyle=`rgba(190,216,232,${.4*S.rain})`;bx.lineWidth=1;bx.beginPath();const n=W*H/1500*S.rain|0;for(let i=0;i<n;i++){const s=h2(i,3),x=(h2(i,1)*W*1.3+now*.12*(1+s)-CX)%W,y=(h2(i,2)*H+now*(.55+s*.3)-CY)%H,X=(x+W)%W,Y=(y+H)%H;bx.moveTo(X,Y);bx.lineTo(X+2,Y+9)}bx.stroke();bx.fillStyle='#d8ecf466';for(let i=0;i<n/7;i++)bx.fillRect(Math.random()*W,Math.random()*H,3,1)}
  // свет
  lx.globalCompositeOperation='source-over';lx.fillStyle=`rgb(${amb.map(v=>v*255|0)})`;lx.fillRect(0,0,W,H);lx.globalCompositeOperation='lighter';const dk=1-Math.max(amb[1],0),n=night();
  const li=(x,y,r,c,a=1)=>{const X=x-CX,Y=y-CY;if(X<-r||Y<-r||X>W+r||Y>H+r)return;lx.globalAlpha=clamp(a,0,1);lx.drawImage(ART.light(c),(X-r)/2,(Y-r)/2,r,r)};
  if(dk>.08){for(const l of lamps){if(l.cave){if(inCave())li(l.x,l.y,l.r*(1+Math.sin(now/130+l.x)*.05),l.c,.9);continue}if(n>.15&&(!l.st||S.pw[l.st-1]))li(l.x,l.y+20,l.r,l.c,n)}
    for(const f of fires)li(f.x,f.y-8,150+Math.sin(now/100)*8,'#ff9a48',dk*1.3);if(powered()&&P.y<900)li(63*T,60,150,'#a0ff90',n);for(const q of SITES)if(q.n=='Печь'&&fixed(q))li(q.x,q.y-14,120,'#ff9a40',dk*1.2);else if(q.n=='Реактор'&&fixed(q))li(q.x,q.y-20,200,'#60d8ff',Math.max(dk,.3));for(const c of conts)if(c.name.startsWith('Контейнер')&&c.items.length)li(c.x,c.y-10,60,'#8aff50',dk);
    if(S.run&&!P.dead){li(P.x,P.y-10,inCave()?120:80,'#b8a888',dk*.9);lx.save();lx.globalAlpha=clamp(dk*1.25,0,1);lx.translate((P.x-CX)/2,(P.y-13-CY)/2);lx.rotate(P.aim);lx.drawImage(ART.cone,-4,-50,130,100);lx.restore()}}
  for(const g of[P,...guards])if(g.fla>0)li(g.x+Math.cos(g.aim)*22,g.y-12,120,'#ffd070',.9);for(const b of booms)if(b.l>0)li(b.x,b.y,240,'#ffb050',b.l*2);
  lx.globalAlpha=1;bx.globalCompositeOperation='multiply';bx.imageSmoothingEnabled=true;bx.drawImage(lit,0,0,W>>1,H>>1,0,0,(W>>1)*2,(H>>1)*2);bx.globalCompositeOperation='source-over';bx.imageSmoothingEnabled=false;
  if(n>.5&&!inCave())for(let i=0;i<16;i++){const X=(h2(i,51)*W*2+Math.sin(now/1700+i)*30-CX%W+W*4)%W,Y=(h2(i,52)*H*2+Math.cos(now/1300+i*2)*22-CY%H+H*4)%H;const tt=at((X+CX)>>5,(Y+CY)>>5);if(tt==FOREST||tt==GRASS){bx.globalAlpha=Math.max(0,Math.sin(now/500+i*3));bx.fillStyle='#e8ff8a';bx.fillRect(X|0,Y|0,2,2);bx.globalAlpha=1}}
  // значки и числа
  bx.textAlign='center';bx.textBaseline='alphabetic';const tx2=(t,x,y,c,z=11)=>{bx.font=`bold ${z}px "PT Sans Narrow",sans-serif`;bx.lineWidth=3;bx.strokeStyle='#17131c';bx.lineJoin='round';bx.strokeText(t,x|0,y|0);bx.fillStyle=c;bx.fillText(t,x|0,y|0)};
  for(const g of guards)if(g.hp>0&&!g.hidden){const X=g.x-CX,Y=g.y-CY-40;if(g.st=='fight')tx2('!',X,Y,'#ff6a50',17);else if(g.st=='search'||g.st=='cover'||g.aw>.12)tx2('?',X,Y,'#ffd070',15);if(g.hp<GT[g.k].hp){bx.fillStyle='#17131c';bx.fillRect(X-13|0,Y+2|0,26,4);bx.fillStyle='#d6493a';bx.fillRect(X-12|0,Y+3|0,24*g.hp/GT[g.k].hp|0,2)}}
  for(const b of beasts)if(b.hp>0&&b.hp<BT[b.k].hp){const X=b.x-CX,Y=b.y-CY-34;bx.fillStyle='#17131c';bx.fillRect(X-13|0,Y|0,26,4);bx.fillStyle=b.pet?'#7fb552':'#d6493a';bx.fillRect(X-12|0,Y+1|0,24*b.hp/BT[b.k].hp|0,2)}
  for(const f of floats){bx.globalAlpha=clamp(f.l*2,0,1);tx2(f.t,f.x-CX,f.y-CY,f.c)}bx.globalAlpha=1;
  if(P.st<99&&S.run&&!P.dead){const X=P.x-CX-12|0,Y=P.y-CY-40|0;bx.fillStyle='#17131c';bx.fillRect(X-1,Y-1,26,4);bx.fillStyle=P.tired?'#d6493a':'#e8dcbc';bx.fillRect(X,Y,24*P.st/100|0,2)}
  cx.imageSmoothingEnabled=false;cx.drawImage(buf,-ox*Z,-oy*Z,W*Z,H*Z)}
let hk='';
function hud(){for(const[i,k]of[['bH','hp'],['bF','food'],['bW','water']])$(i).style.transform=`scaleX(${clamp(P[k]/100,0,1)})`;$('hurt').style.opacity=Math.max(P.hurt*.8,P.hp<25?.45:0);const m=((S.t*24+6)%24),k=`День ${S.day}, ${String(m|0).padStart(2,'0')}:${String((m%1*6|0)*10).padStart(2,'0')}`;if(k!=hk){$('clock').textContent=hk=k}const p=$('prompt'),s=near&&!S.ui?(touch?'':'E · ')+near.s:'';if(p.dataset.s!=s){p.dataset.s=s;p.textContent=s;p.hidden=!s}}

// ===== Управление =====
const TL={x:0,y:0},TR={x:0,y:0,on:false};
addEventListener('keydown',e=>{if(!S.run)return;if(['Tab','Space','ArrowUp','ArrowDown'].includes(e.code)&&!S.ui)e.preventDefault();if(e.repeat)return;
  if(S.ui&&S.ui!='dead'){if(['Escape','KeyE','Tab','KeyI','KeyM'].includes(e.code)){e.preventDefault();if(S.ui=='loot'&&e.code=='KeyE'&&$('all'))$('all').click();else ui(null)}return}if(S.ui||S.credits)return;
  keys[e.code]=true;if(e.code=='KeyE'||e.code=='KeyF')use();if(e.code=='KeyR')reload();if(e.code=='KeyH')heal();if(e.code=='Tab'||e.code=='KeyI')ui('inv');if(e.code=='KeyM')ui('map');if(/^Digit[1-7]$/.test(e.code)){const w=weapons()[+e.code[5]-1];w&&equip(w)}});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;M.d=false;save()});document.addEventListener('visibilitychange',()=>document.hidden&&save());
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{if(!S.run||S.ui)return;const w=weapons(),i=w.indexOf(P.cur);equip(w[(i+(e.deltaY>0?1:w.length-1))%w.length])},{passive:true});
const ids={};
function stick(el,o,e,id){const r=52,q=VIEW.at(e),dx=q.x-id.x,dy=q.y-id.y,l=Math.hypot(dx,dy)||1,m=Math.min(1,l/r);o.x=dx/l*m;o.y=dy/l*m;el.firstElementChild.style.transform=`translate(${o.x*r}px,${o.y*r}px)`}
function place(){for(const e of['sL','sR'])$(e).style.cssText=''}
cv.addEventListener('pointerdown',e=>{if(!S.run||S.ui)return;audio();const q=VIEW.at(e);if(e.pointerType=='mouse'){M.used=1;M.x=q.x;M.y=q.y;if(e.button==0){M.d=M.p=true}cv.focus();return}
  M.used=0;$('touch').hidden=false;const L=q.x<VIEW.w/2;if(Object.values(ids).some(i=>i.L==L))return;const el=$(L?'sL':'sR');cv.setPointerCapture(e.pointerId);ids[e.pointerId]={L,x:q.x,y:q.y};el.style.cssText=`left:${q.x-56}px;top:${q.y-56}px;right:auto;bottom:auto`;if(!L)TR.t=performance.now()});
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){const q=VIEW.at(e);M.x=q.x;M.y=q.y;M.used=1;return}const id=ids[e.pointerId];if(!id)return;const o=id.L?TL:TR;stick($(id.L?'sL':'sR'),o,e,id);if(!id.L)TR.on=Math.hypot(TR.x,TR.y)>.2});
function upP(e){if(e.pointerType=='mouse'){M.d=false;return}const id=ids[e.pointerId];if(!id)return;delete ids[e.pointerId];const o=id.L?TL:TR;if(!id.L){if(!TR.on&&performance.now()-TR.t<260){let b=null,m=260;for(const q of[...guards,...beasts])if(q.hp>0&&!q.pet&&!q.hidden&&dist(q,P)<m&&(q.k in GT||BT[q.k].ag)){m=dist(q,P);b=q}if(b)P.aim=Math.atan2(b.y-P.y,b.x-P.x);attack()}TR.on=false}o.x=o.y=0;$(id.L?'sL':'sR').firstElementChild.style.transform='';place()}
addEventListener('pointerup',upP);addEventListener('pointercancel',upP);
$('tE').onclick=use;$('tR').onclick=reload;$('tH').onclick=heal;$('prompt').onclick=use;$('oI').onclick=()=>ui('inv');$('oM').onclick=()=>ui('map');$('oS').onclick=()=>{mute=!mute;$('oS').textContent=mute?'Без звука':'Звук'};
$('modal').addEventListener('click',e=>{if(e.target.closest('[data-x]')||e.target==$('modal')&&S.ui!='dead')ui(null)});

// ===== Запуск =====
// на Android просим полный экран и горизонтальную ориентацию; где нельзя, остаётся поворот через CSS
function full(){if(!touch||!/Android/i.test(navigator.userAgent))return;try{Promise.resolve(document.documentElement.requestFullscreen({navigationUI:'hide'})).then(()=>screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}}
function begin(d){audio();full();if(d)load(d);S.run=true;$('title').hidden=true;$('hud').hidden=false;if(touch){$('touch').hidden=false;place()}hot();quest();cam.init=0;cv.focus();if(!d)setTimeout(()=>toast('Ищи еду, воду и оружие'),500)}
// заранее рисуем по одному соседнему куску земли за кадр, чтобы не было рывков
function ahead(){for(let y=(cam.y>>8)-1;y<=((cam.y+H)>>8)+1;y++)for(let x=(cam.x>>8)-1;x<=((cam.x+W)>>8)+1;x++)if(x>=0&&y>=0&&x<CW&&y<CH&&!chunks.has(y*100+x)){chunk(x,y);return}}
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(S.run&&!S.ui&&!S.credits){update(dt)}else if(!S.run)ambient(dt);
  render(now);if(S.run)hud();ahead();requestAnimationFrame(frame)}
function boot(hot0){sprites();wallSprites();genWorld();S.fix=SITES.map(()=>({}));for(const c of CAVES){c.img=paint(c.x*T,c.y*T,c.w*T,c.h*T,true);const x=c.img.getContext('2d');x.globalCompositeOperation='destination-in';x.fillRect(0,0,c.w*T,(28-c.y)*T)}
  P=newP();populate();size();for(const[i,k]of[['iH','heart'],['iF','meat'],['iW','water']])$(i).getContext('2d').drawImage(ART.ic[k],0,0);
  const d=norm(hot0)||read();if(d){$('go').textContent='Продолжить';$('fresh').hidden=false}$('go').onclick=()=>begin(d);let sure=0;$('fresh').onclick=()=>{if(!sure){sure=1;$('fresh').textContent='Стереть сохранение?';return}try{localStorage.removeItem(KEY)}catch(e){}begin(null)};
  requestAnimationFrame(frame)}
globalThis.demo={S,get P(){return P},get guards(){return guards},get beasts(){return beasts},conts,add,use,death,update,power,begin};
const hot1=window.claude?.hot;hot1?.snapshot?.(()=>S.run?data():{});hot1?.ready?hot1.ready(boot):boot(hot1?.data);
}
