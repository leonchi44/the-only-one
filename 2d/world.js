'use strict';
// ===== Типы земли =====
const GRASS=0,FOREST=1,SAND=2,ROCK=3,WATER=4,ROAD=5,FLOOR=6,CAVE=7,YARD=8,FIELD=9,WALL=10,DEAD=11;
const ty=new Uint8Array(MW*MH),solid=new Uint8Array(MW*MH),opaque=new Uint8Array(MW*MH),wallSt=new Uint8Array(MW*MH),floorSt=new Uint8Array(MW*MH),busy=new Uint8Array(MW*MH);
const I=(x,y)=>y*MW+x, inM=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
const at=(x,y)=>inM(x,y)?ty[y*MW+x]:WALL;
const props=Array.from({length:MW*MH},()=>null); // объекты по клеткам
const conts=[],nodes=[],picks=[],lamps=[],fires=[],blds=[],turb=[];
const GATE={x:59,y:4,w:8}, TENT={x:22,y:54}, TRADER={x:57*T,y:58*T+10}, ST={x:88,y:72,w:28,h:21};
let base=null; // рельеф без построек, для карты

function prop(k,x,y,s,o={}){const q={k,x:x*T+16+(o.dx||0),y:y*T+28+(o.dy||0),s,tx:x,ty:y,ax:o.ax??s.width/2,ay:o.ay??s.height-2,...o};
  (props[I(x,y)]=props[I(x,y)]||[]).push(q);busy[I(x,y)]=1;
  if(o.solid){for(let i=0;i<(o.w||1);i++){solid[I(x+i,y)]=o.solid;busy[I(x+i,y)]=1;if(o.opaque)opaque[I(x+i,y)]=o.solid}}
  return q}
// ===== Лут: [предмет, мин, макс, шанс] =====
const LOOT={
 shop:[['can',1,2,.65],['water',1,2,.65],['soda',1,2,.4],['bandage',1,2,.3],['cloth',1,2,.2]],
 camp:[['can',1,2,.5],['water',1,1,.45],['bandage',1,2,.45],['a9',4,9,.35],['cloth',1,3,.4],['a12',2,4,.2]],
 junk:[['scrap',2,5,1],['cloth',1,2,.35],['wire',1,1,.22],['iron',1,2,.2],['copper',1,2,.18],['soda',1,1,.12]],
 mine:[['coal',1,4,.6],['iron',1,3,.45],['copper',1,3,.4],['bandage',1,1,.25],['scrap',1,3,.4]],
 lab:[['elec',1,2,.6],['alum',1,3,.4],['wire',1,2,.35],['medkit',1,1,.22],['titan',1,2,.15],['mushroom',1,3,.35]],
 station:[['elec',1,1,.4],['wire',1,2,.45],['a9',6,12,.5],['a762',8,16,.35],['a12',2,5,.3],['can',1,1,.35],['bandage',1,1,.35]]};
function cont(name,x,y,s,tab,extra=[],o={}){const id=conts.length,items=[];
  LOOT[tab].forEach(([it,a,b,p],i)=>{if(h2(id,i,91)<p)items.push({id:it,n:a+Math.floor(h2(id,i,92)*(b-a+1))})});
  extra.forEach(([it,n])=>{const e=items.find(q=>q.id==it);e?e.n+=n:items.push({id:it,n})});
  const c={id,name,items,open:false};conts.push(c);
  const p=prop('cont',x,y,s,{solid:2,opaque:o.op??1,...o});p.c=c;c.x=p.x+((o.w||1)-1)*16;c.y=p.y;return c}

function bld(x,y,w,h,st,doors,roof=true,inner=[]){
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){ty[I(i,j)]=FLOOR;floorSt[I(i,j)]=st;busy[I(i,j)]=1;
    if(i==x||j==y||i==x+w-1||j==y+h-1||inner.some(([a,b])=>a==i&&b==j)){wallSt[I(i,j)]=st;solid[I(i,j)]=1;opaque[I(i,j)]=1}}
  for(const[a,b]of doors){wallSt[I(a,b)]=0;solid[I(a,b)]=0;opaque[I(a,b)]=0}
  const b={x,y,w,h,st,a:1,roof:null};if(roof){b.roof=roofArt(w,h,st);blds.push(b)}return b}

function road(pts,w=1.15){for(let k=1;k<pts.length;k++){const[a,b]=pts[k-1],[c,d]=pts[k],n=Math.hypot(c-a,d-b)*3;
  for(let i=0;i<=n;i++){const px=lerp(a,c,i/n),py=lerp(b,d,i/n);for(let j=-2;j<=2;j++)for(let q=-2;q<=2;q++){const X=Math.round(px+q),Y=Math.round(py+j);if(Math.hypot(X-px,Y-py)<w&&inM(X,Y)&&![WALL,WATER,FLOOR,CAVE].includes(at(X,Y))){ty[I(X,Y)]=ROAD;busy[I(X,Y)]=1}}}}}
const rect=(x,y,w,h,t)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){ty[I(i,j)]=t;busy[I(i,j)]=1;solid[I(i,j)]=opaque[I(i,j)]=0}};
const keep=(x,y,r)=>{for(let j=y-r;j<=y+r;j++)for(let i=x-r;i<=x+r;i++)if(inM(i,j))busy[I(i,j)]=1};

function genWorld(){
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const n=nz(x*6,y*6)-.5,m=nz(x*6+200,y*6+77)-.5;let t=GRASS;
    if(y<37+n*22&&x<84)t=FOREST;
    if(x>85+n*18&&x<124+m*14&&y>30&&y<66+m*14)t=SAND;
    if(x>66+n*14&&x<126+n*14&&y>97+m*12)t=FOREST;
    if(x>123+m*12&&(y>26&&y<58+n*12||y>89+n*10))t=DEAD;
    if(x>84+n*10&&y<27+(x<92||x>103?m*7:0))t=ROCK;
    for(const[a,b,c,d]of[[55,75,14,9],[36,87,6,4],[74,88,6,4],[156,72,7,5]])if(((x-a)/c)**2+((y-b)/d)**2<1+n*1.1)t=WATER;
    if(x<17&&y>62&&y<84&&x>4||x>26&&x<44&&y>58&&y<68)t=t==GRASS?FIELD:t;
    if(x<2||x>=MW-2||y<4||y>=MH-2)t=WALL;
    ty[I(x,y)]=t}
  base=ty.slice();
  // дороги
  road([[4,51],[34,51],[62,53],[84,50],[96,47]]);road([[62,53],[63,30],[63,4]]);road([[84,50],[86,64],[92,82],[100,82]]);road([[84,50],[92,38],[98,31]]);road([[34,51],[31,36],[30,25]],.8);newRoads();
  // ворота: площадка
  rect(56,4,14,7,YARD);
  // шахта
  const cave=(a,b,c,d)=>{for(let y=9;y<28;y++)for(let x=83;x<173;x++)if(((x-a)/c)**2+((y-b)/d)**2<1)ty[I(x,y)]=CAVE};
  for(let y=20;y<28;y++)for(let x=97;x<=99;x++)ty[I(x,y)]=CAVE;
  cave(98,16,7,4.5);cave(109,19,5,3.6);cave(90,14,4,3);cave(103,18,4,1.6);cave(93,16,3,1.6);newCaves(cave);
  rect(92,28,13,6,YARD);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const t=ty[I(x,y)];if(t==ROCK||t==WALL){solid[I(x,y)]=opaque[I(x,y)]=1}if(t==WATER)solid[I(x,y)]=1;if(t==CAVE)busy[I(x,y)]=1}

  // ---- лагерь игрока
  keep(TENT.x,TENT.y,3);prop('tent',TENT.x,TENT.y,ART.tent,{solid:2,opaque:1,ay:58});fires.push({x:(TENT.x+3)*T-2,y:(TENT.y+1)*T+21});prop('fire',TENT.x+2,TENT.y+1,ART.fire,{dx:14,dy:-8});
  // ---- магазин
  rect(32,42,12,9,YARD);bld(34,42,8,6,1,[[37,47]]).sign='МАГАЗИН';
  cont('Полка',35,43,ART.shelf,'shop');cont('Полка',36,43,ART.shelf,'shop',[['wire',1]]);cont('Холодильник',38,43,ART.fridge,'shop',[['water',2]]);cont('Холодильник',39,43,ART.fridge,'shop',[['can',1]]);
  cont('Касса',40,45,ART.crate,'shop',[['pistol',1],['a9',16]]);cont('Машина',42,49,ART.car[1],'junk',[['bandage',1]],{w:2,ax:20});lamps.push(lampAt(33,48));
  // ---- лесной лагерь
  keep(30,22,5);rect(28,20,5,4,FIELD);prop('tent2',28,20,ART.tent2,{solid:2,opaque:1,ay:58});prop('tent2',33,21,ART.tent2,{solid:2,opaque:1,ay:58});prop('fire',30,23,ART.fire);fires.push({x:30*T+16,y:23*T+29});
  cont('Ящик охотника',31,19,ART.chest,'camp',[['shotgun',1],['a12',8]]);cont('Ящик',27,23,ART.crate,'camp',[['axe',1]]);cont('Ящик',34,24,ART.crate,'camp');
  // ---- второй лагерь, у пустыни
  keep(80,42,3);prop('tent2',79,41,ART.tent2,{solid:2,opaque:1,ay:58});cont('Ящик',82,42,ART.crate,'camp',[['water',1]]);cont('Рюкзак',80,44,ART.bag,'camp',[],{op:0});
  // ---- торговец
  keep(57,57,3);prop('stall',56,57,ART.stall,{solid:1,opaque:1,w:2,ax:22,ay:56});lamps.push(lampAt(60,57));
  // ---- свалка
  fence(92,40,18,14,[[92,46],[92,47],[92,48]]);let k=0;
  for(const[x,y]of[[95,42],[98,43],[102,42],[106,43],[96,51],[100,50],[104,51],[107,48],[99,46]])cont('Куча хлама',x,y,ART.junk[k++%3],'junk',k==4?[['blade',1]]:k==7?[['wire',2]]:[]);
  cont('Ржавая машина',102,46,ART.car[0],'junk',[['wire',1]],{w:2,ax:20});cont('Ржавая машина',94,48,ART.car[1],'junk',[['scrap',3]],{w:2,ax:20});prop('barrel',108,51,ART.barrel[0],{solid:2,opaque:1});prop('barrel',97,49,ART.barrel[2],{solid:2,opaque:1});
  // ---- шахта: двор и руда
  cont('Ящик шахтёра',94,29,ART.crate,'mine',[['pick',1]]);cont('Вагонетка',102,30,ART.cart,'mine',[['blade',1]]);lamps.push(lampAt(95,32));lamps.push(lampAt(101,28));
  cont('Ящик',92,15,ART.crate,'mine');cont('Ящик',111,20,ART.chest,'mine',[['a9',8],['medkit',1]]);
  for(const[o,x,y]of[['coal',94,18],['iron',96,13],['iron',101,13],['copper',103,16],['titan',106,17],['titan',112,18],['gold',109,22],['copper',88,13],['tin',90,12],['iron',89,16],['coal',101,19]])node(o,x,y);
  for(const[x,y]of[[97,18],[91,16],[108,18]])lamps.push({x:x*T,y:y*T,r:90,c:'#ff9a40',cave:1});
  // ---- исследовательский корпус
  rect(74,62,16,12,YARD);const inn=[];for(let y=65;y<71;y++)if(y!=68)inn.push([82,y]);bld(76,63,12,8,2,[[79,70],[80,70]],true,inn);
  cont('Шкаф',77,64,ART.locker,'lab',[['elec',2]]);cont('Шкаф',78,64,ART.locker,'lab');cont('Шкаф',80,64,ART.locker,'lab',[['medkit',1]]);prop('desk',77,67,ART.desk,{solid:1});prop('desk',78,67,ART.desk,{solid:1});
  cont('Сейф',85,64,ART.locker,'lab',[['rifle',1],['a762',30]]);cont('Сундук',86,66,ART.chest,'lab',[['vest',1]]);cont('Шкаф',83,64,ART.locker,'lab',[['wire',2],['elec',1]]);prop('desk',84,69,ART.desk,{solid:1});prop('desk',85,69,ART.desk,{solid:1});
  lamps.push(lampAt(75,71));lamps.push(lampAt(89,71));
  for(const[o,x,y]of[['alum',73,61],['tin',72,63],['iron',75,60],['alum',90,62],['copper',74,76],['tin',79,77]])node(o,x,y);
  // ---- ветряная станция
  rect(ST.x+1,ST.y+1,ST.w-2,ST.h-2,YARD);fence(ST.x,ST.y,ST.w,ST.h,[[88,81],[88,82],[88,83],[101,72],[102,72],[103,72]]);
  bld(99,78,9,7,3,[[103,84]]);lock(103,84);
  const pp=prop('site',103,79,ART.panel,{solid:1});cont('Шкаф',100,79,ART.locker,'station',[['elec',1],['wire',1]]);cont('Сейф',106,79,ART.locker,'station',[['sniper',1],['a762',10]]);cont('Ящик',106,82,ART.crate,'station',[['medkit',1]]);
  for(const[x,y]of[[94,76],[111,76],[95,89]]){solid[I(x,y)]=opaque[I(x,y)]=2;busy[I(x,y)]=1;turb.push({x:x*T+16,y:y*T+26,a:h2(x,y)*6});site(0,'Ветряк',{blade:1,wire:2},{x:x*T+16,y:y*T+26})}site(0,'Пульт станции',{elec:4},pp);
  cont('Ящик',91,87,ART.crate,'station',[['blade',1]]);cont('Ящик',113,80,ART.chest,'station',[['a9',10]]);cont('Ящик',109,89,ART.crate,'station',[['wire',1]]);
  for(const[x,y]of[[92,80],[92,84],[100,75],[104,75],[97,86],[106,87],[112,85],[110,81]])prop('bags',x,y,ART.bags,{solid:1,opaque:1});
  for(const[x,y,c]of[[97,79,0],[97,80,1],[109,78,2],[112,90,1],[100,90,0],[101,90,2]])prop('barrel',x,y,ART.barrel[c],{solid:2,opaque:1});
  for(const[x,y]of[[90,74],[113,74],[90,90],[113,88],[98,85]])lamps.push(lampAt(x,y,1));
  // старые постройки возле станции
  ruin(80,79,6,6);ruin(103,68,5,4);cont('Обломки',82,81,ART.junk[1],'junk');cont('Старый шкаф',84,81,ART.locker,'camp');
  // ---- охрана ворот
  for(const[x,y]of[[57,9],[61,9],[64,9],[68,9],[59,7],[67,7]])prop('bags',x,y,ART.bags,{solid:1,opaque:1});lamps.push(lampAt(57,5));lamps.push(lampAt(68,5));cont('Ящик',56,6,ART.crate,'station',[['a762',12]]);
  prop('sign',65,14,ART.sign,{solid:2});
  newPlaces();

  // ---- природа
  for(let y=5;y<MH-2;y++)for(let x=2;x<MW-2;x++){const i=I(x,y);if(busy[i]||solid[i])continue;const r=h2(x,y,5),t=ty[i],d=nz(x*14,y*14),v=h2(x,y,6),dx=(h2(x,y,7)-.5)*12;
    const near=(a)=>[[0,1],[1,0],[-1,0],[0,-1]].some(([p,q])=>at(x+p,y+q)==a);
    if(t==FOREST){if(r<.1+d*.17)v<.6?prop('tree',x,y,ART.pine[v*50%3|0],{solid:2,opaque:1,dx,big:1,ay:92}):prop('tree',x,y,ART.oak[v*50%3|0],{solid:2,opaque:1,dx,big:1,ay:82});
      else if(r<.32)bush(x,y,v,dx);else if(r<.345)pick('mushroom',x,y,ART.shroom);else if(r<.37)prop('rock',x,y,ART.rock[v*3|0],{solid:2,opaque:1})}
    else if(t==GRASS){if(r<.018+(d>.62?.09:0))prop('tree',x,y,ART.oak[v*3|0],{solid:2,opaque:1,dx,big:1,ay:82});else if(r<.06)bush(x,y,v,dx);else if(r<.068)prop('rock',x,y,ART.rock[v*3|0],{solid:2,opaque:1})}
    else if(t==SAND){if(r<.022)prop('cactus',x,y,ART.cactus[v*2|0],{solid:2,opaque:1,dx});else if(r<.036)prop('rock',x,y,ART.rock[v*3|0],{solid:2,opaque:1});else if(r<.05)prop('bush',x,y,ART.dry,{dx});else if(r<.056)prop('bones',x,y,ART.bones,{dx});else if(r<.063)prop('tree',x,y,ART.dead[v*2|0],{solid:2,opaque:1,big:1,ay:61})}
    else if(t==DEAD){if(r<.045)prop('tree',x,y,ART.dead[v*2|0],{solid:2,opaque:1,dx,big:1,ay:61});else if(r<.075)prop('bush',x,y,ART.dry,{dx});else if(r<.1)prop('rock',x,y,ART.rock[v*3|0],{solid:2,opaque:1});else if(r<.105)prop('bones',x,y,ART.bones,{dx});else if(r<.115)pick('mushroom',x,y,ART.shroom)}
    else if(t==FIELD&&(x+y*3)%7&&h2(x,y,3)<.86)prop('wheat',x,y,ART.wheat[v*2|0],{sway:1,dy:3})}
  // стартовая точка свободна
}
function lampAt(x,y,st){const p=prop('lamp',x,y,ART.lamp,{solid:2,ay:60});return{x:p.x,y:p.y-48,r:130,c:'#ffd890',st}}
function bush(x,y,v,dx){v>.72?pick('berries',x,y,ART.bush[1],dx):prop('bush',x,y,ART.bush[v>.4?0:2],{dx,hide:1})}
function pick(id,x,y,s,dx=0){const p=prop('pick',x,y,s,{dx,hide:id=='berries'});p.id=picks.length;p.item=id;picks.push(p)}
function node(o,x,y){const p=prop('node',x,y,ART.ore[o][h2(x,y)*2|0],{solid:2,opaque:1});p.ore=o;p.hp=4;p.id=nodes.length;nodes.push(p)}
function fence(x,y,w,h,gaps){const g=(a,b)=>gaps.some(q=>q[0]==a&&q[1]==b);
  for(let i=x;i<x+w;i++)for(const j of[y,y+h-1])if(!g(i,j))prop('fence',i,j,ART.fenceH,{solid:1,ay:30});
  for(let j=y+1;j<y+h-1;j++)for(const i of[x,x+w-1])if(!g(i,j))prop('fence',i,j,ART.fenceV,{solid:1,ay:44})}
function ruin(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const e=i==x||j==y||i==x+w-1||j==y+h-1;busy[I(i,j)]=1;ty[I(i,j)]=FLOOR;floorSt[I(i,j)]=4;if(e&&h2(i,j,3)<.62){wallSt[I(i,j)]=4;solid[I(i,j)]=opaque[I(i,j)]=1}}}

// ===== Стены и крыши =====
const WS={1:{cap:'#d9c9a4',cd:'#a8966f',f:['#c9b58c','#b8a27a'],b:'#3f7a94',win:'#22333d'},2:{cap:'#e4ebea',cd:'#a5b5b6',f:['#cfdbda','#bccbca'],b:'#3f9a8c',win:'#1f4a4a'},3:{cap:'#a6aaa8',cd:'#73797a',f:['#8f9594','#7d8483'],b:'#e08a2c',win:'#2a3338'},4:{cap:'#9a6a52',cd:'#6c4636',f:['#85543f','#6f4433'],b:'#6f4433',win:'#2a1f1c'}};
const wallArt={};
function wallSprites(){for(const s in WS){const w=WS[s];wallArt[s]=[0,1,2].map(v=>spr(32,58,p=>{
  p(w.cap,0,0,32,32);p(w.cd,0,0,32,1);p(w.cd,0,30,32,2);for(let i=0;i<14;i++)p(w.cd,h2(i,v,s*5)*31|0,h2(i,v,s*7)*29|0,2,1);
  p(w.f[0],0,32,32,26);
  if(s==4)for(let y=0;y<6;y++)for(let x=0;x<5;x++){p(w.f[(x+y)%2],x*8-(y%2)*4,32+y*4,7,3)}else{for(let i=0;i<12;i++)p(w.f[1],h2(i,v,s*9)*28|0,33+h2(i,v,s*3)*23|0,4,1);p(w.b,0,50,32,3)}
  p('#0004',0,55,32,3);p('#fff3',0,32,32,1);
  if(v==1&&s!=4){p('#0006',7,35,18,14);p(w.win,8,36,16,12);p('#7fb0b8',9,37,5,4);p('#7fb0b8',17,42,3,5);p(w.cap,15,36,2,12)}
  if(v==2){p('#0003',10,36,2,9);p('#0003',12,42,5,2);p('#5d7a44',22,44,6,5)}},false))}}
function roofArt(w,h,s){const W=w*T+8,H=h*T+4,c=cnv(W,H),x=c.getContext('2d'),R=(q,a,b,k,l)=>{x.fillStyle=q;x.fillRect(a,b,k,l)};
  const C={1:['#7d3f34','#93503f','#64302a','#ab6a52'],2:['#8fa3a3','#a4b7b6','#758989','#c4d4d2'],3:['#5b6467','#6b7578','#495154','#89949a'],5:['#4a4246','#5a5055','#383136','#7a6e72'],6:['#b9b8a8','#cbcaba','#9a9989','#e6e5d6'],7:['#6b4a32','#7d5a3e','#523724','#9a7350']}[s];
  R(C[0],0,0,W,H);
  if(s==1||s==7){for(let y=0;y<H;y+=8)for(let i=-1;i<W/12;i++){const a=i*12+(y/8%2)*6;R(h2(i,y,s)>.5?C[1]:C[0],a,y,11,7);R(C[2],a,y+6,12,2);R(C[3],a+1,y,6,1)}R(C[2],0,H/2-2,W,5);R(C[3],0,H/2-2,W,1)}
  else{for(let y=0;y<H;y+=32)for(let X=0;X<W;X+=32){R(h2(X,y,s)>.5?C[1]:C[0],X,y,31,31);R(C[2],X+31,y,1,32);R(C[2],X,y+31,32,1);R(C[3],X,y,31,1)}
    for(const[a,b]of[[.2,.25],[.62,.5]]){const X=W*a|0,Y=H*b|0;R('#0005',X+4,Y+6,46,32);R('#aeb8b8',X,Y,44,28);R('#dfe6e4',X,Y,44,3);R('#6f7b7d',X,Y+24,44,8);for(let i=0;i<5;i++)R('#6f7b7d',X+5+i*7,Y+7,4,13)}}
  for(let i=0;i<w*h*2;i++){const X=h2(i,s,61)*W|0,Y=h2(i,s,62)*H|0;R(['#0003','#4f6b3a99','#ffffff14'][i%3],X,Y,3+h2(i,1)*9|0,2+h2(i,2)*4|0)}
  R(C[2],0,0,W,2);R(C[2],0,0,3,H);R(C[2],W-3,0,3,H);R(C[3],0,H-7,W,3);R('#0007',0,H-4,W,4);
  if(s==3||s==5){x.fillStyle='#1c1a2055';x.beginPath();x.ellipse(W*.8,H*.25,20,12,0,0,7);x.fill()}
  return c}

// ===== Земля: рисуем попиксельно, края неровные =====
const PAL={[GRASS]:['#4c7434','#58823a','#658f41','#739b49','#86a852'],[FOREST]:['#2c4d2e','#345935','#3e663c','#4a7343','#5a8049'],[SAND]:['#b48f56','#c19c61','#cda96d','#d8b67b','#e4c78f'],[ROCK]:['#6b655f','#77716a','#837c74','#91897f','#a0988c'],
 [WATER]:['#235a74','#2a6782','#317490','#3b829c','#4a92a8'],[ROAD]:['#5b5550','#66605a','#716a63','#7c756c','#878074'],[CAVE]:['#3b3436','#443c3d','#4d4444','#574d4b','#625754'],[YARD]:['#7b7365','#867d6e','#918878','#9b9281','#a79e8d'],[DEAD]:['#5d5a3a','#6a6540','#767048','#827a50','#908659'],[FIELD]:['#6b4d30','#775637','#83603e','#8f6a45','#9a764f'],[WALL]:['#7d8285','#868b8d','#8f9496','#989d9e','#a1a6a6']};
for(const k in PAL)PAL[k]=PAL[k].map(rgb);
const FACE=['#3f3a3b','#4c4645','#5a534f','#69615b'].map(rgb),FL={1:['#a4774b','#8f6540','#b58757'],2:['#b9c6c4','#a6b4b3','#cbd7d5'],3:['#767d7f','#696f71','#838b8d'],4:['#7a6a58','#6b5c4c','#8a7a66']};for(const k in FL)FL[k]=FL[k].map(rgb);
function paint(ox,oy,w,h,cover){const c=cnv(w,h),x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
  const tp=(a,b)=>{const t=at(a>>5,b>>5);return cover&&t==CAVE?ROCK:t};
  for(let y=0,i=0;y<h;y++)for(let X=0;X<w;X++,i+=4){const gx=ox+X,gy=oy+y,raw=tp(gx,gy);
    const jx=(nz(gx*3,gy*3)-.5)*34|0,jy=(nz(gx*3+170,gy*3+90)-.5)*34|0;let t=tp(gx+jx,gy+jy);
    if(raw==FLOOR||raw==WALL)t=raw;else if(t==FLOOR||t==WALL)t=raw;
    const v=clamp((nz(gx*2+t*40,gy*2)*.55+nz(gx*8+31,gy*8+t*9)*.45-.5)*1.9+.5,0,.999);let q;
    if(t==FLOOR){const s=floorSt[I(gx>>5,gy>>5)]||4,F=FL[s];if(s==1)q=gy%8==0||(gx+(gy>>3)*13)%40==0?F[1]:h2(gx>>4,gy>>3)>.5?F[0]:F[2];else q=gx%32==0||gy%32==0?F[1]:h2(gx>>5,gy>>5,s)>.5?F[0]:F[2];if(v>.86)q=F[1]}
    else if(t==WALL){if(oy+y>=32&&gy<128&&gx>=64&&gx<(MW-2)*32){const f=PAL[WALL];q=gx%64<3?FACE[0]:gy<38?f[4]:gy>118?FACE[1]:f[clamp((v*3|0)-(nz(gx*6,gy>>2)>.62?1:0),0,4)];if(gx%64==3)q=f[4];if(gy>100&&v>.7)q=FACE[3]}else q=PAL[WALL][gx%32==0||gy%32==0?0:1+v*4|0]}
    else if(t==ROCK){const lo=tp(gx+jx,gy+jy+28);if(lo!=ROCK&&lo!=WALL){const e=nz(gx*7,gy*2);q=FACE[clamp(e*5.5-1|0,0,3)];if(tp(gx+jx,gy+jy+24)==ROCK)q=PAL[ROCK][4]}else q=PAL[ROCK][v*5|0]}
    else if(t==WATER){if(tp(gx+jx,gy+jy-6)!=WATER)q=[86,64,44];else if(tp(gx+jx,gy+jy-10)!=WATER||tp(gx+jx+5,gy+jy)!=WATER||tp(gx+jx-5,gy+jy)!=WATER||tp(gx+jx,gy+jy+5)!=WATER)q=[142,198,200];else{const sh=[[0,-34],[34,0],[-34,0],[0,30]].some(([a,b])=>tp(gx+jx+a,gy+jy+b)!=WATER);q=PAL[WATER][sh?Math.min(4,2+v*3|0):v*4|0]}}
    else if(t==FIELD){q=PAL[FIELD][gy%8<2?0:1+v*4|0]}
    else{q=PAL[t][v*5|0];if(t==ROAD){const n=nz(gx*5+90,gy*5);if(n>.485&&n<.5)q=PAL[ROAD][0]}
      if(t==YARD&&(v>.93||nz(gx*5+9,gy*5)>.492&&nz(gx*5+9,gy*5)<.503))q=PAL[YARD][0]}
    d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}
  x.putImageData(im,0,0);
  // мелочи на земле
  const X0=ox>>5,Y0=oy>>5;
  for(let Y=Y0;Y<Y0+h/32;Y++)for(let U=X0;U<X0+w/32;U++){const t=tp(U*32,Y*32),px=U*32-ox,py=Y*32-oy;for(let k=0;k<4;k++){const r=h2(U,Y,70+k),a=px+h2(U,Y,80+k)*28|0,b=py+h2(U,Y,90+k)*26|0,P=(c,q,z,m,n)=>{x.fillStyle=c;x.fillRect(a+q,b+z,m,n)};
    if(t==GRASS){if(r<.34)x.drawImage(ART.tuft[r*40%4|0],a-4,b-6);else if(r<.42){const c=['#f0e6c0','#e8c04a','#d87a8a','#a8b8e8'][r*300%4|0];P('#4c7434',1,2,1,4);P(c,0,0,3,3);P('#fff6',1,0,1,1)}}
    else if(t==FOREST){if(r<.22)x.drawImage(ART.tuft[r*40%4|0],a-4,b-6);else if(r<.45){P(['#6d5a34','#8a6a3a','#54452c'][r*90%3|0],0,0,3,2)}}
    else if(t==DEAD){if(r<.14){P('#8f8550',0,0,1,6);P('#a89a60',2,-2,1,8);P('#8f8550',4,1,1,5)}else if(r<.22){P('#4d4a32',0,0,5,2)}}
    else if(t==SAND){if(r<.16){P('#a5824c',0,1,9,1);P('#eed6a4',1,2,8,1)}else if(r<.22){P('#8d7656',0,0,4,3);P('#b8a07a',0,0,3,1)}}
    else if(t==CAVE||t==YARD||t==ROAD||t==ROCK){if(r<.13){P('#0004',0,2,5,2);P(t==CAVE?'#6d625e':'#a39a8c',0,0,4,3);P('#fff3',0,0,3,1)}else if(r<.16&&t!=ROCK&&t!=CAVE)x.drawImage(ART.tuft[1],a-4,b-6)}}}
  return c}
const chunks=new Map();
function chunk(cx,cy){const k=cy*100+cx;let c=chunks.get(k);if(c)chunks.delete(k);else{c=paint(cx*256,cy*256,256,256,false);if(chunks.size>150)chunks.delete(chunks.keys().next().value)}chunks.set(k,c);return c}
const CW=Math.ceil(MW/8),CH=Math.ceil(MH/8);

// ===== Столкновения и видимость =====
function hitGrid(G,x,y){const a=x>>5,b=y>>5;if(!inM(a,b))return true;const v=G[I(a,b)];if(!v)return false;if(v==1)return true;const u=x-a*32,w=y-b*32;return u>7&&u<25&&w>10&&w<30}
function blocked(x,y,r=7){return hitGrid(solid,x-r,y-3)||hitGrid(solid,x+r,y-3)||hitGrid(solid,x-r,y+3)||hitGrid(solid,x+r,y+3)||hitGrid(solid,x,y)}
function los(x0,y0,x1,y1,G=opaque){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/7);for(let i=1;i<n;i++)if(hitGrid(G,lerp(x0,x1,i/n),lerp(y0,y1,i/n)))return false;return true}
function walkLine(x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/10);for(let i=1;i<=n;i++)if(blocked(lerp(x0,x1,i/n),lerp(y0,y1,i/n)))return false;return true}
// поиск пути в ширину внутри прямоугольника
function path(x0,y0,x1,y1,B){const sx=x0>>5,sy=y0>>5,ex=x1>>5,ey=y1>>5,X=B.x,Y=B.y,W=B.w,H=B.h,ok=(a,b)=>a>=X&&b>=Y&&a<X+W&&b<Y+H&&inM(a,b);if(!ok(sx,sy)||!ok(ex,ey))return null;
  const pr=new Int32Array(W*H).fill(-1),K=(a,b)=>(b-Y)*W+a-X,q=[K(sx,sy)];pr[q[0]]=q[0];const end=K(ex,ey);
  for(let h=0;h<q.length;h++){const c=q[h];if(c==end)break;const a=c%W+X,b=(c/W|0)+Y;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=K(a+u,b+v);if(ok(a+u,b+v)&&pr[n]<0&&!solid[I(a+u,b+v)]){pr[n]=c;q.push(n)}}}
  if(pr[end]<0)return null;const out=[];for(let c=end;c!=pr[c];c=pr[c])out.push([(c%W+X)*32+16,((c/W|0)+Y)*32+18]);return out.reverse()}
// имя, центр и показывать ли подпись на карте
const REGIONS=[['Плодородные поля',22,74,1],['Плодородные поля',14,108],['Плодородные поля',100,86],['Плодородные поля',97,112],['Северный лес',29,20,1],['Затерянные шахты',128,15,1],['Затерянные шахты',98,16],['Затерянные шахты',148,44],['Пустошь',104,50,1],['Три озера',57,91,1],['Три озера',52,110],['Исследовательский центр',140,72,1],['Ядерный комплекс',152,112,1]];
function region(x,y){let b=0,m=1e9;REGIONS.forEach((r,i)=>{const d=Math.hypot(r[1]-x,(r[2]-y)*1.2);if(d<m){m=d;b=i}});if(y<14&&x>50&&x<76)return'Ворота';return REGIONS[b][0]}
