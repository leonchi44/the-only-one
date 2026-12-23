// Текстуры рисуются кодом: крупный пиксель, грязь, ржавчина, мох
import * as THREE from './three.js';
export const hash=(x,y=0,s=0)=>{let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s+91,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
// бесшовный шум с периодом p
export function noise(x,y,p,s=0){const X=Math.floor(x),Y=Math.floor(y);let u=x-X,v=y-Y;u*=u*(3-2*u);v*=v*(3-2*v);const q=(a,b)=>hash(((a%p)+p)%p,((b%p)+p)%p,s);return lerp(lerp(q(X,Y),q(X+1,Y),u),lerp(q(X,Y+1),q(X+1,Y+1),u),v)}
const fbm=(x,y,p,s,o=4)=>{let a=.5,r=0,n=0;for(let i=0;i<o;i++){r+=a*noise(x*p,y*p,p,s+i);n+=a;a*=.55;p*=2}return r/n};
const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const ramp=(cs,t)=>{t=clamp(t,0,.9999)*(cs.length-1);const i=t|0;return mix(cs[i],cs[i+1],t-i)};
const P=(...c)=>c.map(hex);
export let maxAniso=4;
function make(w,h,fn,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  if(fn){const im=x.createImageData(w,h),d=im.data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const r=fn(i/w,j/h,i,j),k=(j*w+i)*4;d[k]=r[0];d[k+1]=r[1];d[k+2]=r[2];d[k+3]=r[3]??255}x.putImageData(im,0,0)}
  o.draw&&o.draw(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=o.clamp?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=maxAniso;return t}
const RUST=P('#2b1c13','#4c3120','#704a2c','#8f683f','#a98a58');
const rustAt=(u,v,s)=>{const n=fbm(u,v,5,s,5);return ramp(RUST,clamp(n*1.5-.28+(hash(u*999|0,v*999|0,s)-.5)*.16))};
// краска, которая облезла до ржавчины
const painted=(base,s,amt=.5)=>(u,v,i,j)=>{const n=fbm(u,v,4,s,5),e=fbm(u,v,3,s+9,3),k=smooth(amt,amt+.05,n+e*.25);let c=ramp(base,clamp(fbm(u,v,8,s+3,3)*.9+(hash(i,j,s)-.5)*.14+.05));const drip=smooth(.62,.8,noise(u*24,v*2,24,s+5))*.5;c=mix(c,hex('#5a3322'),drip*.6);return mix(rustAt(u,v,s+20),c,k)};

export function textures(){const N=128,T={};
 T.grass=make(N,N,(u,v,i,j)=>{const n=fbm(u,v,4,1,5),b=noise(u*64,v*22,64,3);return ramp(P('#2c2a17','#47431f','#656027','#837a35','#a3954b'),clamp(n*.8+(b-.5)*.55+(hash(i,j,1)-.5)*.2+.06))});
 T.forest=make(N,N,(u,v,i,j)=>{const n=fbm(u,v,5,11,5);let c=ramp(P('#1a1510','#2e2318','#453220','#5a4229','#6c5636'),clamp(n*.95+(hash(i,j,2)-.5)*.35));const l=hash(i>>1,j>>1,5);if(l>.965)c=hex(['#a65c22','#c4872f','#7f3a1c','#8d7a3a'][l*9999%4|0]);if(fbm(u,v,3,15,3)>.6&&hash(i,j,8)>.3)c=mix(c,hex('#4b5a26'),.7);return c});
 T.dirt=make(N,N,(u,v,i,j)=>{const n=fbm(u,v,5,21,5);let c=ramp(P('#2c2119','#453427','#5f4a37','#786047','#8d7558'),clamp(n*.95+(hash(i,j,3)-.5)*.22));if(hash(i>>1,j>>1,6)>.975)c=hex('#93877a');return c});
 T.asphalt=make(256,256,(u,v,i,j)=>{const n=fbm(u,v,4,31,5);let c=ramp(P('#1d1d1f','#2b2b2c','#3a3938','#4a4845','#5d5a54'),clamp(n*.7+(hash(i,j,4)-.5)*.34+.1));const w=Math.abs(fbm(u+fbm(u,v,6,38,2)*.06,v,5,35,4)-.5);if(w<.008)c=hex('#111011');else if(w<.014)c=mix(c,hex('#6b665a'),.5);if(fbm(u,v,3,39,3)>.66)c=mix(c,hex('#262422'),.55);return c});
 T.concrete=make(N,N,(u,v,i,j)=>{const n=fbm(u,v,4,41,5);let c=ramp(P('#4a4a46','#64635d','#7c7a72','#918e84','#a5a196'),clamp(n*.85+(hash(i,j,5)-.5)*.13+.05));const d=smooth(.55,.85,noise(u*20,v*1.5,20,44))*.5;c=mix(c,hex('#3a372f'),d);if(hash(i,j,46)>.992)c=hex('#3b3a37');return c});
 T.wall=make(256,256,(u,v,i,j)=>{const n=fbm(u,v,5,51,5);let c=ramp(P('#3a3d3d','#505352','#666a68','#7c807c','#92948d'),clamp(n*.8+(hash(i,j,6)-.5)*.1+.05));const d=smooth(.5,.85,noise(u*30,v*1.2,30,54));c=mix(c,hex('#2b2a26'),d*.6);const r=smooth(.72,.9,noise(u*18,v*1,18,57));c=mix(c,hex('#6b3a22'),r*.55);if(u<.012||v<.012)c=hex('#1e1f1f');else if(u<.024||v<.024)c=hex('#9a9c96');if((i%64>28&&i%64<34)&&(j%64>28&&j%64<34))c=hex('#26272a');return c});
 T.plaster=make(256,256,(u,v,i,j)=>{const n=fbm(u,v,4,61,5),e=n+fbm(u,v,9,66,3)*.3;const br=()=>{const row=v*32|0,uu=(u*12+(row%2)*.5)%1,vv=(v*32)%1;return uu<.06||vv<.16?hex('#6d6358'):ramp(P('#4a2519','#6b3423','#8a4a32'),hash((u*12+(row%2)*.5)|0,row,67)*.7+hash(i,j,68)*.3)};if(e<.5)return br();let c=ramp(P('#6d6552','#8d846b','#a99f82','#bfb597'),clamp(n*.8+(hash(i,j,7)-.5)*.1+.1));if(e<.525)c=hex('#4d463a');c=mix(c,hex('#4a4334'),smooth(.6,.9,noise(u*26,v*2,26,64))*.5);c=mix(c,hex('#3a3a28'),smooth(.75,1,v)*.55);return c});
 const plank=(cols,s,paint)=>(u,v,i,j)=>{const k=u*8|0,f=(u*8)%1;let g=noise(u*64,v*5+hash(k,1,s)*9,64,s+1)*.55+fbm(u,v,6,s+2,3)*.45;let c=ramp(cols,clamp(g+(hash(k,3,s)-.5)*.35));if(paint&&fbm(u,v,7,s+7,4)+(hash(k,5,s)-.5)*.14>.47)c=mix(ramp(paint,clamp(g+.1)),c,.12);if(f<.07)c=hex('#120d0a');const y=(v*4+hash(k,9,s))%1;if(y<.03&&f>.3&&f<.42)c=hex('#1c1614');return c};
 const W=P('#241a13','#3d2c1e','#5a432d','#77603f','#8f7a55');
 T.plank=make(N,N,plank(W,71));T.blue=make(N,N,plank(W,81,P('#2f4a50','#47686a','#628480','#7f9c92')));T.green=make(N,N,plank(W,91,P('#36452c','#4c5d38','#667548','#80895a')));T.grey=make(N,N,plank(P('#26241f','#3e3b33','#58544a','#726d60','#88826f'),101));
 T.rust=make(N,N,(u,v,i,j)=>{const w=Math.sin(u*Math.PI*2*12)*.5+.5;let c=rustAt(u,v,111);const g=fbm(u,v,4,115,4);if(g>.54)c=mix(c,ramp(P('#4c5557','#6d7678','#8c9492'),w),.75);return mix(c,[8,6,6],(1-w)*.5)});
 T.metal=make(N,N,painted(P('#8f9088','#a9a99e','#c3c2b4'),121,.47));T.steel=make(N,N,painted(P('#4b5254','#626a6b','#7d8584'),131,.42));
 T.brick=make(N,N,(u,v,i,j)=>{const row=v*12|0,uu=(u*5+(row%2)*.5)%1,vv=(v*12)%1;if(uu<.06||vv<.14)return ramp(P('#4d463d','#6a6255'),hash(i,j,9));return mix(ramp(P('#43201a','#6a3223','#894734','#a0614a'),clamp(hash((u*5+(row%2)*.5)|0,row,141)*.7+fbm(u,v,8,142,3)*.4)),[20,14,12],smooth(.6,.9,fbm(u,v,3,143,3))*.6)});
 T.tile=make(N,N,(u,v,i,j)=>{const a=u*4|0,b=v*4|0,f=(u*4)%1,g=(v*4)%1;if(f<.05||g<.05)return hex('#2b2824');let c=(a+b)%2?hex('#8d8877'):hex('#5c4a41');if(hash(a,b,151)>.86)c=hex('#3d3831');return mix(c,hex('#2c261f'),clamp(fbm(u,v,4,152,5)*1.3-.35)+(hash(i,j,10)-.5)*.1)});
 T.roof=make(N,N,(u,v,i,j)=>{const row=v*8|0,uu=(u*8+(row%2)*.5)%1,vv=(v*8)%1,k=hash((u*8+(row%2)*.5)|0,row,161);if(uu<.07)return hex('#120f0f');let c=ramp(P('#231d1d','#382d2a','#4e3c34','#604a3e'),clamp(k*.7+vv*.35));if(fbm(u,v,4,163,4)>.57)c=mix(c,hex('#4b5628'),.75);return mix(c,[8,6,6],vv>.86?.6:0)});
 T.bark=make(64,N,(u,v,i,j)=>{const n=noise(u*16+noise(u*4,v*8,4,172)*2,v*7,16,171);return ramp(P('#130f0c','#2a2019','#43342a','#5b4a3c'),clamp(n*1.05+(hash(i,j,11)-.5)*.2-.05))});
 T.birch=make(64,N,(u,v,i,j)=>{let c=ramp(P('#8e897c','#b5b0a2','#d3cec0'),clamp(fbm(u,v,4,181,3)+(hash(i,j,12)-.5)*.1));const k=noise(u*5,v*22,5,183),q=noise(u*3,v*30,3,184);if(k>.7&&q>.4)c=hex('#221d1b');return c});
 T.cloth=make(N,N,(u,v,i,j)=>{const n=fbm(u,v,4,191,4),w=((i+j)%2)*.06;let c=ramp(P('#7a7264','#a39a86','#c9bfa6'),clamp(n*.8+w+.1));return mix(c,hex('#38301f'),smooth(.55,.8,fbm(u,v,3,195,4))*.65)});
 T.white=make(32,32,(u,v,i,j)=>{const q=215+hash(i,j,13)*30+fbm(u,v,4,201,2)*10;return[q,q,q]});
 T.rubber=make(32,32,(u,v,i,j)=>{const q=24+hash(i,j,14)*14+((j>>1)%2)*6;return[q,q,q+1]});
 T.glass=make(64,64,(u,v,i,j)=>{const n=fbm(u,v,3,211,4),s=((u+v)*3)%1<.12?20:0;return[70+n*50+s,86+n*50+s,84+n*46+s,90+n*110]});
 T.goods=make(256,N,(u,v,i,j)=>{const r=v*3|0,vv=(v*3)%1;if(vv>.86)return hex(vv>.9?'#241a15':'#6f5a47');const k=hash((u*22)|0,r,221),f=(u*22)%1;if(k<.42||vv<.24+hash((u*22)|0,r,223)*.35)return ramp(P('#0c0a0a','#1b1614'),vv);if(f<.1||f>.9)return hex('#14100f');let c=hex(['#8a3226','#b08a3a','#3f6a70','#6e7f42','#a8a08a','#7a4a2c','#40506c'][k*997%7|0]);if(vv>.52&&vv<.68)c=mix(c,hex('#d8d0b8'),.75);return mix(c,[20,16,12],hash(i,j,15)*.3+(f>.7?.3:0))});
 // альфа-текстуры: ветки, листва, трава
 const A=(w,h,draw)=>make(w,h,null,{draw});
 T.needles=A(N,N,(x,w,h)=>{x.clearRect(0,0,w,h);const c=['#141f18','#1d2d20','#283b27','#35492e','#465936'];x.fillStyle='#16221a';for(let i=0;i<w;i++){const e=h*.6+hash(i>>2,1,231)*h*.3+hash(i,2,231)*h*.08;x.fillRect(i,0,1,e)}for(let k=0;k<2300;k++){const a=hash(k,1,232)*w|0,t=hash(k,2,232),b=t*h*.93|0,l=4+hash(k,3,232)*10|0;if(b+l>h*.6+hash(a>>2,1,231)*h*.36)continue;x.fillStyle=c[clamp(hash(k,4,232)*3.4+t*1.9,0,4)|0];for(let q=0;q<l;q++)x.fillRect((a+(q*(hash(k,5,232)-.5))|0+w)%w,b+q,1,1)}});
 const leaf=(cs,s)=>A(N,N,(x,w,h)=>{x.clearRect(0,0,w,h);for(let k=0;k<430;k++){const a=hash(k,1,s)*6.283,r=Math.sqrt(hash(k,2,s))*w*.44,px=w/2+Math.cos(a)*r,py=h/2+Math.sin(a)*r*.92,z=2+hash(k,3,s)*4|0;x.fillStyle=cs[clamp((1-py/h)*2.6+hash(k,4,s)*2.4,0,cs.length-1)|0];x.save();x.translate(px|0,py|0);x.rotate(hash(k,5,s)*6);x.fillRect(-z,-z/2|0,z*2,z);x.restore()}});
 T.leafA=leaf(['#4a3013','#7a5118','#a5711f','#c8922c','#e2b34c'],241);T.leafB=leaf(['#23260f','#3a3c18','#565522','#777030','#978a42'],251);
 T.blades=A(64,64,(x,w,h)=>{x.clearRect(0,0,w,h);for(let k=0;k<46;k++){const a=6+hash(k,1,261)*52,l=22+hash(k,2,261)*40,d=(hash(k,3,261)-.5)*18,q=hash(k,4,261);for(let i=0;i<l;i++){const t=i/l;x.fillStyle=t<.3?'#45401f':t<.7?(q>.5?'#7d7235':'#6a642c'):(q>.4?'#b09b57':'#978647');x.fillRect(a+d*t*t|0,h-1-i,t<.55?2:1,1)}if(q>.78){x.fillStyle='#c9b271';x.fillRect(a+d-1|0,h-1-l|0,3,6)}}});
 T.bush=leaf(['#1c1f10','#2e3218','#454a22','#5f6130','#8a5a2a'],271);
 const text=(t,bg,fg,s,w=256,h=64,f=44)=>make(w,h,(u,v,i,j)=>{const k=fbm(u,v,4,s,4);return mix(hex(bg),hex('#3a2418'),smooth(.52,.72,k)*.8)},{draw(x){x.fillStyle=fg;x.font=`900 ${f}px "Russo One",Impact,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2+3);x.globalCompositeOperation='source-atop';for(let i=0;i<w*h/26;i++){x.fillStyle=hash(i,1,s)>.5?'#2c1a1299':bg+'cc';x.fillRect(hash(i,2,s)*w|0,hash(i,3,s)*h|0,1+hash(i,4,s)*4|0,1+hash(i,5,s)*3|0)}},clamp:true});
 T.sShop=text('ПРОДУКТЫ','#33545a','#e6d9b4',281);T.sGas=text('АЗС','#7c2f22','#eadfbf',291,128,64,50);T.sStop=text('СТОП','#8a2a20','#e8dcc2',301,128,64,42);T.sGate=text('ВЫХОД ЗАКРЫТ','#c08a28','#17130f',311,512,64,46);
 T.hazard=make(64,64,(u,v,i,j)=>{const s=((u*2+v*2)%1)<.5;return mix(hex(s?'#b8892c':'#1a1817'),rustAt(u,v,321),smooth(.5,.62,fbm(u,v,4,322,4))*.8)});
 T.label=make(64,32,(u,v,i,j)=>{if(v<.12||v>.88)return hex('#b9bcb4');if(v>.36&&v<.62&&u%.5>.08&&u%.5<.4)return hash(i>>1,j,331)>.4?hex('#efe4c4'):hex('#6b2a20');return mix(hex('#ffffff'),hex('#c8c0b0'),hash(i,j,332)*.6)});
 T.skin=make(32,32,(u,v,i,j)=>ramp(P('#3a322a','#51463a','#685a49'),hash(i,j,341)*.4+fbm(u,v,4,342,3)*.7));
 T.paper=make(64,64,(u,v,i,j)=>{if(v>.14&&v<.86&&(v*18)%1<.35&&u>.12&&u<.6+hash(v*18|0,1,351)*.3&&hash(i>>1,j,352)>.25)return hex('#4a4036');return ramp(P('#9a8d6c','#b9ab86','#cdc09b'),fbm(u,v,3,353,4)+.1)});
 T.cross=make(32,32,(u,v)=>{const a=Math.abs(u-.5),b=Math.abs(v-.5);return(a<.1&&b<.3)||(b<.1&&a<.3)?hex('#a83224'):hex('#d9d2bd')});
 return T}
