// Efeitos de combate: partículas, projéteis, zonas, pós-imagem do vanish e áudio sintetizado.
import * as THREE from 'three';
import {EC} from './shared.js';
export const audio={on:0},L={x:0,z:0};let AC,SC;
export const resume=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}};
export const att=(x,z)=>Math.max(0,1-Math.hypot(x-L.x,z-L.z)/50);
let master;
function bus(){if(master||!AC)return;master=AC.createGain();master.gain.value=.8;const cp=AC.createDynamicsCompressor(),cv=AC.createConvolver(),n=AC.sampleRate*1.2|0,b=AC.createBuffer(2,n,AC.sampleRate);
 for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}cv.buffer=b;const w=AC.createGain();w.gain.value=.18;master.connect(cp);master.connect(cv);cv.connect(w);w.connect(cp);cp.connect(AC.destination)}
export function tone(f1,f2,d,ty='sine',v=.15,t0=0){if(!audio.on||!AC)return;bus();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+t0;o.type=ty;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d)}
export function noise(d,f,v=.2,q=1,f2){if(!audio.on||!AC)return;bus();const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();
 s.buffer=b;fl.type='bandpass';fl.frequency.setValueAtTime(f,AC.currentTime);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,AC.currentTime+d);fl.Q.value=q;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);s.connect(fl).connect(g).connect(master);s.start()}
const thump=v=>{tone(130,28,.3,'sine',.55*v);noise(.18,260,.35*v,.7)};
export function sfx(el,s,v,m){if(v<.05)return;
 if(m!=null){thump(v*.6);noise(.06,3000,.25*v,2);return}
 if(s==4){tone(1000,160,.22,'triangle',.18*v);noise(.25,4000,.2*v,1,300);return}
 if(s==7){noise(.22,600,.25*v,.6,3200);return}
 if(s==5){tone(180,1500,.5,'sawtooth',.14*v);tone(90,60,1,'sawtooth',.18*v,.4);noise(.9,900,.3*v,.5,200);return}
 const b=s>0?1.5:1;({fire:()=>{noise(.3*b,1500,.32*v,.8,500);tone(200,50,.25*b,'sawtooth',.1*v);if(s)thump(v*.5)},water:()=>{tone(520+s*90,950,.16*b,'sine',.16*v);noise(.2*b,2600,.16*v,1,900);tone(300,120,.2,'triangle',.08*v,.05)},
  earth:()=>{thump(v);tone(70,35,.35*b,'square',.1*v)},air:()=>{noise(.35*b,500,.3*v,.4,2200);tone(600,300,.2,'sine',.05*v)}})[el]()}
export const chargeLoop=(()=>{let o=null;return on=>{if(!audio.on||!AC)return;bus();if(on&&!o){const a=AC.createOscillator(),g=AC.createGain();a.type='sawtooth';a.frequency.value=70;g.gain.value=0;g.gain.linearRampToValueAtTime(.07,AC.currentTime+.6);a.frequency.linearRampToValueAtTime(240,AC.currentTime+2.2);a.connect(g).connect(master);a.start();o={a,g}}
 else if(!on&&o){o.g.gain.setTargetAtTime(0,AC.currentTime,.05);o.a.stop(AC.currentTime+.3);o=null}}})();
export const sfxUi=(k=0)=>tone(700+k*80,1100+k*80,.06,'triangle',.07);
export const sfxLevel=()=>[0,.1,.2,.32].forEach((d,i)=>tone(400*1.26**i,420*1.26**i,.22,'triangle',.14,d));
export const sfxHorn=()=>{tone(110,110,.9,'sawtooth',.16);tone(165,165,.9,'sawtooth',.1)};
export const sfxRoar=()=>{tone(90,40,1.1,'sawtooth',.25);noise(1,200,.3,.4,80)};
export const sfxAva=()=>{tone(200,2000,1.2,'sawtooth',.14);[0,.15,.3].forEach((d,i)=>tone(500*1.5**i,500*1.5**i,.5,'triangle',.1,d+.8))};
export const sfxMash=n=>{thump(.5);tone(500+n*12,900+n*12,.07,'square',.06)};
export const sfxUlt=()=>{thump(1.5);noise(.9,300,.5,.5,3000);tone(60,30,1,'sine',.4)};
export const sfxKill=()=>[0,.07,.14].forEach((d,i)=>tone(330*1.26**i,300*1.26**i,.15,'triangle',.12,d));
// partículas: um Points aditivo com fade por vida
const NP=2000,PP=new Float32Array(NP*3).fill(-999),PCo=new Float32Array(NP*3),PB=new Float32Array(NP*3),PV=new Float32Array(NP*3),PLf=new Float32Array(NP),PM=new Float32Array(NP).fill(1);let pi=0,gh=[];
const tc=new THREE.Color(),R_=()=>Math.random()-.5,pg=new THREE.BufferGeometry();
export function init(sc){SC=sc;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(1,'#0000');g.fillStyle=r;g.fillRect(0,0,32,32);
 pg.setAttribute('position',new THREE.BufferAttribute(PP,3));pg.setAttribute('color',new THREE.BufferAttribute(PCo,3));
 const p=new THREE.Points(pg,new THREE.PointsMaterial({size:.7,map:new THREE.CanvasTexture(c),vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));p.frustumCulled=false;sc.add(p)}
function pe(x,y,z,col,vx,vy,vz,life){const i=pi=(pi+1)%NP;tc.set(col);PP[i*3]=x;PP[i*3+1]=y;PP[i*3+2]=z;PV[i*3]=vx;PV[i*3+1]=vy;PV[i*3+2]=vz;PB[i*3]=tc.r;PB[i*3+1]=tc.g;PB[i*3+2]=tc.b;PLf[i]=PM[i]=life}
export function emit(x,y,z,col,n=1,sp=2,life=.6,up=0){for(let k=0;k<n;k++)pe(x,y,z,col,R_()*sp,R_()*sp+up,R_()*sp,life*(.6+Math.random()*.6))}
export function ring(x,z,r,c,n=60){for(let i=0;i<n;i++){const a=i/n*6.283;pe(x,.4,z,c,Math.cos(a)*r*2,1.5,Math.sin(a)*r*2,.5)}}
export function stepFx(dt){for(let i=0;i<NP;i++){const l=PLf[i];if(l>0){PLf[i]=l-dt;const f=Math.max(0,l/PM[i]);for(let a=0;a<3;a++){PP[i*3+a]+=PV[i*3+a]*dt;PCo[i*3+a]=PB[i*3+a]*f}}else PP[i*3+1]=-999}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;stepM(dt);
 gh=gh.filter(o=>{o.l-=dt;o.m.opacity=Math.max(0,o.l/.45)*.5;if(o.l<=0){SC.remove(o.g);return false}return true})}
export function ghost(g,col){const cl=g.clone(true),m=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.5,depthWrite:false});cl.traverse(n=>{if(n.isMesh)n.material=m;if(n.isSprite)n.visible=false});SC.add(cl);gh.push({g:cl,m,l:.45})}
export function hit(x,y,z,b){const a=att(x,z);if(b)tone(400,300,.1,'triangle',.1*a);else thump(.5*a);emit(x,y,z,b?'#9fd0ff':'#ffffff',8,5,.3);sh.v=Math.max(sh.v,.15*a)}
export function burst(x,y,z,c,n=60){emit(x,y+1,z,c,n,9,1,2)}
export function castFx(e,o){const c=EC[e.el],x=e.x,y=e.y+1,z=e.z,fx=-Math.sin(e.yaw),fz=-Math.cos(e.yaw),k=e.el+e.s,a=att(x,z);sfx(e.el,e.s,a,e.m);
 if(e.s==5){beam(e,c);return}if(e.s==7){if(o)ghost(o.c.g,c);emit(x,y,z,c,14,3,.3);return}
 if(e.s==4){if(o)ghost(o.c.g,c);emit(x,y,z,c,30,4,.5);emit(e.tx,e.ty+1,e.tz,c,30,4,.5);ring(e.tx,e.tz,3,c,40);return}
 if(e.m!=null){emit(x+fx*1.1,y+.2,z+fz*1.1,c,12,4,.3);shock(x+fx*1.1,y+.4,z+fz*1.1,c,.5);return}
 if(k=='fire1')for(let i=0;i<70;i++){const a2=R_()*1.9,d=2+Math.random()*5.5,ca=Math.cos(a2),sa=Math.sin(a2);emit(x+(fx*ca-fz*sa)*d,y,z+(fx*sa+fz*ca)*d,Math.random()<.5?c:'#ffd24a',1,2,.45)}
 else if(k=='fire2')emit(x,y,z,c,30,5,.5);else if(k=='water2')emit(x,y,z,'#7dffa0',40,2,1,3);
 else if(k=='earth2'){crack(x,z);shock(x,y-1,z,c,3);sh.v=Math.max(sh.v,.4*a);ring(x,z,7,c);emit(x,.5,z,c,30,5,.7,4)}else if(k=='air1')emit(x,y,z,c,50,6,.8);else if(k=='air3')ring(x,z,8,'#ffffff',80);
 else emit(x+fx*.8,y+.4,z+fz*.8,c,8,3,.25)}
const PC={fire:'#ff6a1a',bolt:'#fff6a0',jet:'#4fb3ff',ice:'#bff3ff',prison:'#80e0ff',rock:'#a07840',meteor:'#ff7a30',gust:'#e8faff'},PS={fire:.4,bolt:.3,jet:.28,ice:.3,prison:.45,rock:.55,meteor:1.8,gust:.6};
const sph=new THREE.IcosahedronGeometry(1,1),prj={},obs={},V=new THREE.Vector3();
export function syncProj(list,dt){const seen={};
 for(const [id,k,x,y,z] of list){seen[id]=1;let m=prj[id];if(!m){m=prj[id]=new THREE.Mesh(sph,new THREE.MeshStandardMaterial({color:PC[k],emissive:PC[k],emissiveIntensity:1.5,roughness:.4}));m.scale.setScalar(PS[k]);m.userData.k=k;m.position.set(x,y,z);SC.add(m)}
  m.position.lerp(V.set(x,y,z),1-Math.exp(-dt*35));emit(m.position.x,m.position.y,m.position.z,PC[k],k=='meteor'?4:2,k=='gust'?1:.8,.45)}
 for(const id in prj)if(!seen[id]){const m=prj[id];emit(m.position.x,m.position.y,m.position.z,PC[m.userData.k],14,5,.4);SC.remove(m);delete prj[id]}}
const wallM=new THREE.MeshStandardMaterial({color:0x9a8460,roughness:.9});
const mkWall=()=>{const g=new THREE.BoxGeometry(6,3.2,1);g.translate(0,1.6,0);const m=new THREE.Mesh(g,wallM);m.castShadow=m.receiveShadow=true;m.scale.y=.05;return m};
const mkTor=()=>{const g=new THREE.ConeGeometry(3.2,6,16,1,true);g.rotateX(Math.PI);g.translate(0,3,0);return new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xe8f8ff,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}))};
export function syncObj(list,dt,t){const seen={};
 for(const [id,k,x,z,yw] of list){seen[id]=1;
  if(k=='flame'){emit(x+R_()*1.5,.2,z+R_()*1.5,Math.random()<.5?'#ff6a1a':'#ffd24a',1,.5,.7,3);continue}
  let m=obs[id];if(!m){m=obs[id]=k=='wall'?mkWall():mkTor();m.position.set(x,0,z);m.rotation.y=yw;SC.add(m)}
  if(k=='wall')m.scale.y=Math.min(1,m.scale.y+dt*5);
  else{m.position.x=x;m.position.z=z;m.rotation.y+=dt*9;for(let i=0;i<3;i++){const a=t*9+i*2.1,h=Math.random()*6,r=.6+h*.45;emit(x+Math.cos(a)*r,h,z+Math.sin(a)*r,'#e8f8ff',1,.5,.5)}}}
 for(const id in obs)if(!seen[id]){SC.remove(obs[id]);delete obs[id]}}

// ---- efeitos extras: tremor de câmera, feixe, ondas de choque e rachaduras ----
export const sh={v:0};
const xm=[];function addM(m,l,f){SC.add(m);xm.push({m,l,l0:l,f})}
function stepM(dt){for(let i=xm.length-1;i>=0;i--){const o=xm[i];o.l-=dt;o.f(o.m,1-o.l/o.l0);if(o.l<=0){SC.remove(o.m);xm.splice(i,1)}}}
export function shock(x,y,z,c,r=3){const m=new THREE.Mesh(new THREE.RingGeometry(.6,1,32),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.8,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set(x,y+.2,z);m.rotation.x=-Math.PI/2;addM(m,.5,(m,u)=>{m.scale.setScalar(1+u*r*3);m.material.opacity=.8*(1-u)})}
export function crack(x,z){const m=new THREE.Mesh(new THREE.CircleGeometry(6,24),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.5,depthWrite:false}));m.position.set(x,.08,z);m.rotation.x=-Math.PI/2;addM(m,2,(m,u)=>{m.material.opacity=.5*(1-u)})}
export function beam(e,c){const ax=e.ax,ay=e.ay,az=e.az,L=45,m=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,L,12,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 m.position.set(e.x+ax*L/2,e.y+1.4+ay*L/2,e.z+az*L/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(ax,ay,az));
 addM(m,.7,(m,u)=>{const w=1-u;m.scale.set(w*1.5+.2,1,w*1.5+.2);m.material.opacity=.9*w});
 for(let i=0;i<40;i++)emit(e.x+ax*i,e.y+1.4+ay*i,e.z+az*i,c,1,1.5,.5);shock(e.x,e.y,e.z,c,2);sh.v=Math.max(sh.v,.35*att(e.x,e.z))}
