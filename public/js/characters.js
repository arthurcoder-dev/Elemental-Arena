// 4 mestres articulados (anatomia em lathe, rosto, mãos com dedos, armadura PBR, capa/cachecol/rabo de cavalo com física simples) + animações procedurais.
// Para usar modelos GLB do Higgsfield: salve em public/assets/models/{kael|mira|gorok|zephyr}.glb (substituem o corpo procedural).
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export const CH={
 kael:{skin:0xd9a47a,hc:0x141414,cloth:0x7a1c14,trim:0xe0b040,b:1.05,hair:'spike',cape:1},
 mira:{skin:0xf0c9a6,hc:0xdfe9ff,cloth:0x1f3f66,trim:0x9fd8ff,b:.9,hair:'pony',cape:0},
 gorok:{skin:0xa9744c,hc:0x2a1c10,cloth:0x4a3220,trim:0xc9a15a,b:1.3,hair:'helm',cape:1},
 zephyr:{skin:0xe6c19b,hc:0x8fa8bd,cloth:0x2d4a4f,trim:0xf0f8ff,b:.93,hair:'wind',cape:2}};
let ENV=null;export const setEnv=t=>ENV=t;
const geo={},tx={},G=(k,f)=>geo[k]||(geo[k]=f());
const hex=h=>'#'+h.toString(16).padStart(6,'0');
function tex(k,w,f){return tx[k]||(tx[k]=(()=>{const c=document.createElement('canvas');c.width=c.height=w;f(c.getContext('2d'),w);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t})())}
const skinT=h=>tex('s'+h,128,(g,w)=>{g.fillStyle=hex(h);g.fillRect(0,0,w,w);for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?'#0000000c':'#ffffff0c';g.fillRect(Math.random()*w,Math.random()*w,2,2)}});
const weave=h=>tex('w'+h,64,(g,w)=>{g.fillStyle=hex(h);g.fillRect(0,0,w,w);g.strokeStyle='#00000022';for(let i=0;i<w;i+=4){g.beginPath();g.moveTo(i,0);g.lineTo(i,w);g.moveTo(0,i);g.lineTo(w,i);g.stroke()}});
const P=o=>new THREE.MeshPhysicalMaterial({envMap:ENV,...o});
const gl=new GLTFLoader();let glbOk={};
export function label(t,c){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const g=cv.getContext('2d');g.font='bold 34px Palatino,Georgia,serif';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#000';g.strokeText(t,128,44);g.fillStyle=c;g.fillText(t,128,44);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false,transparent:true}));s.scale.set(2.6,.65,1);s.position.y=2.55;s.renderOrder=9;return s}
export function mkChar(id,ec,low){
 const d=CH[id],b=d.b,S=low?8:14,g=new THREE.Group(),body=new THREE.Group();body.position.y=1.02;g.add(body);
 const skin=P({color:0xffffff,map:skinT(d.skin),roughness:.55,sheen:.6,sheenColor:new THREE.Color(0xffb09a)}),cloth=P({color:0xffffff,map:weave(d.cloth),roughness:.85}),
  trim=P({color:d.trim,metalness:.9,roughness:.25,clearcoat:.6}),arm=P({color:ec,metalness:.8,roughness:.3,clearcoat:.5,emissive:ec,emissiveIntensity:.08}),
  hair=P({color:d.hc,roughness:.4,sheen:1,sheenColor:new THREE.Color(0xffffff)}),dark=P({color:0x1a1a1a,roughness:.6}),eyeW=P({color:0xffffff,roughness:.2}),
  iris=new THREE.MeshBasicMaterial({color:ec}),pup=new THREE.MeshBasicMaterial({color:0});
 const piv=(p,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);p.add(o);return o};
 const mk=(key,fn,mat,p,x=0,y=0,z=0,s)=>{const m=new THREE.Mesh(G(key+S,fn),mat);m.position.set(x,y,z);if(s)m.scale.set(s[0],s[1],s[2]);m.castShadow=true;p.add(m);return m};
 const lathe=(len,r0,r1,bu)=>['l'+len+'_'+r0+'_'+r1+'_'+bu,()=>{const pts=[new THREE.Vector2(.001,0)];for(let i=0;i<=8;i++){const t=i/8;pts.push(new THREE.Vector2(r0+(r1-r0)*t+bu*Math.sin(Math.PI*t),-t*len))}pts.push(new THREE.Vector2(.001,-len));return new THREE.LatheGeometry(pts,S)}];
 const sph=r=>['s'+r,()=>new THREE.SphereGeometry(r,S+4,S+2)],capG=(r,l)=>['c'+r+'_'+l,()=>new THREE.CapsuleGeometry(r,l,4,S)];
 const hips=piv(body,0,0,0),spine=piv(body,0,0,0);
 mk(...sph(.17),cloth,hips,0,-.04,0,[1.25*b,.8,.95]);mk(...lathe(.3,.16*b,.2*b,.02),skin,spine,0,.34,0);
 mk(...sph(.26),skin,spine,0,.5,0,[1.25*b,1,.82]);mk(...sph(.26),cloth,spine,0,.5,-.01,[1.3*b,1.02,.86]);
 mk('plate',()=>new THREE.SphereGeometry(.27,S+6,S,0,6.283,0,1.4),arm,spine,0,.52,-.03,[1.3*b,1,.9]).rotation.x=-.3;
 mk('belt',()=>new THREE.TorusGeometry(.2,.035,8,S+8),trim,spine,0,.07,0,[b*1.05,b*1.05,1]).rotation.x=Math.PI/2;mk('bk',()=>new THREE.BoxGeometry(.07,.07,.03),arm,spine,0,.07,-.22*b);
 const neck=piv(spine,0,.76,0);mk(...lathe(.1,.07,.065,0),skin,neck,0,.04,0);
 const hd=piv(neck,0,.1,0);
 mk('sk',()=>new THREE.SphereGeometry(.2,S+10,S+6),skin,hd,0,.14,0,[.95,1.12,1]);mk('jw',()=>new THREE.SphereGeometry(.13,S+4,S),skin,hd,0,.04,-.05,[1,.8,.95]);
 mk('no',()=>new THREE.ConeGeometry(.025,.07,6),skin,hd,0,.1,-.2).rotation.x=-1.6;
 for(const s of[-1,1]){mk('ea',()=>new THREE.SphereGeometry(.04,8,6),skin,hd,s*.19,.12,0,[.5,1,.8]);mk('ew',()=>new THREE.SphereGeometry(.032,10,8),eyeW,hd,s*.075,.16,-.17,[1,.8,.5]);
  mk('ir',()=>new THREE.SphereGeometry(.02,8,6),iris,hd,s*.075,.16,-.185,[1,1,.5]);mk('pp',()=>new THREE.SphereGeometry(.009,6,6),pup,hd,s*.075,.16,-.193);mk('br',()=>new THREE.BoxGeometry(.07,.012,.015),dark,hd,s*.075,.2,-.18).rotation.z=-s*.18}
 mk('mo',()=>new THREE.BoxGeometry(.06,.008,.01),dark,hd,0,.03,-.19);
 const H=piv(hd,0,.16,0);let tail=null;
 if(d.hair=='spike'){for(let i=0;i<14;i++){const a=i/14*6.283,r=i%2?.13:.09,m=mk('sp',()=>new THREE.ConeGeometry(.06,.3,6),hair,H,Math.cos(a)*r,.08,Math.sin(a)*r);m.rotation.set(Math.sin(a)*.8,0,-Math.cos(a)*.8)}mk('sp',()=>new THREE.ConeGeometry(.07,.34,6),hair,H,0,.16,0)}
 else if(d.hair=='pony'){mk('cap',()=>new THREE.SphereGeometry(.215,S+8,S,0,6.283,0,1.9),hair,H,0,-.02,0,[.97,1.1,1.02]);let par=piv(hd,0,.22,.2);tail=[];for(let i=0;i<4;i++){const j=piv(par,0,i?-.17:0,0);mk(...capG(.045-i*.006,.14),hair,j,0,-.09,0);tail.push(j);par=j}}
 else if(d.hair=='helm'){mk('hm',()=>new THREE.SphereGeometry(.225,S+8,S,0,6.283,0,1.8),trim,H,0,-.03,0,[1,1.05,1.05]);for(const s of[-1,1]){const m=mk('hn',()=>new THREE.ConeGeometry(.05,.22,8),trim,H,s*.22,.1,0);m.rotation.z=-s*.8}}
 else{mk('cap',()=>new THREE.SphereGeometry(.215,S+8,S,0,6.283,0,1.9),hair,H,0,-.02,0,[.97,1.1,1.02]);for(const s of[-1,0,1]){const m=mk('hw',()=>new THREE.ConeGeometry(.05,.3,8),hair,H,s*.09,0,.24);m.rotation.x=1.3}mk('hb',()=>new THREE.TorusGeometry(.215,.03,8,24),arm,H,0,.05,0).rotation.x=Math.PI/2}
 const mkArm=s=>{const sh=piv(spine,s*.37*b,.7,0),fo=piv(sh,0,-.33,0),hand=piv(fo,0,-.3,0);
  mk(...sph(.095),cloth,sh,0,0,0,[1.15*b,1,1.1]);mk('pad',()=>new THREE.SphereGeometry(.14,S+2,S,0,6.283,0,1.7),arm,sh,s*.03,.04,0,[1.15*b,.9,1.1]).rotation.z=-s*.5;
  mk(...lathe(.33,.075*b,.058,.012),skin,sh);mk(...sph(.058),skin,fo);mk(...lathe(.3,.058,.04,.01),skin,fo);mk('brc',()=>new THREE.CylinderGeometry(.052,.058,.14,S),arm,fo,0,-.15,0);
  mk('palm',()=>new THREE.BoxGeometry(.075,.085,.035),skin,hand,0,-.045,0);for(let i=0;i<4;i++)mk('fg',()=>new THREE.CapsuleGeometry(.011,.045,3,5),skin,hand,(i-1.5)*.019,-.11,-.01).rotation.x=.5;
  mk('th',()=>new THREE.CapsuleGeometry(.012,.04,3,5),skin,hand,s*.045,-.06,-.015).rotation.z=-s*.6;return{sh,fo}};
 const mkLeg=s=>{const th=piv(hips,s*.16*b,0,0),kn=piv(th,0,-.46,0);
  mk(...lathe(.46,.105*b,.07,.02),cloth,th);mk(...sph(.07),cloth,kn);mk(...lathe(.44,.07,.048,.012),cloth,kn);mk('gr',()=>new THREE.CylinderGeometry(.062,.052,.22,S),arm,kn,0,-.2,-.012);
  mk('bt',()=>new THREE.BoxGeometry(.12,.09,.27,2,2,2),dark,kn,0,-.47,-.05);mk('tc',()=>new THREE.SphereGeometry(.055,8,6),trim,kn,0,-.47,-.17,[1,.7,1]);return{th,kn}};
 const lA=mkArm(-1),rA=mkArm(1),lL=mkLeg(-1),rL=mkLeg(1);
 let cape=null;if(d.cape){const sc2=d.cape==2,gm=new THREE.PlaneGeometry(sc2?.22:.6*b,sc2?1.1:.95,4,8);cape=new THREE.Mesh(gm,P({color:sc2?d.trim:d.cloth,roughness:.8,side:THREE.DoubleSide}));
  cape.userData.b=Float32Array.from(gm.attributes.position.array);cape.position.y=-.5;cape.castShadow=true;const cp=piv(spine,sc2?.1:0,sc2?.76:.72,(sc2?.1:.16)*b);cp.rotation.x=.12;cp.add(cape)}
 const aura=new THREE.Mesh(G('au',()=>new THREE.IcosahedronGeometry(.7,2)),new THREE.MeshBasicMaterial({color:ec,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));aura.scale.set(.9,1.45,.9);aura.visible=false;body.add(aura);
 const ice=new THREE.Mesh(G('ice',()=>new THREE.BoxGeometry(1.4,2.4,1.4)),new THREE.MeshStandardMaterial({color:0x9fe8ff,transparent:true,opacity:.5,roughness:.1}));ice.visible=false;body.add(ice);
 let tris=0;g.traverse(o=>{if(o.isMesh&&o!==aura&&o!==ice)tris+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3});
 const c={g,body,spine,neck:hd,lA,rA,lL,rL,aura,ice,tail,cape,iris,ec,tris};
 const url=`/assets/models/${id}.glb`;   // modelo GLB opcional
 if(glbOk[id]===undefined)glbOk[id]=fetch(url,{method:'HEAD'}).then(r=>r.ok&&/model|octet/.test(r.headers.get('content-type')||'')).catch(()=>false);
 Promise.resolve(glbOk[id]).then(ok=>{if(ok)gl.load(url,o=>{body.children.forEach(x=>{if(x!==aura&&x!==ice)x.visible=false});g.add(o.scene)})});
 return c}
// st: {sp,fly,chg,blk,run,m,mu,cu,bm,dg,ult('a'|'v'),hit,fz,bs,av}
export function animate(c,st,dt,t){
 const k=1-Math.exp(-dt*(st.m!=null||st.ult?24:14)),A=Math.min(st.sp/6,1.3),ph=t*(st.run?15:11);
 const T={b:[0,0,0],y:1.02,sp:[-.1+Math.sin(t*2)*.025,0,0],hd:[0,0,0],la:[.5,0,-.28],lf:[1.55,0,0],ra:[.5,0,.28],rf:[1.55,0,0],ll:[.28,0,-.08],lk:[-.5,0,0],rl:[-.12,0,.08],rk:[-.35,0,0]};
 if(st.fly){T.b[0]=-(.25+Math.min(st.sp/9,1)*.95);T.sp[0]=0;T.la=[-.5,0,-.2];T.ra=[-.5,0,.2];T.lf=[.2,0,0];T.rf=[.2,0,0];T.ll=[.15,0,-.05];T.rl=[.05,0,.05];T.lk=[-.25+Math.sin(t*5)*.1,0,0];T.rk=[-.2,0,0]}
 else if(A>.15){T.sp=[-.1-A*.2,Math.sin(ph)*.18*A,0];T.y=1.02+Math.abs(Math.sin(ph))*.05*A;T.ll[0]=Math.sin(ph)*.95*A;T.rl[0]=-Math.sin(ph)*.95*A;T.lk[0]=-Math.max(0,-Math.sin(ph))*1.3*A-.1;T.rk[0]=-Math.max(0,Math.sin(ph))*1.3*A-.1;
  T.la=[-Math.sin(ph)*.9*A+.2,0,-.15];T.ra=[Math.sin(ph)*.9*A+.2,0,.15];T.lf=[1.1,0,0];T.rf=[1.1,0,0]}
 if(st.chg){T.y=.82;T.ll=[.1,0,-.45];T.rl=[.1,0,.45];T.lk=[-.7,0,0];T.rk=[-.7,0,0];T.la=[.1,0,-.55];T.ra=[.1,0,.55];T.lf=[.4,0,0];T.rf=[.4,0,0];T.sp=[.1,Math.sin(t*40)*.05,0];T.hd=[-.2,0,0]}
 if(st.blk){T.la=[1.35,0,.55];T.ra=[1.35,0,-.55];T.lf=[1.9,0,0];T.rf=[1.9,0,0]}
 if(st.cu!=null){const w=Math.sin(Math.min(1,st.cu)*Math.PI*.9);T.la=[.4+1.1*w,0,-.1];T.ra=[.4+1.1*w,0,.1];T.lf=[1.5-1.45*w,0,0];T.rf=[1.5-1.45*w,0,0]}
 if(st.bm!=null){T.la=[1.45,0,.2];T.ra=[1.45,0,-.2];T.lf=[.05,0,0];T.rf=[.05,0,0];T.sp=[-.2,0,0];T.ll=[.5,0,-.2];T.rl=[-.4,0,.2]}
 if(st.m!=null){const w=Math.sin(Math.min(1,st.mu)*Math.PI);
  if(st.m==0){T.ra=[.5+1.1*w,0,.1];T.rf=[1.5-1.4*w,0,0];T.sp=[-.15,-.55*w,0]}else if(st.m==1){T.la=[.5+1.1*w,0,-.1];T.lf=[1.5-1.4*w,0,0];T.sp=[-.15,.55*w,0]}
  else if(st.m==2){T.rl=[1.7*w,0,.06];T.rk=[-.3*(1-w),0,0];T.sp=[.1*w,0,0];T.ll=[-.2,0,-.08]}else{T.la=[1.4+1.6*(1-w),0,-.2];T.ra=[1.4+1.6*(1-w),0,.2];T.lf=[.3,0,0];T.rf=[.3,0,0];T.sp=[-.4*w,0,0]}}
 if(st.dg!=null){T.b[2]=Math.sin(st.dg*Math.PI)*1.1*(st.dd||1);T.y=.85;T.la=[.8,0,-.5];T.ra=[.8,0,.5]}
 if(st.ult=='a'){T.ra=[1.3+Math.sin(t*28)*.7,0,.1];T.la=[1.3+Math.cos(t*28)*.7,0,-.1];T.rf=[.3,0,0];T.lf=[.3,0,0];T.sp=[-.2,Math.sin(t*14)*.4,0];T.ll=[.5,0,-.2];T.rl=[-.3,0,.2]}
 if(st.ult=='v'){T.sp=[.5,0,0];T.hd=[.5,Math.sin(t*20)*.2,0];T.la=[-.3,0,-.6+Math.sin(t*18)*.2];T.ra=[-.3,0,.6-Math.sin(t*18)*.2];T.b[0]=.2}
 if(st.hit){T.sp[0]=.45;T.hd[0]=.3}
 const ap=(o,v)=>{o.rotation.x+=(v[0]-o.rotation.x)*k;o.rotation.y+=(v[1]-o.rotation.y)*k;o.rotation.z+=(v[2]-o.rotation.z)*k};
 ap(c.body,T.b);ap(c.spine,T.sp);ap(c.neck,T.hd);ap(c.lA.sh,T.la);ap(c.lA.fo,T.lf);ap(c.rA.sh,T.ra);ap(c.rA.fo,T.rf);ap(c.lL.th,T.ll);ap(c.lL.kn,T.lk);ap(c.rL.th,T.rl);ap(c.rL.kn,T.rk);
 c.body.position.y+=(T.y-c.body.position.y)*k;
 if(c.tail)c.tail.forEach((j,i)=>{j.rotation.x=Math.sin(t*3+i)*.15+Math.min(st.sp,12)*.03});
 if(c.cape){const p=c.cape.geometry.attributes.position,b=c.cape.userData.b;for(let i=0;i<p.count;i++){const y=b[i*3+1];p.setZ(i,b[i*3+2]+Math.sin(t*5+y*6)*.03+Math.max(0,.5-y)*Math.min(st.sp,14)*.03)}p.needsUpdate=true}
 const au=c.aura.material,ao=st.av?.7:st.chg?.5:st.bs?.35:st.fly?.14:0;au.opacity+=(ao-au.opacity)*k;c.aura.visible=au.opacity>.02;au.color.set(st.av?0xfff0b0:c.ec);c.iris.color.set(st.av?0xffffff:c.ec);
 const pu=Math.sin(t*9)*.04*(st.av?3:1);c.aura.scale.set(.9+pu,1.45+pu,.9+pu);c.ice.visible=!!st.fz}
