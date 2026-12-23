// Небо, туман, свет и обработка кадра
import * as THREE from './three.js';
import {textures,clamp,lerp} from './tex.js';
const C=c=>new THREE.Color(c);
export const U={uTime:{value:0},uSunDir:{value:new THREE.Vector3(0,1,0)},uSunVis:{value:new THREE.Vector3(0,1,0)},uHor:{value:C('#fff')},uZen:{value:C('#fff')},uFogSun:{value:C('#fff')},uSunCol:{value:C('#fff')},uFogD:{value:.01},uStars:{value:0},uMoon:{value:new THREE.Vector3(0,-1,0)},uCloud:{value:.5}};
const SKY=`
uniform vec3 uSunVis,uHor,uZen,uFogSun; uniform float uFogD;
vec3 fogCol(vec3 d){float s=max(dot(d,uSunVis),0.);return mix(uHor,uFogSun,pow(s,6.)*.62*(1.-clamp(d.y,0.,1.)*.5));}
vec3 skyBase(vec3 d){float y=max(d.y,0.);return mix(fogCol(d),uZen,1.-exp(-y*2.6));}`;
// туман: гуще у земли, теплее в сторону солнца
THREE.ShaderChunk.fog_pars_vertex='varying vec3 vFogW;';
THREE.ShaderChunk.fog_vertex='vFogW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;';
THREE.ShaderChunk.fog_pars_fragment='varying vec3 vFogW;'+SKY+`
float fogAmt(vec3 w){float d=length(w),k=.03,y=w.y/max(d,.001);float t=abs(y)<.002?d:(1.-exp(-d*y*k))/(y*k);return 1.-exp(-uFogD*exp(-max(cameraPosition.y,0.)*k)*max(t,0.));}`;
THREE.ShaderChunk.fog_fragment='{vec3 fd=normalize(vFogW);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogCol(fd),fogAmt(vFogW));}';
export function fx(m,edit,key=''){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);edit&&edit(s)};m.customProgramCacheKey=()=>'fx'+key;return m}
export const WIND=`uniform float uTime;
float gust(vec2 p){return sin(uTime*.7+p.x*.05+p.y*.03)*.5+.5+sin(uTime*2.1+p.x*.21)*.22;}
`;
export const T=textures(),M={};
const SC={wall:10,concrete:3,plaster:4,asphalt:4,tile:2.4,rust:2,roof:2.4,brick:2.2,metal:2.5,steel:2.5,goods:0,bark:1.2};
export const scaleOf=k=>SC[k]||2;
const lam=(k,o={})=>fx(new THREE.MeshLambertMaterial({map:T[k],vertexColors:true,...o}));
for(const k of['concrete','wall','plaster','plank','blue','green','grey','rust','metal','steel','brick','tile','roof','bark','birch','cloth','white','rubber','goods','sShop','sGas','sStop','sGate','hazard','label','skin','paper','cross','asphalt','dirt'])M[k]=lam(k);
for(const k in M)M[k].shadowSide=THREE.DoubleSide;M.cloth.side=THREE.DoubleSide;M.roof.side=THREE.DoubleSide;
M.glass=lam('glass',{transparent:true,depthWrite:false,side:THREE.DoubleSide});
M.glow=fx(new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true}));
M.dark=fx(new THREE.MeshBasicMaterial({color:0x050505}));

// ===== небо =====
export const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,
 vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 vD;uniform float uTime,uStars,uCloud;uniform vec3 uSunCol,uMoon;`+SKY+`
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*n(p);p=p*2.07+vec2(3.1,1.7);a*=.52;}return r;}
void main(){vec3 d=normalize(vD);vec3 c=skyBase(d);float s=max(dot(d,uSunVis),0.);float cl=0.;
 if(d.y>.0){vec2 p=d.xz/(d.y+.16)*1.5+vec2(uTime*.006,uTime*.003);float q=fb(p),q2=fb(p+uSunVis.xz*.22);cl=smoothstep(1.-uCloud,1.35-uCloud,q+.12)*smoothstep(.0,.2,d.y);
  float lit=clamp((q-q2)*3.+.5,0.,1.);vec3 cc=mix(uHor*.42+uZen*.22,uHor*1.05+uSunCol*(.06+.16*pow(s,3.)),lit);cc+=uSunCol*pow(s,24.)*.5*(1.-cl*.6);c=mix(c,cc,cl*.88);}
 float up=smoothstep(-.02,.02,d.y);c+=uSunCol*(smoothstep(.99955,.9998,s)*26.+pow(s,420.)*2.4+pow(s,40.)*.16)*(1.-cl*.92)*up*smoothstep(-.06,.02,uSunVis.y);
 float m=max(dot(d,uMoon),0.);vec3 mc=vec3(.75,.82,.95);float disc=smoothstep(.9991,.9993,m);float cr=n(d.xy*90.)*.4+.6;c+=mc*(disc*1.5*cr+pow(m,160.)*.1)*(1.-cl*.8)*uStars;
 if(uStars>.01&&d.y>0.){vec3 a=d*170.;vec3 g=floor(a);float r=h(g.xy+g.z*17.);float st=step(.9965,r)*smoothstep(.5,.1,length(fract(a)-.5));c+=vec3(.8,.88,1.)*st*uStars*(1.-cl)*(.5+.5*sin(uTime*2.+r*900.))*smoothstep(0.,.25,d.y);}
 gl_FragColor=vec4(c,0.);}`}));
sky.frustumCulled=false;sky.renderOrder=-10;

// ===== вода =====
export const waterMat=(op,rip)=>new THREE.ShaderMaterial({transparent:true,depthWrite:op>.8,uniforms:{...U,uOp:{value:op},uRip:{value:rip}},
 vertexShader:'varying vec3 vW;varying vec3 vFogW;varying float vE;attribute float edge;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vE=edge;vec4 mvPosition=viewMatrix*w;vFogW=w.xyz-cameraPosition;gl_Position=projectionMatrix*mvPosition;}',
 fragmentShader:'varying vec3 vW;varying float vE;uniform float uTime,uOp,uRip;uniform vec3 uSunCol;'+THREE.ShaderChunk.fog_pars_fragment+`
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=floor(vW.xz*22.)/22.;float t=uTime*uRip;float a=n(p*1.3+t*.35)+n(p*3.1-t*.5)*.5,b=n(p*1.3+vec2(9.,4.)-t*.3)+n(p*3.3+vec2(2.,7.)+t*.45)*.5;
 vec3 N=normalize(vec3((a-.75)*.1*(uRip+.12),1.,(b-.75)*.1*(uRip+.12)));vec3 V=normalize(vFogW);vec3 R=reflect(V,N);R.y=abs(R.y);float f=.04+.96*pow(1.-max(dot(-V,N),0.),4.);
 vec3 c=mix(uHor*.1+vec3(.008,.014,.011),skyBase(R)*.92,f);c+=uSunCol*pow(max(dot(R,uSunVis),0.),260.)*7.;
 float al=uOp*smoothstep(0.,.35,vE+(n(p*1.7)-.5)*.35);gl_FragColor=vec4(mix(c,fogCol(V),fogAmt(vFogW)),max(al*.86,al*f));}`});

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
export const sun=new THREE.DirectionalLight(0xffffff,4),hemi=new THREE.HemisphereLight(0xffffff,0x444444,2),env={exposure:1,sunI:4,hemiI:2,night:0};
export function setTime(t,gloom=0){let i=0;while(K[i+1][0]<t)i++;const a=K[i],b=K[i+1],f=(t-a[0])/(b[0]-a[0]),c=(n,o)=>o.copy(a[n]).lerp(b[n],f),v=n=>lerp(a[n],b[n],f);
 c(1,U.uZen.value);c(2,U.uHor.value);c(3,U.uFogSun.value);c(4,U.uSunCol.value);sun.color.copy(U.uSunCol.value);env.sunI=v(5)*(1-gloom*.75);c(6,hemi.color);c(7,hemi.groundColor);env.hemiI=v(8)*1.9;U.uFogD.value=v(9)*(1+gloom*.9);env.exposure=v(10)*1.12;
 const h=(t-6)/12*Math.PI,el=Math.sin(h)*.78,az=Math.cos(h);U.uSunVis.value.set(az*.93,el,.42+.2*Math.sin(h)).normalize();const day=t>5.9&&t<19.9;env.night=clamp(1-Math.min(Math.abs(t-6.2)<.9?(t-5.3)/1.8:1,t>19?(20.6-t)/1.6:1));if(t<5.3||t>20.6)env.night=1;
 const mh=((t+24-19)%24)/11*Math.PI;U.uMoon.value.set(Math.cos(mh)*.8,Math.max(.12,Math.sin(mh)*.75),-.5).normalize();U.uStars.value=env.night*(1-gloom*.8);U.uCloud.value=.52+gloom*.35;
 U.uSunDir.value.copy(day?U.uSunVis.value:U.uMoon.value);if(U.uSunDir.value.y<.09){U.uSunDir.value.y=.09;U.uSunDir.value.normalize()}}

// ===== кадр: свечение, лучи солнца, цвет, зерно =====
const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const cam0=new THREE.Camera(),scn=new THREE.Scene(),quad=new THREE.Mesh(tri);quad.frustumCulled=false;scn.add(quad);
const pass=(fs,u)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+fs});
export class Post{
 constructor(r,q){this.r=r;this.q=q;const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
  this.main=new THREE.WebGLRenderTarget(4,4,{...o,samples:q?4:0});this.a=new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false});this.b=this.a.clone();this.ray=this.a.clone();this.src=this.a.clone();
  const t=()=>({value:null}),px={value:new THREE.Vector2()};this.px=px;this.sunP={value:new THREE.Vector3()};
  this.mSrc=pass(`uniform sampler2D t;uniform vec2 px;void main(){vec4 a=min(texture2D(t,v+px*vec2(-1.,-1.)),8.)+min(texture2D(t,v+px*vec2(1.,-1.)),8.)+min(texture2D(t,v+px*vec2(-1.,1.)),8.)+min(texture2D(t,v+px),8.);gl_FragColor=a*.25;}`,{t:t(),px});
  this.mBlur=pass(`uniform sampler2D t;uniform vec2 d;uniform float th;vec3 g(vec2 p){vec3 c=texture2D(t,p).rgb;float l=max(c.r,max(c.g,c.b));return th>0.?c*smoothstep(th,th*2.4,l):c;}void main(){vec3 c=g(v)*.2;c+=(g(v+d*1.4)+g(v-d*1.4))*.17;c+=(g(v+d*3.3)+g(v-d*3.3))*.12;c+=(g(v+d*5.6)+g(v-d*5.6))*.07;c+=(g(v+d*8.4)+g(v-d*8.4))*.04;gl_FragColor=vec4(c,1.);}`,{t:t(),d:{value:new THREE.Vector2()},th:{value:0}});
  this.mRay=pass(`uniform sampler2D t;uniform vec3 s;uniform float asp;void main(){vec2 d=(s.xy-v)/${q?28:14}.*.86;vec2 p=v+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);float w=1.;vec3 c=vec3(0.);for(int i=0;i<${q?28:14};i++){vec4 x=texture2D(t,p);float r=length((p-s.xy)*vec2(asp,1.));c+=(1.-clamp(x.a,0.,1.))*min(x.rgb,2.5)*smoothstep(.7,.0,r)*w;w*=${q?'.955':'.91'};p+=d;}gl_FragColor=vec4(c/${q?28:14}.*s.z,1.);}`,{t:t(),s:this.sunP,asp:{value:1}});
  this.mOut=pass(`uniform sampler2D t,bl,ry;uniform float ex,time,hurt,wet,asp;uniform vec2 res;
   vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   float by(vec2 p){ivec2 i=ivec2(mod(p,4.));int k=i.x+i.y*4;float m[16];m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;for(int j=0;j<16;j++)if(j==k)return m[j]/16.-.47;return 0.;}
   void main(){vec2 q=v-.5;float r2=dot(q*vec2(min(asp,1.6)/1.6,1.),q);vec2 ca=q*r2*.012;vec3 c=vec3(texture2D(t,v+ca).r,texture2D(t,v).g,texture2D(t,v-ca).b);
   c+=texture2D(bl,v).rgb*.85+texture2D(ry,v).rgb*1.15;c*=ex*(1.-smoothstep(.12,.7,r2)*.6);
   float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.84);c=mix(c*vec3(.86,1.,1.1),c*vec3(1.07,1.,.9),smoothstep(.02,.55,l));c=aces(c*.82);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.2);
   c=mix(c,vec3(.42,.03,.02),hurt*smoothstep(.06,.42,r2));vec2 fp=gl_FragCoord.xy;float g=fract(sin(dot(fp+fract(time)*91.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*.028;c=floor(c*44.+by(fp)+.5)/44.;gl_FragColor=vec4(c,1.);}`,{t:t(),bl:t(),ry:t(),ex:{value:1},time:U.uTime,hurt:{value:0},wet:{value:0},asp:{value:1},res:{value:new THREE.Vector2()}})}
 size(w,h){this.w=w;this.h=h;this.main.setSize(w,h);const a=Math.max(8,w>>2),b=Math.max(8,h>>2);for(const t of[this.a,this.b,this.ray,this.src])t.setSize(a,b);this.px.value.set(1/w,1/h);this.mRay.uniforms.asp.value=this.mOut.uniforms.asp.value=w/h}
 go(m,t){quad.material=m;this.r.setRenderTarget(t);this.r.render(scn,cam0)}
 render(scene,cam,vm){const r=this.r,m=this;r.setRenderTarget(m.main);r.autoClear=true;r.render(scene,cam);if(vm){r.autoClear=false;r.clearDepth();r.shadowMap.autoUpdate=false;r.render(vm,cam);r.shadowMap.autoUpdate=true}r.autoClear=false;
  m.mSrc.uniforms.t.value=m.main.texture;m.go(m.mSrc,m.src);const B=m.mBlur.uniforms;B.t.value=m.src.texture;B.th.value=1.1;B.d.value.set(1/(m.w>>2),0);m.go(m.mBlur,m.a);B.th.value=0;B.t.value=m.a.texture;B.d.value.set(0,1/(m.h>>2));m.go(m.mBlur,m.b);
  const p=U.uSunVis.value.clone().multiplyScalar(500).add(cam.position).project(cam),f=new THREE.Vector3();cam.getWorldDirection(f);const k=f.dot(U.uSunVis.value);m.sunP.value.set(p.x*.5+.5,p.y*.5+.5,k>0?clamp((k-.25)*2)*clamp(U.uSunVis.value.y*9+.6)*clamp(1-env.night):0);m.mRay.uniforms.t.value=m.src.texture;m.go(m.mRay,m.ray);
  const O=m.mOut.uniforms;O.t.value=m.main.texture;O.bl.value=m.b.texture;O.ry.value=m.ray.texture;m.go(m.mOut,null)}
}
