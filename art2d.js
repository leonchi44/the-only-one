
// ===== Шум и случайные числа =====
const SEED=77, T=32, MW=176, MH=136;
const h2=(x,y,s=0)=>{let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s+SEED,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const NT=new Float32Array(512*512);
{ let amp=.4,cell=64;
  for(let o=0;o<5;o++){const p=512/cell;
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
      const gx=x/cell|0,gy=y/cell|0;let fx=x/cell-gx,fy=y/cell-gy;fx*=fx*(3-2*fx);fy*=fy*(3-2*fy);
      const q=(a,b)=>h2(a%p,b%p,o+40);
      NT[y<<9|x]+=amp*((q(gx,gy)*(1-fx)+q(gx+1,gy)*fx)*(1-fy)+(q(gx,gy+1)*(1-fx)+q(gx+1,gy+1)*fx)*fy);}
    amp*=.62;cell/=2;} 
  let a=9,b=-9;for(const v of NT){if(v<a)a=v;if(v>b)b=v}for(let i=0;i<NT.length;i++)NT[i]=(NT[i]-a)/(b-a);}
const nz=(x,y)=>NT[(y&511)<<9|(x&511)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a,b)=>a+Math.random()*(b-a);
const rgb=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

// ===== Инструменты для спрайтов =====
const OUT='#17131c';
function outline(c,col=OUT){const x=c.getContext('2d'),im=x.getImageData(0,0,c.width,c.height),d=im.data,w=c.width,h=c.height,s=new Uint8Array(w*h),o=rgb(col);
  for(let i=0;i<w*h;i++)s[i]=d[i*4+3]>120;
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X;if(!s[i]&&((X&&s[i-1])||(X<w-1&&s[i+1])||(y&&s[i-w])||(y<h-1&&s[i+w]))){d[i*4]=o[0];d[i*4+1]=o[1];d[i*4+2]=o[2];d[i*4+3]=255}}
  x.putImageData(im,0,0);return c}
function spr(w,h,fn,ol=true){const c=cnv(w,h),x=c.getContext('2d');fn((col,a,b,cw=1,ch=1)=>{x.fillStyle=col;x.fillRect(a,b,cw,ch)},x);return ol?outline(c):c}
// объёмная «клякса» из кругов: свет слева сверху
function blob(x,list,pal,sd=0,rough=.55){const P=pal.map(rgb),c=x.canvas,im=x.getImageData(0,0,c.width,c.height),d=im.data;
  for(let y=0;y<c.height;y++)for(let X=0;X<c.width;X++){let best=-1,sh=0;
    for(const[a,b,r]of list){const dx=X-a,dy=y-b,e=r-Math.hypot(dx,dy)+(nz(X*9+sd*31,y*9)-.5)*5;if(e>0&&e/r>best-.12){const s=(-dx*.6-dy)/r;if(e/r>best||s>sh){sh=s}best=Math.max(best,e/r)}}
    if(best>0){const v=clamp(.45+sh*.42+(nz(X*13+sd*17,y*13+9)-.5)*rough*1.4,0,.999),q=P[v*P.length|0],i=(y*c.width+X)*4;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}}
  x.putImageData(im,0,0)}
const G4=['#22452b','#2f5f33','#437a3c','#649a48','#8bb858'],P4=['#16352c','#1f4a35','#2d6140','#43794a'],R4=['#4a4648','#645e5d','#7f7873','#9c948a','#b9b1a2'];

const ART={};
// белая вспышка при попадании (без ctx.filter: в Safari его нет)
const FLASH=new Map();
function flash(s){let c=FLASH.get(s);if(!c){c=cnv(s.width,s.height);const x=c.getContext('2d');x.drawImage(s,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(255,250,235,.7)';x.fillRect(0,0,c.width,c.height);FLASH.set(s,c)}return c}
function sprites(){
  // деревья
  ART.oak=[0,1,2].map(k=>spr(72,88,(p,x)=>{p('#4b3223',32,56,9,26);p('#6b4a30',33,56,4,26);p('#4b3223',28,79,17,4);
    blob(x,[[36,26,20],[20,38,15],[52,38,15],[36,44,18],[28+k*6,18,13]],G4,k)}));
  ART.pine=[0,1,2].map(k=>spr(56,98,(p,x)=>{p('#442e22',25,80,7,13);p('#5f4330',26,80,3,13);
    for(let y=4;y<84;y++){const seg=(y-4)%20/20,L=(y-4)/80,w=(4+L*19)*(.55+seg*.55);
      for(let X=-w|0;X<=w;X++){const e=Math.abs(X)>w-2.5&&h2(X,y,k)>.5;if(e)continue;const v=clamp(.6-X/w*.32-seg*.42+(h2(X>>1,y>>1,k+3)-.5)*.5,0,.99);p(P4[v*4|0],28+X,y)}}}));
  ART.dead=[0,1].map(k=>spr(50,66,p=>{const c='#5e5046',l='#7d6c5c';p(c,22,20,6,42);p(l,23,20,2,42);p(c,10,30-k*4,14,3);p(c,10,20-k*4,3,12);p(c,27,24+k*5,13,3);p(c,38,12+k*5,3,14);p(c,24,6,3,16);p(c,18,60,14,3);p(c,31,18,3,8)}));
  ART.bush=[0,1,2].map(k=>spr(36,30,(p,x)=>{blob(x,[[18,17,10],[10,20,8],[26,20,8]],G4,k+5);if(k==1)for(let i=0;i<9;i++){const a=8+h2(i,1)*20|0,b=10+h2(i,2)*14|0;p('#c8333f',a,b,2,2);p('#f0808a',a,b)}}));
  ART.dry=spr(34,26,(p,x)=>{blob(x,[[17,15,9],[9,18,6],[25,18,6]],['#6d5a34','#8a7442','#a89156','#c4ad70'],3)});
  ART.cactus=[0,1].map(k=>spr(34,50,p=>{const a='#2f6a45',b='#4a8a58',c='#7db577';p(a,13,8,9,40);p(b,14,7,5,41);p(c,15,9,1,36);p(a,4,18+k*5,5,14);p(b,5,18+k*5,2,13);p(a,4,29+k*5,10,5);p(a,25,14,5,16);p(b,26,14,2,14);p(a,21,27,9,5);if(k)p('#e2688a',15,4,4,4)}));
  ART.rock=[0,1,2].map(k=>spr(38,34,(p,x)=>blob(x,k==0?[[19,20,12]]:k==1?[[14,20,10],[25,22,8]]:[[19,18,11],[10,24,6],[28,24,6]],R4,k+9,.4)));
  const ore=(c,l)=>[0,1].map(k=>spr(38,36,(p,x)=>{blob(x,k?[[19,20,13]]:[[14,21,11],[25,20,10]],R4,k+20,.4);for(let i=0;i<9;i++){const a=9+h2(i,k,8)*19|0,b=12+h2(i,k,9)*15|0;p(c,a,b,4,3);p(l,a,b,2,1)}}));
  ART.ore={iron:ore('#b06a4a','#e0a07c'),copper:ore('#c8743a','#ffb070'),tin:ore('#a9b7bd','#e8f2f4'),alum:ore('#c6ccd6','#ffffff'),titan:ore('#5a8fb8','#b6e2ff'),gold:ore('#e0ac30','#fff09a'),coal:ore('#26242a','#4c4854')};
  ART.shroom=spr(18,18,p=>{p('#e8dfc8',7,9,4,7);p('#4fb3a5',3,4,12,6);p('#8fe6d2',5,3,7,2);p('#d8fff4',5,6,2,2);p('#d8fff4',10,5,2,2)});
  ART.tuft=[0,1,2,3].map(k=>spr(18,16,p=>{for(let i=0;i<7;i++){const hh=5+h2(i,k)*8|0;p(i%2?'#6f9c46':'#54823c',2+i*2,15-hh,1,hh);p('#9ec466',2+i*2+(k>1?1:0),15-hh)}},false));
  ART.wheat=[0,1].map(k=>spr(34,30,p=>{for(let i=0;i<15;i++){const hh=17+h2(i,k)*8|0;p(i%3?'#b8933f':'#94742f',1+i*2,30-hh,1,hh);p('#e6c566',1+i*2+k,30-hh,2,6)}},false));
  // предметы обстановки
  const box=(w,h,a,b,c,f)=>spr(w,h,p=>{p(a,2,2,w-4,h-4);p(c,2,2,w-4,9);p(b,2,11,w-4,2);f&&f(p,w,h)});
  ART.crate=box(30,32,'#96683a','#5f3f22','#bb8a50',(p)=>{p('#5f3f22',2,13,3,17);p('#5f3f22',25,13,3,17);p('#7a5430',6,18,18,2);p('#7a5430',6,24,18,2);p('#d6a868',4,3,22,1)});
  ART.chest=box(32,28,'#5d6b3f','#38432a','#7c8c53',(p)=>{p('#38432a',2,14,28,2);p('#d7c04c',14,13,4,5);p('#93a466',4,3,24,1)});
  ART.locker=box(28,46,'#5b7888','#3a5060','#86a3b0',(p)=>{p('#3a5060',13,12,2,32);p('#3a5060',5,16,6,1);p('#3a5060',5,19,6,1);p('#3a5060',17,16,6,1);p('#3a5060',17,19,6,1);p('#d8e4e8',10,28,1,4);p('#d8e4e8',17,28,1,4)});
  ART.shelf=box(32,42,'#7a4f33','#4c2f1f','#9a6a45',(p)=>{for(const y of[14,23,32]){p('#38231a',4,y,24,7);for(let i=0;i<5;i++)p(['#c64b3a','#d8b04a','#4a8fb0','#79a35a','#e0dcc8'][(i+y)%5],5+i*5,y+2,3,5)}});
  ART.fridge=box(28,46,'#d6d8cf','#9aa39c','#f2f2e8',(p)=>{p('#9aa39c',2,24,24,2);p('#7b8580',22,15,2,7);p('#7b8580',22,28,2,9);p('#a8653a',5,38,5,3)});
  ART.barrel=[['#b8482f','#7d2c20','#e07a50'],['#3f7a8a','#28505d','#6cacb8'],['#c49a34','#826321','#ecca66']].map(([a,b,c])=>spr(26,34,p=>{p(a,3,5,20,26);p(b,17,5,6,26);p(c,6,8,2,22);p(c,4,3,18,4);p(b,3,13,20,2);p(b,3,23,20,2)}));
  ART.desk=spr(34,32,p=>{p('#cfd6d4',2,8,30,10);p('#8d9a9b',2,18,30,3);p('#6d797b',3,21,3,9);p('#6d797b',28,21,3,9);p('#2a3338',10,1,14,10);p('#58c7b0',12,3,10,6);p('#d0fff0',13,4,4,1)});
  ART.junk=[0,1,2].map(k=>spr(50,40,(p,x)=>{blob(x,[[25,25,15],[13,29,10],[37,29,10]],['#4a3d38','#6d574a','#8f6f55','#a98c6d'],k+30,.9);
    for(let i=0;i<13;i++){const a=8+h2(i,k,4)*30|0,b=14+h2(i,k,5)*18|0;p(['#9fb0b5','#b8542f','#5a7d8c','#d0b04c','#3a3a42'][i%5],a,b,3+h2(i,k)*6|0,2+h2(k,i)*4|0)}}));
  ART.car=[['#9c4a34','#6f3024','#c47a58'],['#6c8791','#485e67','#98b0b8']].map(([a,b,c])=>spr(72,46,p=>{p(a,4,18,64,18);p(c,4,16,64,5);p(a,18,5,34,13);p(c,18,4,34,3);p('#232c33',21,8,13,9);p('#3d4d56',22,9,5,3);p('#232c33',37,8,13,9);p(b,4,31,64,5);p('#1c1a20',10,31,12,11);p('#1c1a20',50,31,12,11);p('#5a5660',14,35,4,4);p('#5a5660',54,35,4,4);p('#e9d78a',65,22,3,4);p('#7a4a2a',28,24,9,6);p('#7a4a2a',48,20,6,4)}));
  ART.bags=spr(34,24,p=>{for(const[x,y]of[[2,13],[12,13],[22,13],[7,5],[17,5]]){p('#a08a5c',x,y,10,8);p('#c6b07c',x+1,y,8,3);p('#77663f',x,y+7,10,1)}});
  ART.fenceH=spr(32,32,p=>{p('#59646a',0,8,32,2);p('#59646a',0,28,32,2);for(let y=10;y<28;y+=4)for(let x=(y/2)%4;x<32;x+=4)p('#7f8b90',x,y,2,2);p('#434c52',0,4,4,28);p('#8c999e',1,4,1,28);for(let x=2;x<32;x+=5)p('#9aa6aa',x,5,3,1)},false);
  ART.fenceV=spr(8,48,p=>{p('#434c52',2,2,4,46);p('#7f8b90',3,2,1,46);for(let y=6;y<46;y+=6)p('#8c999e',1,y,6,1)},false);
  ART.tent=spr(80,64,p=>{for(let y=0;y<48;y++){const w=6+y*.72;p('#a8703a',40-w,8+y,w*2,1);p('#c98d4c',40-w,8+y,w*.75,1)}for(let y=0;y<32;y++){const w=y*.36;p('#2c1c1a',40-w,24+y,w*2,1)}p('#e0ad68',38,8,4,3);p('#7d4d28',5,54,70,3);p('#5c4a3a',38,3,3,6)});
  ART.tent2=spr(80,64,p=>{for(let y=0;y<48;y++){const w=6+y*.72;p('#556b52',40-w,8+y,w*2,1);p('#718a68',40-w,8+y,w*.75,1)}for(let y=0;y<32;y++){const w=y*.36;p('#1d2422',40-w,24+y,w*2,1)}p('#3f5140',5,54,70,3);p('#94683c',20,30,8,7)});
  ART.fire=spr(30,18,p=>{for(const[x,y]of[[2,9],[7,13],[14,14],[21,12],[24,7],[4,5],[20,4]])p('#77706c',x,y,5,4);p('#5a3a22',7,8,16,4);p('#7d5230',9,6,12,3)});
  ART.lamp=spr(18,64,p=>{p('#3b444a',7,10,4,50);p('#606c72',8,10,1,50);p('#3b444a',4,58,10,4);p('#3b444a',3,4,12,7);p('#ffe9a8',5,7,8,4)});
  ART.cart=spr(38,34,p=>{p('#5c6468',3,8,32,16);p('#889297',3,7,32,4);p('#2a2830',6,3,26,6);p('#4a4854',9,2,8,3);p('#3b4246',3,20,32,4);p('#24222a',7,23,8,8);p('#24222a',23,23,8,8)});
  ART.panel=spr(34,44,p=>{p('#4b575e',2,4,30,36);p('#66757d',2,3,30,4);p('#172328',5,10,24,10);for(let i=0;i<4;i++)p(['#d6493a','#f0a02c','#7fb552','#4aa3d0'][i],6+i*6,24,4,4);p('#2b3439',5,32,24,5)});
  ART.door=spr(34,48,p=>{p('#70503a',1,2,32,44);p('#8c9ba2',1,2,32,44);p('#5f6d74',4,6,26,17);p('#5f6d74',4,26,26,17);p('#d6493a',25,22,5,7);p('#ff9a80',26,23,2,2)});
  ART.sign=spr(34,34,p=>{p('#6b4a30',15,14,4,18);p('#b8a070',2,3,30,13);p('#5a4028',6,6,20,2);p('#5a4028',6,10,14,2)});
  ART.stall=spr(76,62,p=>{p('#6e4a2e',6,30,64,24);p('#8f6540',6,28,64,6);p('#5a3a24',8,8,4,48);p('#5a3a24',64,8,4,48);for(let i=0;i<9;i++)p(i%2?'#e8dcbc':'#b84a3a',2+i*8,4,8,14);for(let i=0;i<9;i++)p(i%2?'#cdbf9c':'#933528',2+i*8,16,8,3);p('#d8b04a',16,24,7,6);p('#79a35a',28,23,6,7);p('#4a8fb0',40,25,9,5);p('#e0dcc8',53,24,6,6)});
  ART.mine=[0,1].map(k=>spr(16,12,p=>{p('#4a4f45',2,5,12,5);p('#6d7565',3,3,10,4);p(k?'#ff4a30':'#5a2018',7,2,3,2)}));
  ART.bag=spr(22,22,p=>{p('#7d6242',3,7,16,12);p('#9c7d56',4,6,14,5);p('#4e3b27',7,3,8,4);p('#d0b27c',9,11,4,3)});
  ART.bones=spr(26,12,p=>{p('#ddd5bf',2,4,8,6);p('#2a2622',4,6,2,2);p('#c8bfa6',12,7,12,2);p('#c8bfa6',15,4,2,7);p('#c8bfa6',20,4,2,7)});
  // свет
  ART.light=c=>{ART._l=ART._l||{};if(ART._l[c])return ART._l[c];const k=cnv(128,128),x=k.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64),[r,gg,b]=rgb(c);for(let i=0;i<=8;i++){const t=i/8;g.addColorStop(t,`rgba(${r},${gg},${b},${(1-t)**1.7})`)}x.fillStyle=g;x.fillRect(0,0,128,128);return ART._l[c]=k};
  {const k=cnv(260,200),x=k.getContext('2d');const g=x.createRadialGradient(10,100,0,10,100,245);g.addColorStop(0,'rgba(255,240,200,.95)');g.addColorStop(.5,'rgba(255,235,190,.6)');g.addColorStop(1,'rgba(255,230,180,0)');x.fillStyle=g;x.globalAlpha=.13;for(let i=1;i<=12;i++){const s=i*7.4;x.beginPath();x.moveTo(6,100-i*.4);x.lineTo(256,100-s);x.lineTo(256,100+s);x.lineTo(6,100+i*.4);x.fill()}ART.cone=k}
  people();beasts();stationArt();icons();
}

// ===== Люди =====
function human(o){const R={};
  for(const dir of['d','u','s'])R[dir]=[0,1,2,3].map(f=>spr(26,36,p=>{const b=f%2?1:0,y0=2+b,L=f==1?-2:0,Q=f==3?-2:0;
    if(dir=='s'){const a=[0,4,0,-4][f];
      p(o.pants2,10-a/2,23,4,7);p(o.boots,10-a/2,29,5,3);p(o.pants,12+a/2,23,4,7);p(o.boots,12+a/2,29,5,3);
      if(o.pack)p(o.pack,4,y0+12,5,10);
      p(o.top,8,y0+11,10,11);p(o.top2,8,y0+19,10,3);if(o.vest){p(o.vest,8,y0+12,10,7);p(o.vest2,9,y0+15,7,3)}
      p(o.top2,11-a/2,y0+13,4,7);p(o.skin,11-a/2,y0+19,4,2);
      p(o.skin,8,y0+3,10,9);p(o.skin2,8,y0+10,9,2);p(o.hair,7,y0+1,10,4);p(o.hair,7,y0+3,4,6);p('#1c1a20',15,y0+6,1,2);
      if(o.mask){p(o.mask,11,y0+8,8,4)}if(o.hat){p(o.hat,6,y0,12,5);p(o.hat2,6,y0+4,14,1)}if(o.hood){p(o.hood,6,y0,12,4);p(o.hood,6,y0,5,12)}
    }else{p(o.pants,8,23,4,7+L);p(o.boots,7,29+L,5,3);p(o.pants2,14,23,4,7+Q);p(o.boots,14,29+Q,5,3);
      p(o.top,7,y0+11,12,11);p(o.top2,16,y0+11,3,11);p(o.top2,7,y0+20,12,2);
      p(o.top,4,y0+12+L/2,3,7);p(o.top2,19,y0+12+Q/2,3,7);p(o.skin,4,y0+18+L/2,3,3);p(o.skin,19,y0+18+Q/2,3,3);
      if(o.vest){p(o.vest,8,y0+12,10,8);if(dir=='d'){p(o.vest2,9,y0+15,3,3);p(o.vest2,14,y0+15,3,3)}}
      if(dir=='u'&&o.pack){p(o.pack,8,y0+11,10,10);p(o.pack2||'#0003',8,y0+16,10,1)}
      p(o.skin,8,y0+3,10,9);p(o.hair,7,y0+1,12,4);
      if(dir=='u')p(o.hair,7,y0+3,12,8);else{p(o.skin2,8,y0+10,10,2);p(o.hair,7,y0+4,2,4);p(o.hair,17,y0+4,2,4);p('#1c1a20',10,y0+6,2,2);p('#1c1a20',15,y0+6,2,2);if(o.mask){p(o.mask,8,y0+8,10,4);p('#0004',10,y0+9,6,1)}}
      if(o.hat){p(o.hat,6,y0,14,5);p(o.hat2,6,y0+4,14,1);if(dir=='u')p(o.hat,7,y0+4,12,4)}
      if(o.hood){p(o.hood,6,y0,14,4);p(o.hood,6,y0,3,12);p(o.hood,17,y0,3,12);if(dir=='u')p(o.hood,6,y0,14,12)}
    }}));
  return R}
const sk={skin:'#e2ac82',skin2:'#bf8560',hair:'#4a2f22',boots:'#33262a'};
function people(){ART.man={
  player:human({...sk,top:'#c8662c',top2:'#94451f',pants:'#46536b',pants2:'#363f54',pack:'#6d5a34',pack2:'#4c3d22'}),
  patrol:human({...sk,hair:'#2f2622',top:'#76683f',top2:'#564b2c',pants:'#57504a',pants2:'#433d39',hat:'#3f4a35',hat2:'#2d3626'}),
  op:human({...sk,top:'#4a5563',top2:'#343d49',pants:'#3a4350',pants2:'#2b323d',vest:'#262d36',vest2:'#4a5563',hat:'#5d6976',hat2:'#39424d',mask:'#262d36',pack:'#2b323d'}),
  stealth:human({...sk,top:'#3a4a38',top2:'#2a3729',pants:'#2f3a30',pants2:'#242d26',hood:'#4a5d44',mask:'#20281f'}),
  leader:human({...sk,hair:'#1f1a1c',top:'#8a2f2c',top2:'#64201f',pants:'#2f2c34',pants2:'#232128',vest:'#3a3038',vest2:'#c9a23e',hat:'#7a2422',hat2:'#c9a23e'}),
  trader:human({...sk,skin:'#b98158',skin2:'#94623f',hair:'#d8d2c4',top:'#4f7a6d',top2:'#375a50',pants:'#6d5a48',pants2:'#554636',hat:'#b89a5c',hat2:'#8d7440',mask:'#d8d2c4'})}}

// ===== Звери =====
function beast(o){return[0,1,2,3].map(f=>spr(58,46,p=>{const X=29-o.len/2|0,Y=42-o.leg-o.h,a=[0,3,0,-3][f],b=f%2;
  const lg=(x,c,d)=>{p(c,x+d,42-o.leg-1,o.lw,o.leg+1);p(o.foot||o.d,x+d,40,o.lw,2)};
  lg(X+3,o.d,-a);lg(X+o.len-o.lw-2,o.d,a);
  // хвост
  if(o.tail=='bushy'){p(o.c,X-9,Y+1-b,11,5);p(o.tip||o.d,X-11,Y+2-b,4,4)}else if(o.tail=='up'){p(o.c,X-4,Y-6+b,3,8);p(o.c,X-6,Y-7+b,3,3)}else p(o.tip||o.c,X-2,Y+1,4,4);
  p(o.c,X,Y-b,o.len,o.h);p(o.c,X+2,Y-b-1,o.len-5,2);p(o.l,X+3,Y-b,o.len-8,2);p(o.d,X+1,Y-b+o.h-3,o.len-3,3);if(o.belly)p(o.belly,X+4,Y-b+o.h-2,o.len-10,2);
  if(o.sp)for(let i=0;i<5;i++)p(o.sp,X+4+i*4,Y-b+2+(i%2)*3,2,2);
  lg(X+1,o.c,a);lg(X+o.len-o.lw,o.c,-a);
  const hx=X+o.len-2,hy=Y-b-o.neck;p(o.c,hx-3,hy+2,o.hs-2,o.neck+o.h/2);if(o.chest)p(o.chest,hx+o.hs-7,hy+o.hs-1,4,o.neck+2);
  p(o.c,hx-1,hy,o.hs,o.hs-1);p(o.l,hx,hy,o.hs-3,1);p(o.sn||o.c,hx+o.hs-2,hy+o.hs*.4,o.snL,o.hs*.45);p('#1c1a20',hx+o.hs-3+o.snL,hy+o.hs*.4|0,2,2);p('#1c1a20',hx+o.hs-5,hy+2,2,2);
  if(o.ear=='long'){p(o.c,hx+1,hy-8,2,9);p(o.c,hx+4,hy-7,2,8);p('#e0a8a0',hx+1,hy-6,1,5)}else if(o.ear=='round'){p(o.d,hx,hy-2,3,3);p(o.d,hx+5,hy-2,3,3)}else{p(o.d,hx,hy-3,2,4);p(o.c,hx+3,hy-4,3,5)}
  if(o.ant){const c='#c9b48c';p(c,hx+1,hy-10,1,9);p(c,hx-3,hy-10,5,1);p(c,hx-3,hy-13,1,4);p(c,hx+5,hy-11,1,9);p(c,hx+5,hy-10,5,1);p(c,hx+9,hy-14,1,5);p(c,hx+1,hy-14,1,5)}}))}
function beasts(){ART.beast={
  wolf:beast({len:25,h:9,leg:9,lw:3,c:'#7c8088',l:'#a5a9ae',d:'#54575f',neck:4,hs:9,snL:5,sn:'#a5a9ae',tail:'bushy',belly:'#b9bab8'}),
  deer:beast({len:23,h:10,leg:13,lw:2,c:'#a8733f',l:'#cb9760',d:'#7a4f2a',neck:9,hs:8,snL:4,ant:1,tail:'s',tip:'#efe3cc',sp:'#d9ac78',foot:'#33262a'}),
  bear:beast({len:36,h:17,leg:8,lw:6,c:'#5f4030',l:'#825b43',d:'#42291f',neck:1,hs:13,snL:5,sn:'#a07b5a',ear:'round',tail:'s'}),
  fox:beast({len:18,h:7,leg:6,lw:2,c:'#d06a2c',l:'#ee9550',d:'#9a4519',neck:3,hs:8,snL:4,sn:'#f2e6d4',tail:'bushy',tip:'#f2e6d4',belly:'#f2e6d4',foot:'#33262a'}),
  rabbit:beast({len:11,h:7,leg:3,lw:3,c:'#b3a18a',l:'#d3c4ae',d:'#8a7964',neck:2,hs:7,snL:1,ear:'long',tail:'s',tip:'#ffffff'}),
  dog:beast({len:21,h:8,leg:7,lw:3,c:'#c49a5c',l:'#e2bf86',d:'#8d6a3a',neck:4,hs:9,snL:4,sn:'#4a3a2c',tail:'up',belly:'#f0e0c0',chest:'#f0e0c0'})}}

// ===== Иконки предметов: цвет,x,y,ш,в =====
const IC={
 heart:'#d6493a,2,3,5,5;#d6493a,9,3,5,5;#d6493a,2,5,12,4;#d6493a,4,9,8,2;#d6493a,6,11,4,2;#ff9a80,3,4,2,2',
 meat:'#a8483a,3,3,9,8;#d8765c,4,4,6,4;#f0dcc0,10,10,3,2;#f0dcc0,12,11,3,3',
 water:'#4aa3d0,5,5,6,9;#9ad8f0,6,6,2,6;#e8e8e0,6,2,4,3;#2f7299,9,6,2,8',
 bandage:'#efe6d2,2,4,12,8;#cfc2a6,2,10,12,2;#d6493a,7,6,2,5;#d6493a,5,7,6,2',
 medkit:'#d6493a,1,4,14,10;#98291f,1,12,14,2;#f5efe0,7,6,2,6;#f5efe0,5,8,6,2;#5a5660,6,2,4,2',
 mushroom:'#e8dfc8,6,8,4,6;#4fb3a5,2,3,12,6;#8fe6d2,4,2,7,2;#d8fff4,5,5,2,2;#d8fff4,10,4,2,2',
 can:'#a9b2b4,4,2,8,12;#b8482f,4,5,8,6;#f0d890,6,7,4,2;#dfe6e6,5,2,2,12',
 soda:'#3f9a6a,5,2,6,12;#8fd8a8,6,3,1,10;#e8e8e0,5,7,6,3;#c0c8c8,6,1,4,1',
 berries:'#c8333f,3,7,5,5;#c8333f,8,8,5,5;#c8333f,6,3,5,5;#f0808a,4,8,1,1;#f0808a,7,4,1,1;#437a3c,8,1,4,2',
 cloth:'#b8a88a,2,4,12,9;#d8caac,2,4,12,3;#8d7d62,2,9,12,1;#8d7d62,7,4,1,9',
 scrap:'#8d989c,2,8,9,5;#b8542f,7,4,6,6;#c8d0d2,3,8,5,1;#5a6468,4,3,3,6;#e08a5a,8,5,3,1',
 iron:'#a8b0b4,2,6,12,7;#d8dee0,4,4,9,3;#767e82,2,11,12,2',
 copper:'#c8743a,2,6,12,7;#f0a468,4,4,9,3;#8f4c20,2,11,12,2',
 tin:'#b4c0c4,2,6,12,7;#ecf4f4,4,4,9,3;#84929a,2,11,12,2',
 alum:'#c6ccd6,2,6,12,7;#ffffff,4,4,9,3;#939cac,2,11,12,2',
 titan:'#5a8fb8,2,6,12,7;#b6e2ff,4,4,9,3;#3a6488,2,11,12,2',
 gold:'#e0ac30,2,6,12,7;#fff09a,4,4,9,3;#a07416,2,11,12,2',
 coal:'#2c2a32,3,5,10,8;#4c4854,4,5,5,3;#17151c,8,10,5,3',
 elec:'#2f7a50,2,3,12,10;#1c4a32,5,5,5,5;#d8b04a,3,4,1,1;#d8b04a,11,5,2,1;#d8b04a,11,8,2,1;#d8b04a,3,11,8,1;#9adfb0,6,6,2,1',
 wire:'#d6493a,3,3,10,3;#d6493a,3,3,3,10;#d6493a,10,3,3,10;#d6493a,3,11,10,2;#d8b04a,6,7,8,2;#ff9a80,4,3,7,1',
 blade:'#dfe4e2,2,10,12,3;#ffffff,2,10,11,1;#dfe4e2,8,2,3,9;#9aa6a8,9,8,4,4;#f0a02c,2,11,3,2',
 key:'#e0dcc8,2,4,12,8;#c23c30,2,6,12,2;#3a3a42,4,9,4,2;#d8b04a,10,9,3,2',
 vest:'#3f4a55,3,2,3,4;#3f4a55,10,2,3,4;#3f4a55,3,5,10,9;#66747f,5,7,3,3;#66747f,9,7,3,3;#262d36,3,12,10,2',
 a9:'#d8b04a,3,6,3,7;#b87a3a,3,4,3,3;#d8b04a,7,6,3,7;#b87a3a,7,4,3,3;#d8b04a,11,6,3,7;#b87a3a,11,4,3,3',
 a12:'#c23c30,3,3,4,8;#d8b04a,3,11,4,3;#c23c30,9,3,4,8;#d8b04a,9,11,4,3;#f08a78,4,4,1,6;#f08a78,10,4,1,6',
 a762:'#c49a3a,3,5,3,9;#8f5a2a,3,1,3,4;#c49a3a,7,5,3,9;#8f5a2a,7,1,3,4;#c49a3a,11,5,3,9;#8f5a2a,11,1,3,4'};
// оружие рисуется «вправо», рукоять у левого края
const GUN={
 knife:[15,8,'#5a3a24,1,3,5,3;#d8e0e2,6,3,7,2;#9aa6aa,6,4,8,1'],
 axe:[22,12,'#7a5230,1,5,17,2;#b8c2c6,14,1,5,9;#e8eef0,18,2,2,7'],
 pick:[22,16,'#7a5230,1,7,16,2;#8d989c,15,2,3,12;#c8d0d2,13,1,3,3;#c8d0d2,13,12,3,3'],
 pistol:[13,9,'#2c3036,2,2,10,3;#565e66,3,2,8,1;#3f2f28,2,5,3,4'],
 shotgun:[25,9,'#6b4527,1,3,7,4;#2c3036,7,3,17,2;#8a5c36,12,5,6,2;#565e66,8,3,14,1'],
 rifle:[25,11,'#3a3f38,1,3,6,3;#2c3036,6,2,12,4;#565e66,7,2,10,1;#2c3036,18,3,6,1;#3f2f28,8,6,3,4;#23262b,13,6,3,4'],
 sniper:[31,11,'#4d5a3c,1,4,12,4;#2c3036,12,4,18,2;#15181c,9,1,9,2;#7fc4e8,17,1,1,2;#3f2f28,8,7,3,3']};
function icons(){ART.ic={};ART.gun={};const put=(p,s)=>s.split(';').forEach(q=>{const a=q.split(',');p(a[0],+a[1],+a[2],+a[3],+a[4])});
  for(const k in IC)ART.ic[k]=spr(16,16,p=>put(p,IC[k]));
  for(const k in GUN){const[w,h,s]=GUN[k],g=spr(w,h,p=>put(p,s));ART.gun[k]=g;const c=cnv(32,32),x=c.getContext('2d');x.imageSmoothingEnabled=false;const q=30/w;x.drawImage(g,1,16-h*q/2,w*q,h*q);outline(c,'#c9c2b0');ART.ic[k]=c}}
function stationArt(){}
export{ART,sprites,human,spr,blob,cnv,flash,h2,nz,R4,sk};
