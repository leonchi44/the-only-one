// Небо, туман, свет и обработка кадра
import * as THREE from './three.js';
import {textures,clamp,lerp} from './tex.js';
const C=c=>new THREE.Color(c);
export const U={uTime:{value:0},uSunDir:{value:new THREE.Vector3(0,1,0)},uSunVis:{value:new THREE.Vector3(0,1,0)},uHor:{value:C('#fff')},uZen:{value:C('#fff')},uFogSun:{value:C('#fff')},uSunCol:{value:C('#fff')},uFogD:{value:.01},uStars:{value:0},uMoon:{value:new THREE.Vector3(0,-1,0)},uCloud:{value:.5},uSnow:{value:0},uWet:{value:0},uRain:{value:0},uWindS:{value:1},uLeaf:{value:C('#c08038')},uLeaf2:{value:C('#c0a038')},uLeafK:{value:0},uBare:{value:0},uGr:{value:C('#ffffff')},uFl:{value:0},uBio:{value:null},uRoof:{value:null},uSpl:{value:null},uHt:{value:null},uCave:{value:0},uCov:{value:1},uDist:{value:1}};
export const WIN=1024;const LOWQ=VIEW.low;
const SKY=`
uniform vec3 uSunVis,uHor,uZen,uFogSun; uniform float uFogD,uCave;
vec3 fogCol(vec3 d){float s=max(dot(d,uSunVis),0.);return mix(uHor,uFogSun,pow(s,6.)*.62*(1.-clamp(d.y,0.,1.)*.5));}
vec3 skyBase(vec3 d){float y=max(d.y,0.);return mix(fogCol(d),uZen,1.-exp(-y*2.6));}`;
// туман: гуще у земли, теплее в сторону солнца
THREE.ShaderChunk.fog_pars_vertex='varying vec3 vFogW;';
THREE.ShaderChunk.fog_vertex='vFogW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;';
THREE.ShaderChunk.fog_pars_fragment='varying vec3 vFogW;'+SKY+`
float fogAmt(vec3 w){float d=length(w),k=.03,y=w.y/max(d,.001);float t=abs(y)<.002?d:(1.-exp(-d*y*k))/(y*k);return 1.-exp(-uFogD*exp(-max(cameraPosition.y,0.)*k)*max(t,0.));}`;
THREE.ShaderChunk.fog_fragment='{vec3 fd=normalize(vFogW);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogCol(fd),fogAmt(vFogW)*(1.-uCave));}';
// снег ложится на верхние грани, дождь темнит и даёт отблеск неба; под крышей сухо
export const COVER=`uniform float uSnow,uWet,uCov;uniform sampler2D uBio;uniform highp sampler2D uRoof;
float cvh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float cvn(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(cvh(i),cvh(i+vec2(1,0)),f.x),mix(cvh(i+vec2(0,1)),cvh(i+vec2(1,1)),f.x),f.y);}
float openSky(vec3 w){vec2 d=abs(w.xz-cameraPosition.xz);if(max(d.x,d.y)>62.)return 1.;return step(texelFetch(uRoof,ivec2(mod(floor(w.xz),128.)),0).r-.35,w.y);}
float snowAt(vec3 w){return max(uSnow,texture2D(uBio,w.xz/1024.).r);}
`;
export function fx(m,edit,key='',cover=false){if(cover)key+='cv';m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);if(cover)s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+COVER).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 vec3 cW=vFogW+cameraPosition;float cU=dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz),cO=openSky(cW)*uCov,cN=cvn(cW.xz*2.3)*.6+cvn(cW.xz*7.)*.4,cS=snowAt(cW)*cO*smoothstep(.25,.7,cU+(cN-.5)*.35);
 float cR=uWet*cO*(1.-cS);diffuseColor.rgb*=1.-cR*.42;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.72,.82)*(.9+cN*.16),clamp(cS*1.25,0.,1.));`).replace('#include <opaque_fragment>',`outgoingLight+=skyBase(vec3(0.,.6,.8))*cR*max(cU,0.)*pow(1.-clamp(-normalize(vFogW).y,0.,1.),3.)*.5;
#include <opaque_fragment>`);edit&&edit(s)};m.customProgramCacheKey=()=>'fx'+key;return m}
export const WIND=`uniform float uTime,uWindS;
float gust(vec2 p){float t=uTime;return (sin(t*.7+p.x*.05+p.y*.03)*.5+.5+sin(t*2.1+p.x*.21)*.22+(uWindS-1.)*.55*(1.+sin(t*4.3+p.x*.4)*.3))*mix(.7,1.,min(uWindS,1.))*max(.5,uWindS*.75);}
`;
export const T=textures(),M={};
const SC={wall:10,concrete:3,plaster:4,asphalt:4,tile:2.4,rust:2,roof:2.4,brick:2.2,metal:2.5,steel:2.5,goods:0,bark:1.2};
export const scaleOf=k=>SC[k]||2;
const lam=(k,o={})=>fx(new THREE.MeshLambertMaterial({map:T[k],vertexColors:true,...o}),null,'',!o.transparent);
for(const k of['concrete','wall','plaster','plank','blue','green','grey','rust','metal','steel','brick','tile','roof','bark','birch','cloth','white','rubber','goods','sShop','sGas','sStop','sGate','hazard','label','skin','paper','cross','asphalt','dirt'])M[k]=lam(k);
// в шахте свет неба гаснет с глубиной, остаются только лампы
const cav=k=>fx(new THREE.MeshLambertMaterial({map:T[k],vertexColors:true,side:k=='concrete'?THREE.DoubleSide:THREE.FrontSide}),s=>{s.vertexShader='varying float vAmb;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAmb=exp(min(position.z,0.)/5.);');s.fragmentShader='varying float vAmb;\n'+s.fragmentShader.replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n#if defined(RE_IndirectDiffuse)\nirradiance*=vAmb;\n#endif')},'cave');M.cave=cav('concrete');M.cwood=cav('plank');M.csteel=cav('steel');for(const k of['cave','cwood','csteel'])M[k].shadowSide=THREE.DoubleSide;M.quartz=lam('white');
for(const k in M)M[k].shadowSide=THREE.DoubleSide;M.cloth.side=THREE.DoubleSide;M.roof.side=THREE.DoubleSide;
M.glass=lam('glass',{transparent:true,depthWrite:false,side:THREE.DoubleSide});
M.glow=fx(new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true}));
M.dark=fx(new THREE.MeshBasicMaterial({color:0x050505}));

// ===== небо =====
export const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,
 vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 vD;uniform float uTime,uStars,uCloud,uWindS,uFl;uniform vec3 uSunCol,uMoon;`+SKY+`
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*n(p);p=p*2.07+vec2(3.1,1.7);a*=.52;}return r;}
float cloud(vec2 p){vec2 w=vec2(fb(p*.9+3.),fb(p*.9+8.));return fb(p+w*.55);}
void main(){vec3 d=normalize(vD);vec3 c=skyBase(d);float s=max(dot(d,uSunVis),0.);float cl=0.;
 if(d.y>.0){float wd=uTime*.0045*(.5+uWindS*.7);
  vec2 ci=d.xz/(d.y+.3)*vec2(2.2,.7)+vec2(wd*.6,0.);float cr=smoothstep(.52,.9,fb(ci*1.6+fb(ci)*1.2))*smoothstep(.05,.4,d.y);c=mix(c,uHor*.75+uSunCol*(.05+.12*pow(s,6.)),cr*.4*(1.-uCloud*.6));
  vec2 p=d.xz/(d.y+.14)*1.35+vec2(wd,wd*.4);float q=cloud(p);vec2 L=uSunVis.xz*.16;float sh=(cloud(p+L)+cloud(p+L*2.2))*.5;float th=1.02-uCloud;cl=smoothstep(th,th+.26,q+.1)*smoothstep(.0,.16,d.y);
  float den=smoothstep(th,th+.55,q+.1),lit=clamp((q-sh)*3.6+.55,0.,1.)*(1.-den*.45);float rim=pow(s,5.)*(1.-den);
  vec3 dk=mix(uHor*.55+uZen*.4,uHor*.3+uZen*.22,den),lt=uHor*1.05+uSunCol*(.085+.22*pow(s,3.));vec3 cc=mix(dk,lt,lit)+uSunCol*rim*.38;cc+=vec3(.55,.62,.8)*uFl*(.4+q);c=mix(c,cc,cl*.94);}
 float up=smoothstep(-.02,.02,d.y);c+=uSunCol*(smoothstep(.99955,.9998,s)*26.+pow(s,420.)*2.4+pow(s,40.)*.16)*(1.-cl*.92)*up*smoothstep(-.06,.02,uSunVis.y);
 float m=max(dot(d,uMoon),0.);vec3 mc=vec3(.75,.82,.95);float disc=smoothstep(.9991,.9993,m);float cr=n(d.xy*90.)*.4+.6;c+=mc*(disc*1.5*cr+pow(m,160.)*.1)*(1.-cl*.8)*uStars;
 if(uStars>.01&&d.y>0.){vec3 a=d*170.;vec3 g=floor(a);float r=h(g.xy+g.z*17.);float st=step(.9965,r)*smoothstep(.5,.1,length(fract(a)-.5));c+=vec3(.8,.88,1.)*st*uStars*(1.-cl)*(.5+.5*sin(uTime*2.+r*900.))*smoothstep(0.,.25,d.y);float mw=pow(1.-abs(dot(d,normalize(vec3(.5,.35,-.8)))),7.);c+=vec3(.10,.12,.19)*mw*fb(d.xz*5.+d.y*3.)*uStars*(1.-cl);}
 c*=1.-uCave*.0;gl_FragColor=vec4(c,0.);}`}));
sky.frustumCulled=false;sky.renderOrder=-10;

// ===== вода: одна плоскость на весь мир, глубину берёт из карты высот =====
export const waterMat=(wy,flat)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,uFlat:{value:flat||0}},
 vertexShader:'varying vec3 vW;varying vec3 vFogW;varying float vE;attribute float edge;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vE=edge;vec4 mvPosition=viewMatrix*w;vFogW=w.xyz-cameraPosition;gl_Position=projectionMatrix*mvPosition;}',
 fragmentShader:'varying vec3 vW;varying float vE;uniform float uTime,uRain,uWindS,uFlat,uStars;uniform vec3 uSunCol,uMoon;uniform sampler2D uHt;'+THREE.ShaderChunk.fog_pars_fragment+COVER+`
float n(vec2 p){return cvn(p);}
float wv(vec2 p,float t){return n(p*.55+vec2(t*.32,t*.2))*1.3+n(p*1.5-vec2(t*.5,-t*.3))*.55+n(p*3.9+vec2(-t*.7,t*.9))*.22+n(p*9.+vec2(t*1.3,t))*.08;}
float hts(vec2 p){vec2 u=p*.5,i=floor(u),f=u-i;ivec2 q=ivec2(i);float a=texelFetch(uHt,q&511,0).r,b=texelFetch(uHt,(q+ivec2(1,0))&511,0).r,c=texelFetch(uHt,(q+ivec2(0,1))&511,0).r,d=texelFetch(uHt,(q+ivec2(1,1))&511,0).r;return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
void main(){vec2 p=vW.xz;float D=length(vFogW);float dep=uFlat>.5?.25:vW.y-hts(p);if(dep<-.12)discard;float am=(uFlat>.5?.05:.34)*(.45+uWindS*.6)*smoothstep(-.1,.8,dep+.4);float e=.07+D*.004,t=uTime;
 float h0=wv(p,t),hx=wv(p+vec2(e,0.),t),hz=wv(p+vec2(0.,e),t);vec3 N=normalize(vec3((h0-hx)/e*am*.42,1.,(h0-hz)/e*am*.42));
 if(uRain>.02&&D<34.){for(int k=0;k<2;k++){vec2 c=p*1.7+float(k)*7.3,i=floor(c),f=fract(c)-.5;float r=cvh(i+floor(uTime*1.6+cvh(i)*9.)),ph=fract(uTime*1.6+cvh(i)*9.);vec2 o=f-(vec2(cvh(i+r*7.),cvh(i+r*3.))-.5)*.5;float l=length(o);float w=sin((l-ph*.5)*46.)*smoothstep(.07,.0,abs(l-ph*.5))*(1.-ph)*step(r,uRain);N.xz+=o/max(l,.01)*w*.5;}N=normalize(N);}
 vec3 V=normalize(vFogW);vec3 R=reflect(V,N);R.y=abs(R.y);float f=.025+.975*pow(1.-max(dot(-V,N),0.),5.);
 vec3 deep=uHor*vec3(.05,.1,.11)+vec3(.004,.012,.013),shal=uHor*vec3(.24,.32,.25)+vec3(.02,.03,.02);vec3 body=mix(shal,deep,smoothstep(.1,2.4,dep));vec3 sk=skyBase(R)*.95;vec3 c=mix(body,sk,f);
 vec3 Ls=mix(uSunVis,uMoon,step(.5,uStars));vec3 H=normalize(Ls-V);float nh=max(dot(N,H),0.);float sp=pow(nh,900.)*26.+pow(nh,160.)*1.5;float gl=step(.93,n(p*7.+t*1.7)*n(p*5.-t*1.3)*1.9)*pow(nh,36.)*9.;c+=uSunCol*(sp+gl)*(1.-uCave)*mix(1.,.45,uStars)*smoothstep(0.,.06,Ls.y);
 float fo=0.;if(uFlat<.5){float sh=dep+sin(uTime*.9+n(p*.3)*9.)*.07;fo=smoothstep(.34,.03,sh)*step(.42,n(p*4.6+vec2(uTime*.25,0.))+smoothstep(.16,.0,sh)*.35);c=mix(c,uHor*.85+uSunCol*.06,fo*.55);}
 float ice=smoothstep(.45,.8,snowAt(vW)*(uFlat>.5?1.:.95))*smoothstep(3.6,.1,dep-n(p*.35)*2.);c=mix(c,uHor*.72+uSunCol*.07+n(p*3.)*.05,ice*.82);
 float al=uFlat>.5?smoothstep(0.,.35,vE+(n(p*1.7)-.5)*.35)*max(f,.45)*(.35+uWet*.65):clamp(smoothstep(-.06,.12,dep)*mix(.55,.985,smoothstep(.0,1.5,dep))+f*.4+fo*.3+ice*.5,0.,1.);gl_FragColor=vec4(mix(c,fogCol(V),fogAmt(vFogW)),al*(1.-uCave*.0));}`});

// ===== время суток =====
const K=[//t   зенит     горизонт  к солнцу  солнце    сила небо      земля     сила туман яркость
 [0,'#04060c','#0c1219','#141c26','#93a9cc',.62,'#4a5f80','#1c1c1a',1.5,.0125,1.5],
 [5,'#070a13','#121821','#1c222b','#93a9cc',.5,'#4a5f80','#1c1c1a',1.5,.0135,1.45],
 [6.3,'#26303f','#6d5a50','#c9743c','#ff8f48',1.5,'#5d6a7c','#2c241b',1.3,.0165,1.2],
 [7.6,'#465867','#a08f78','#f0b26c','#ffc083',4.2,'#7f8f9c','#4a3b28',1.75,.0125,1.02],
 [11,'#4f6877','#959a8f','#cfc3a0','#fff0d2',5,'#93a3ac','#57482f',2,.0082,.95],
 [16,'#4d5e6b','#a19680','#e0b67c','#ffdca6',4.6,'#8c98a0','#57462d',1.85,.0088,.98],
 [18.3,'#39404f','#9c6a4c','#ee7f36','#ff9148',3.3,'#6b6f80','#40301f',1.4,.011,1.08],
 [19.6,'#1a2031','#4a3a3c','#8a4630','#ff6a34',.7,'#474f64','#241d18',1,.0125,1.28],
 [21,'#05080f','#0e141c','#161d27','#93a9cc',.6,'#4a5f80','#1c1c1a',1.5,.0125,1.5],
 [24,'#04060c','#0c1219','#141c26','#93a9cc',.62,'#4a5f80','#1c1c1a',1.5,.0125,1.5]].map(k=>k.map(v=>typeof v=='string'?C(v):v));
const GT=new THREE.Color();
export const sun=new THREE.DirectionalLight(0xffffff,4),hemi=new THREE.HemisphereLight(0xffffff,0x444444,2),env={exposure:1,sunI:4,hemiI:2,night:0};
export function setTime(t,gloom=0,W0={}){let i=0;while(K[i+1][0]<t)i++;const a=K[i],b=K[i+1],f=(t-a[0])/(b[0]-a[0]),c=(n,o)=>o.copy(a[n]).lerp(b[n],f),v=n=>lerp(a[n],b[n],f);
 c(1,U.uZen.value);c(2,U.uHor.value);c(3,U.uFogSun.value);c(4,U.uSunCol.value);sun.color.copy(U.uSunCol.value);env.sunI=v(5)*(1-gloom*.75);c(6,hemi.color);c(7,hemi.groundColor);env.hemiI=v(8)*1.9;U.uFogD.value=v(9)*(1+gloom*.55)*(W0.fog??1);env.exposure=v(10)*1.12;
 const h=(t-6)/12*Math.PI,el=Math.sin(h)*(.72+(W0.sun||0)*.3),az=Math.cos(h);U.uSunVis.value.set(az*.93,el,.42+.2*Math.sin(h)).normalize();const day=t>5.9&&t<19.9;env.night=clamp(1-Math.min(Math.abs(t-6.2)<.9?(t-5.3)/1.8:1,t>19?(20.6-t)/1.6:1));if(t<5.3||t>20.6)env.night=1;
 const mh=((t+24-19)%24)/11*Math.PI;U.uMoon.value.set(Math.cos(mh)*.8,Math.max(.12,Math.sin(mh)*.75),-.5).normalize();U.uStars.value=env.night*(1-gloom*.8);U.uCloud.value=W0.cloud??(.52+gloom*.35);const g2=gloom*.6;for(const k of['uZen','uHor','uFogSun','uSunCol']){const c=U[k].value,l=(c.r+c.g+c.b)/3;c.lerp(GT.setRGB(l*.93,l*.98,l*1.06),g2*(k=='uFogSun'||k=='uSunCol'?1:.7))}
 U.uSunDir.value.copy(day?U.uSunVis.value:U.uMoon.value);if(U.uSunDir.value.y<.09){U.uSunDir.value.y=.09;U.uSunDir.value.normalize()}}

// ===== кадр: свечение, лучи солнца, цвет, зерно =====
{const C0=THREE.ShaderChunk.shadowmap_pars_fragment,a=C0.indexOf('float getShadow('),b=C0.indexOf('vec2 cubeToUV');THREE.ShaderChunk.shadowmap_pars_fragment=C0.slice(0,a)+`float getShadow(sampler2D shadowMap,vec2 mapSize,float shadowIntensity,float shadowBias,float shadowRadius,vec4 shadowCoord){
 vec3 c=shadowCoord.xyz/shadowCoord.w;c.z+=shadowBias;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;vec2 px=1./mapSize;float an=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an));
 float zb=0.,nb=0.;for(int i=0;i<${LOWQ?4:8};i++){float r=sqrt((float(i)+.5)/${LOWQ?'4.':'8.'}),q=float(i)*2.4;vec2 o=R*vec2(cos(q),sin(q))*r*${LOWQ?'2.5':'9.'}*px;float z=unpackRGBAToDepth(texture2D(shadowMap,c.xy+o));if(z<c.z){zb+=z;nb+=1.;}}if(nb<.5)return 1.;zb/=nb;
 float w=clamp((c.z-zb)*${LOWQ?'260.':'900.'},${LOWQ?'1.1':'1.3'},${LOWQ?'4.':'16.'});float s=0.;for(int i=0;i<${LOWQ?6:16};i++){float r=sqrt((float(i)+.5)/${LOWQ?'6.':'16.'}),q=float(i)*2.4;vec2 o=R*vec2(cos(q),sin(q))*r*w*px;s+=step(c.z,unpackRGBAToDepth(texture2D(shadowMap,c.xy+o)));}
 vec2 e=smoothstep(.5,.42,abs(c.xy-.5));return mix(1.,s/${LOWQ?'6.':'16.'},shadowIntensity*e.x*e.y);}
`+C0.slice(b)}
const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const cam0=new THREE.Camera(),scn=new THREE.Scene(),quad=new THREE.Mesh(tri);quad.frustumCulled=false;scn.add(quad);
const pass=(fs,u)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+fs});
export class Post{
 constructor(r,q){this.r=r;this.q=q;const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
  this.main=new THREE.WebGLRenderTarget(4,4,{...o,samples:q?4:0});this.vm=new THREE.WebGLRenderTarget(4,4,{...o,samples:q?4:0});if(q){this.main.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);this.ao=new THREE.WebGLRenderTarget(4,4,{type:THREE.UnsignedByteType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});this.ao2=this.ao.clone()}this.a=new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false});this.b=this.a.clone();this.ray=this.a.clone();this.src=this.a.clone();
  const t=()=>({value:null}),px={value:new THREE.Vector2()};this.px=px;this.sunP={value:new THREE.Vector3()};
  this.mSrc=pass(`uniform sampler2D t,vm;uniform vec2 px;void main(){vec4 a=min(texture2D(t,v+px*vec2(-1.,-1.)),8.)+min(texture2D(t,v+px*vec2(1.,-1.)),8.)+min(texture2D(t,v+px*vec2(-1.,1.)),8.)+min(texture2D(t,v+px),8.);gl_FragColor=a*.25;vec4 h=texture2D(vm,v);gl_FragColor=mix(gl_FragColor,vec4(min(h.rgb,8.),1.),clamp(h.a,0.,1.));}`,{t:t(),vm:t(),px});
  this.mBlur=pass(`uniform sampler2D t;uniform vec2 d;uniform float th;vec3 g(vec2 p){vec3 c=texture2D(t,p).rgb;float l=max(c.r,max(c.g,c.b));return th>0.?c*smoothstep(th,th*2.4,l):c;}void main(){vec3 c=g(v)*.2;c+=(g(v+d*1.4)+g(v-d*1.4))*.17;c+=(g(v+d*3.3)+g(v-d*3.3))*.12;c+=(g(v+d*5.6)+g(v-d*5.6))*.07;c+=(g(v+d*8.4)+g(v-d*8.4))*.04;gl_FragColor=vec4(c,1.);}`,{t:t(),d:{value:new THREE.Vector2()},th:{value:0}});
  this.mRay=pass(`uniform sampler2D t;uniform vec3 s;uniform float asp;void main(){vec2 d=(s.xy-v)/${q?28:14}.*.86;vec2 p=v+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);float w=1.;vec3 c=vec3(0.);for(int i=0;i<${q?28:14};i++){vec4 x=texture2D(t,p);float r=length((p-s.xy)*vec2(asp,1.));c+=(1.-clamp(x.a,0.,1.))*min(x.rgb,2.5)*smoothstep(.7,.0,r)*w;w*=${q?'.955':'.91'};p+=d;}gl_FragColor=vec4(c/${q?28:14}.*s.z,1.);}`,{t:t(),s:this.sunP,asp:{value:1}});
  if(q){this.mAO=pass(`uniform sampler2D d;uniform vec2 px,pj;uniform vec2 nf;float lz(vec2 p){float z=texture2D(d,p).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}vec3 ps(vec2 p){float z=lz(p);return vec3((p*2.-1.)*pj*z,-z);}
   void main(){vec3 P=ps(v);if(-P.z>90.){gl_FragColor=vec4(1.);return;}vec3 a=ps(v+vec2(px.x,0.))-P,b=P-ps(v-vec2(px.x,0.)),c=ps(v+vec2(0.,px.y))-P,e=P-ps(v-vec2(0.,px.y));vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));float an=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float o=0.;float R=.75;
   for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.),q=float(i)*2.4+an;vec2 u=v+vec2(cos(q),sin(q))*r*R/pj/-P.z*.5;vec3 D=ps(u)-P;float l2=dot(D,D);o+=max(0.,dot(D,N)-.03-.002*-P.z)/(l2+.06)*smoothstep(R*R*2.6,0.,l2);}gl_FragColor=vec4(vec3(clamp(1.-o*.17,0.,1.)),1.);}`,{d:t(),px,pj:{value:new THREE.Vector2()},nf:{value:new THREE.Vector2()}});
   this.mAB=pass(`uniform sampler2D t;uniform vec2 px;void main(){float s=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++)s+=texture2D(t,v+(vec2(float(x),float(y))+.5)*px*2.).r;gl_FragColor=vec4(vec3(s/16.),1.);}`,{t:t(),px})}
  this.mOut=pass(`uniform sampler2D t,bl,ry,vm,ao;uniform float cold,gx;uniform float uRain,uSnow;uniform float ex,time,hurt,wet,asp;uniform vec2 res;
   vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   float by(vec2 p){ivec2 i=ivec2(mod(p,4.));int k=i.x+i.y*4;float m[16];m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;for(int j=0;j<16;j++)if(j==k)return m[j]/16.-.47;return 0.;}
   void main(){vec2 q=v-.5;float r2=dot(q*vec2(min(asp,1.6)/1.6,1.),q);vec2 ca=q*r2*.012;vec3 c=vec3(texture2D(t,v+ca).r,texture2D(t,v).g,texture2D(t,v-ca).b);
   ${q?'c*=mix(1.,texture2D(ao,v).r,.92);':''}vec4 hv=texture2D(vm,v);c=mix(c,hv.rgb,clamp(hv.a,0.,1.));c+=texture2D(bl,v).rgb*.8+texture2D(ry,v).rgb*1.1;c*=ex*(1.-smoothstep(.12,.7,r2)*.6);
   float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.84);c=mix(c*vec3(.86,1.,1.1),c*vec3(1.07,1.,.9),smoothstep(.02,.55,l));c=aces(c*.82);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.2);
   c=mix(c,vec3(.42,.03,.02),hurt*smoothstep(.06,.42,r2));vec2 fp=gl_FragCoord.xy;float g=fract(sin(dot(fp+fract(time)*91.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*.028;if(cold>.01){float fr=smoothstep(.12,.62,r2+fract(sin(dot(floor(v*vec2(asp,1.)*70.),vec2(12.9,78.2)))*437.)*.07);c=mix(c,vec3(.72,.84,.95),fr*cold*.75);}c=floor(c*56.+by(fp)+.5)/56.;gl_FragColor=vec4(c,1.);}`,{t:t(),bl:t(),ry:t(),ex:{value:1},time:U.uTime,hurt:{value:0},wet:{value:0},asp:{value:1},vm:t(),ao:t(),cold:{value:0},gx:{value:1},uRain:U.uRain,uSnow:U.uSnow,res:{value:new THREE.Vector2()}})}
 size(w,h){this.w=w;this.h=h;this.main.setSize(w,h);this.vm.setSize(w,h);if(this.ao){this.ao.setSize(w>>1,h>>1);this.ao2.setSize(w>>1,h>>1)}const a=Math.max(8,w>>2),b=Math.max(8,h>>2);for(const t of[this.a,this.b,this.ray,this.src])t.setSize(a,b);this.px.value.set(1/w,1/h);this.mRay.uniforms.asp.value=this.mOut.uniforms.asp.value=w/h}
 go(m,t){quad.material=m;this.r.setRenderTarget(t);this.r.render(scn,cam0)}
 render(scene,cam,vm){const r=this.r,m=this;r.setRenderTarget(m.main);r.autoClear=true;r.render(scene,cam);r.setRenderTarget(m.vm);r.setClearColor(0,0);if(vm){U.uCov.value=0;r.shadowMap.autoUpdate=false;r.render(vm,cam);r.shadowMap.autoUpdate=true;U.uCov.value=1}else r.clear();r.autoClear=false;if(m.q){const A=m.mAO.uniforms;A.d.value=m.main.depthTexture;A.pj.value.set(1/cam.projectionMatrix.elements[0],1/cam.projectionMatrix.elements[5]);A.nf.value.set(cam.near,cam.far);m.go(m.mAO,m.ao);m.mAB.uniforms.t.value=m.ao.texture;m.go(m.mAB,m.ao2);m.mOut.uniforms.ao.value=m.ao2.texture}m.mOut.uniforms.vm.value=m.mSrc.uniforms.vm.value=m.vm.texture;
  m.mSrc.uniforms.t.value=m.main.texture;m.go(m.mSrc,m.src);const B=m.mBlur.uniforms;B.t.value=m.src.texture;B.th.value=1.1;B.d.value.set(1/(m.w>>2),0);m.go(m.mBlur,m.a);B.th.value=0;B.t.value=m.a.texture;B.d.value.set(0,1/(m.h>>2));m.go(m.mBlur,m.b);
  const p=U.uSunVis.value.clone().multiplyScalar(500).add(cam.position).project(cam),f=new THREE.Vector3();cam.getWorldDirection(f);const k=f.dot(U.uSunVis.value);m.sunP.value.set(p.x*.5+.5,p.y*.5+.5,k>0?clamp((k-.25)*2)*clamp(U.uSunVis.value.y*9+.6)*clamp(1-env.night):0);m.mRay.uniforms.t.value=m.src.texture;m.go(m.mRay,m.ray);
  const O=m.mOut.uniforms;O.t.value=m.main.texture;O.bl.value=m.b.texture;O.ry.value=m.ray.texture;m.go(m.mOut,null)}
}
