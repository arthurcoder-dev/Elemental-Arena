// Orquestra tudo: cena, loop, entrada (teclado/mouse/toque), câmera, lock-on, cutscenes, agarrão com mash, modos e HUD.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {DT,EC,floorAt} from './shared.js';
import {net,join,predict,cast,pick,respawn,mash,ready,sample} from './network.js';
import {mkChar,animate,label,setEnv} from './characters.js';
import * as fx from './combat.js';
import {initSky,buildArena} from './arenas.js';
import * as ui from './ui.js';
import {STORY,bossIntro,ultCam} from './cutscenes.js';
import {initTouch} from './touch.js';
const $=ui.$,mobile=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window,PVE=['story','boss','raid','waves'],NEED=[0,1,1,2,0,3,2,0];
if(mobile)document.body.classList.add('mob');
const rd=new THREE.WebGLRenderer({canvas:$('c'),antialias:!mobile,powerPreference:'high-performance'});rd.setPixelRatio(mobile?1:Math.min(devicePixelRatio,2));rd.shadowMap.enabled=true;rd.toneMapping=THREE.ACESFilmicToneMapping;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.1,500),clock=new THREE.Clock(),V=new THREE.Vector3(),CHV=new THREE.Vector3(),D=new THREE.Vector3(),ray=new THREE.Ray(),SPH=new THREE.Sphere(new THREE.Vector3(),.9);
setEnv(new THREE.PMREMGenerator(rd).fromScene(new RoomEnvironment(),.04).texture);   // reflexos realistas nas armaduras
let comp=null;if(!mobile){comp=new EffectComposer(rd);comp.addPass(new RenderPass(sc,cam));comp.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.55,.5,.85));comp.addPass(new OutputPass())}   // bloom nos efeitos de energia
const rsz=()=>{rd.setSize(innerWidth,innerHeight);if(comp)comp.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',rsz);rsz();
initSky(sc);fx.init(sc);
let arena=null,joined=false,cfg=null,yaw=0,pitch=.2,ay=0,ap=0,lmb=0,lb=0,acc=0,jq=0,flyOn=0,lockId=0,sn=0,nextEl='fire',wasD=0,lastXg=null,autoLk=true,ts=1,hitStop=0,fov=70,ult=null,cine=null,ov=false,lastMash=0;
const keys={},joy={x:0,y:0},pls={};
const flash=()=>{const f=$('flash');f.classList.add('on');setTimeout(()=>f.classList.remove('on'),70)};
const busy=()=>cine||ov||(net.me&&net.me.cin);
const canFly=()=>net.me&&(net.me.lv>=5||net.me.av||net.me.bo);

// ---------- ações ----------
function skill(s){const me=net.me;if(!joined||!me||me.dead||busy())return;if(!me.av&&me.lv<NEED[s]){ui.toast('Bloqueada até o nível '+NEED[s]);return}cast(s,ay,ap)}
const foeP=p=>{const me=net.me;return p.id!=net.id&&!p.dead&&!(me&&me.tm>=0&&p.tm===me.tm)};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
function nearest(){const me=net.me;if(!me)return null;let b=null,bd=80;for(const p of net.S.ps){if(!foeP(p))continue;const d=dist(p,me);if(d<bd){bd=d;b=p}}return b}   // lock-on automático
function toggleLock(){autoLk=!autoLk;if(!autoLk)lockId=0;ui.toast(autoLk?'Mira automática ligada':'Mira automática desligada')}
function nextTarget(){const me=net.me;if(!me)return;const l=net.S.ps.filter(foeP).sort((a,b)=>dist(a,me)-dist(b,me));if(!l.length)return;const i=l.findIndex(p=>p.id==lockId);lockId=l[(i+1)%l.length].id;autoLk=true}
const look=(dx,dy)=>{if(!lockId){yaw-=dx*.005;pitch=Math.max(-.7,Math.min(.9,pitch-dy*.005))}};
const act={keys,joy,look,skill,lock:toggleLock,next:nextTarget,
 jump:()=>{if(flyOn||busy())return;const P=net.P;if(P&&P.y>.3&&P.jn>=(P.air?2:1)){if(canFly())flyOn=1;return}jq=1},
 fly:()=>{if(!canFly()){ui.toast('O voo é desbloqueado no nível 5');return}flyOn=flyOn?0:1}};
if(mobile)initTouch(act);
ui.onSlot(i=>{if(i==0){keys.m1=1;setTimeout(()=>keys.m1=0,120)}else skill(i)});
const setEl=e=>{nextEl=e;pick(e,ui.curLv());ui.hl(e)};ui.setPick(setEl);
const play=()=>{const me=net.me;if(!me||!me.dead)return;respawn();if(!mobile)try{$('c').requestPointerLock()}catch(e){}};$('play').onclick=play;
const doMash=()=>{const n=performance.now();if(n-lastMash<55)return;lastMash=n;mash();fx.sfxMash(net.me?net.me.mc:0);fx.sh.v=Math.max(fx.sh.v,.12)};
$('mash').addEventListener('pointerdown',e=>{e.preventDefault();doMash()});
addEventListener('pointerdown',()=>{fx.audio.on=1;fx.resume()});
$('exit').onclick=$('ovb').onclick=()=>location.reload();

// ---------- cutscenes (história, chefes) ----------
function playCine(shots,actors,cb){cine={shots,i:0,t:0,act:[],cb,fl:-1};ui.cineUi(true);const h=cfg||{ch:'kael',el:'fire'};
 for(const a of actors||[]){const c=mkChar(a.hero?h.ch:a.ch,EC[a.hero?h.el:a.el],mobile);c.g.position.set(a.p[0],a.p[1],a.p[2]);c.g.rotation.y=a.yaw||0;sc.add(c.g);cine.act.push({c,st:{sp:0,blk:!a.hero}})}}
function endCine(){if(!cine)return;cine.act.forEach(a=>sc.remove(a.c.g));const cb=cine.cb;cine=null;ui.cineUi(false);if(cb)cb()}
$('skip').onclick=endCine;
function cineStep(dt,t){const s=cine.shots[cine.i];cine.t+=dt;const f=Math.min(1,cine.t/s.d),k=f*f*(3-2*f);
 if(s.fx=='flash'&&cine.fl!=cine.i){cine.fl=cine.i;flash();fx.sfxUlt()}
 cam.position.set(s.a[0]+(s.b[0]-s.a[0])*k,s.a[1]+(s.b[1]-s.a[1])*k,s.a[2]+(s.b[2]-s.a[2])*k);
 if(s.fx=='shake'){cam.position.x+=(Math.random()-.5)*.12;cam.position.y+=(Math.random()-.5)*.12}
 cam.lookAt(s.l[0],s.l[1],s.l[2]);ui.say(s,f);cine.act.forEach(a=>animate(a.c,a.st,dt,t));
 if(cine.t>=s.d){cine.i++;cine.t=0;if(cine.i>=cine.shots.length)endCine()}}

// ---------- menu / sala ----------
const menuSel=ui.menu(o=>{fx.audio.on=1;fx.resume();ui.msg('');nextEl=o.el;
 join({n:o.n,mode:o.mode,arena:o.mode=='story'?STORY[o.sc].arena:o.arena,ch:o.ch,el:o.el,lv:o.lv,sc:o.sc});
 if(mobile){try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{});screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}
 else $('c').requestPointerLock()});
net.hooks.joined=d=>{cfg=Object.assign({},menuSel);nextEl=cfg.el;arena=buildArena(d.arena,sc,mobile);joined=true;ov=false;lastXg=null;ui.start();ui.hl(nextEl);if(mobile)$('touch').hidden=false;
 ui.toast(mobile?'Mira automática ligada · Voar (nível 5): botão Voar ou Subir 2x':'T liga/desliga a mira · Y troca de alvo · F ou Espaço 2x para voar (nível 5)',4500);
 if(d.mode=='story'){const S=STORY[d.ch];playCine(S.intro,S.actors,ready)}};
net.hooks.full=()=>ui.msg('Sala cheia. Tente outra arena ou modo.');
net.hooks.ev=onEv;
function onEv(e){const o=pls[e.id];
 if(e.t=='h'){V.set(e.x,e.y,e.z).project(cam);if(V.z<1&&!cine)ui.floatDmg((V.x*.5+.5)*innerWidth,(.5-V.y*.5)*innerHeight,e.d,e.b);
  if(e.d>0){fx.hit(e.x,e.y-1,e.z,e.b);if(o&&!e.b)o.ht=0;if(e.d>=10&&!e.b)hitStop=.07}}
 else if(e.t=='k'){ui.feed(`${ui.esc(e.a)} [${ui.DEF[e.ae].n}] eliminou ${ui.esc(e.v)} [${ui.DEF[e.ve].n}]`);fx.burst(e.x,e.y,e.z,EC[e.ve]);fx.sfxKill();if(net.me&&dist(e,net.me)<40)ts=.3}   // câmera lenta no KO
 else if(e.t=='c'){if(o){if(e.s==0&&e.m!=null){o.m=e.m;o.mt=0}else if(e.s==5)o.bt=0;else if(e.s==7){o.dgt=0;o.dd=Math.random()<.5?1:-1}else if(e.s<4)o.ct=0}fx.castFx(e,o)}
 else if(e.t=='w')ui.feed(`${ui.esc(e.n)} venceu a partida!`);
 else if(e.t=='ult'){ult={a:e.a,v:e.v,t0:performance.now(),mine:e.a==net.id||e.v==net.id,el:e.el};fx.sfxUlt();flash();if(ult.mine)ui.toast(e.a==net.id?'AGARRÃO! Aperte sem parar!':'Agarrado! Aperte para resistir!',2500)}
 else if(e.t=='ulte'){ult=null;ui.mashUi(false);flash();fx.shock(e.x,e.y,e.z,'#ffffff',5);fx.burst(e.x,e.y,e.z,'#ffd24a',80);fx.sfxUlt();fx.sh.v=.6;ts=.25;V.set(e.x,e.y+2,e.z).project(cam);if(V.z<1)ui.floatDmg((V.x*.5+.5)*innerWidth,(.5-V.y*.5)*innerHeight,e.dmg,0)}
 else if(e.t=='ava'){fx.sfxAva();flash();ui.banner('MODO AVATAR',2500);if(e.id!=net.id)ui.feed('Um poder desperta na arena...')}
 else if(e.t=='avx'&&e.id==net.id)ui.toast('O poder se dissipou');
 else if(e.t=='stg'){ui.banner(e.title);if(e.boss){fx.sfxHorn();const b=net.S.ps.find(p=>p.bo);if(b&&!cine&&net.mode!='story')playCine(bossIntro(b,b.n),[],null)}}
 else if(e.t=='clr'){ui.banner('Etapa concluída!',2500);fx.sfxLevel()}
 else if(e.t=='ph'){ui.banner('O chefe ficou furioso!',2500);fx.sfxRoar();fx.sh.v=.5}
 else if(e.t=='over'){const S=STORY[e.ch],txt=`Etapas: ${e.stage} · XP ganho: +${Math.round(e.xp)}`;ov=true;
  if(net.mode=='story'&&e.win){ui.unlockStory(e.ch+1);playCine(S.outro,S.actors,()=>ui.overUi(e,txt+(e.ch<5?' · Próximo capítulo liberado!':' · Fim da história!')))}else ui.overUi(e,txt)}}

// ---------- teclado / mouse ----------
$('c').addEventListener('click',()=>{if(joined&&!mobile&&!document.pointerLockElement)$('c').requestPointerLock()});
addEventListener('mousemove',e=>{if(document.pointerLockElement)look(e.movementX,e.movementY)});
addEventListener('mousedown',e=>{if(ult&&ult.mine){doMash();return}if(!document.pointerLockElement)return;if(e.button==0)lmb=1;if(e.button==2)skill(4)});
addEventListener('mouseup',e=>{if(e.button==0)lmb=0});addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;lmb=0});
addEventListener('keydown',e=>{if(!joined)return;if(e.code=='Tab'||e.code=='Space')e.preventDefault();if(cine){if(e.code=='Enter'||e.code=='Escape')endCine();return}
 if(ult&&ult.mine){if(e.code!='Tab')doMash();return}
 if(e.code=='Tab')$('sb').hidden=false;if(e.repeat)return;keys[e.code]=1;
 if(e.code=='Space')act.jump();if(e.code=='KeyF')act.fly();if(e.code=='KeyT')toggleLock();if(e.code=='KeyY')nextTarget();
 const me=net.me;if(!me)return;const n=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);
 if(me.dead){if(n>=0)setEl(Object.keys(ui.DEF)[n]);if(e.code=='Enter'||e.code=='Space')play();return}
 const s={KeyQ:1,Digit1:1,KeyE:2,Digit2:2,KeyR:3,Digit3:3,KeyZ:5,KeyV:6,KeyB:7}[e.code];if(s)skill(s)});
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code=='Tab')$('sb').hidden=true});

// ---------- loop ----------
const dz=v=>v>.35?1:v<-.35?-1:0;
function loop(){requestAnimationFrame(loop);const rdt=Math.max(.001,Math.min(clock.getDelta(),.1));ts+=(1-ts)*Math.min(1,rdt*1.5);
 let dt=rdt*ts;if(hitStop>0){hitStop-=rdt;dt=rdt*.08}
 const t=clock.elapsedTime,now=performance.now(),S=net.S,me=net.me,seen={},pve=PVE.includes(net.mode);
 if(me){if(lastXg==null)lastXg=me.xg;else if(me.xg>lastXg){const l0=ui.curLv();ui.addXp(me.xg-lastXg);lastXg=me.xg;if(ui.curLv()>l0){ui.toast('Nível '+ui.curLv()+'!',2500);fx.sfxLevel()}}   // XP vem do servidor
  if(me.dead&&!wasD&&document.pointerLockElement)document.exitPointerLock();wasD=me.dead;
  if(joined&&!me.dead&&autoLk&&!(lockId&&S.ps.some(p=>p.id==lockId&&!p.dead))){const n=nearest();lockId=n?n.id:0}
  if(flyOn&&(!canFly()||(keys.KeyC&&net.P&&net.P.y<=floorAt(net.A,net.P.x,net.P.z,net.P.y)+.1)))flyOn=0;
  fx.chargeLoop(!!me.cg&&!me.dead)}
 if(joined&&me&&!me.dead&&net.P&&!busy()){acc+=rdt;let n=0;while(acc>=DT&&n++<5){acc-=DT;
  predict({f:dz((keys.KeyW|0)-(keys.KeyS|0)+joy.y),r:dz((keys.KeyD|0)-(keys.KeyA|0)+joy.x),u:(keys.Space|0)-(keys.KeyC|0),yaw,run:(keys.ShiftLeft|keys.run)|0,chg:keys.KeyX|0,blk:keys.KeyG|0,fly:flyOn,j:jq,lk:lockId});jq=0}}else acc=0;
 const dk=Math.exp(-rdt*12);net.off.x*=dk;net.off.y*=dk;net.off.z*=dk;
 const posOf=p=>p.id==net.id&&net.P&&!p.dead&&!p.cin?{x:net.P.x+net.off.x,y:net.P.y+net.off.y,z:net.P.z+net.off.z,yw:yaw}:(sample(p.id)||p);
 for(const p of S.ps){seen[p.id]=1;let o=pls[p.id];if(o&&(o.el!=p.el||o.ch!=p.ch)){sc.remove(o.c.g);o=0}
  if(!o){const c=mkChar(p.ch,EC[p.el],mobile);o=pls[p.id]={c,el:p.el,ch:p.ch,mt:9,m:null,ct:9,ht:9,bt:9,dgt:9,dd:1,sp:0,px:p.x,pz:p.z};
   if(p.id!=net.id)c.g.add(label(p.n,p.tm<0?EC[p.el]:p.tm==net.tm?'#7dff9a':'#ff7a7a'));sc.add(c.g)}
  const q=posOf(p),g=o.c.g;g.position.set(q.x,q.y,q.z);g.rotation.y=p.id==net.id&&!p.cin?yaw:q.yw;g.visible=!p.dead&&!cine;
  o.sp+=(Math.min(20,Math.hypot(q.x-o.px,q.z-o.pz)/Math.max(dt,.001))-o.sp)*.15;o.px=q.x;o.pz=q.z;o.mt+=dt;o.ct+=dt;o.ht+=dt;o.bt+=dt;o.dgt+=dt;
  animate(o.c,{sp:o.sp,fly:p.fy,chg:p.cg,blk:p.bk,run:o.sp>9,fz:p.fz,bs:p.bs,av:p.av,m:o.mt<.3?o.m:null,mu:o.mt/.3,cu:o.ct<.4?o.ct/.4:null,bm:o.bt<.8?o.bt/.8:null,dg:o.dgt<.3?o.dgt/.3:null,dd:o.dd,hit:o.ht<.2,
   ult:ult&&ult.a==p.id?'a':ult&&ult.v==p.id?'v':null},dt,t);
  if(!p.dead){const c=EC[p.el];if(p.fy&&o.sp>6)fx.emit(q.x,q.y+1,q.z,c,1,.6,.5);if(p.cg)fx.emit(q.x,q.y+.2,q.z,c,3,1.2,.8,5);if(p.bk)fx.emit(q.x,q.y+1.2,q.z,'#ffffff',1,1.2,.3);
   if(p.av)fx.emit(q.x,q.y+1,q.z,'#fff0b0',3,2,.7,2);if(o.sp>7&&!p.fy&&q.y<2)fx.emit(q.x,q.y+.1,q.z,'#a89878',1,1,.4,.6);if(o.mt<.3&&o.m!=null)fx.emit(q.x,q.y+1.3,q.z,c,2,2,.2)}}
 for(const id in pls)if(!seen[id]){sc.remove(pls[id].c.g);delete pls[id]}
 fx.syncProj(S.pj,dt);fx.syncObj(S.ob,dt,t);
 if(arena){S.pl.forEach((a,i)=>{const p=arena.pillars[i];if(!p)return;if(p.on&&!a)fx.burst(p.x,p.y,p.z,'#9a8a6a',80);p.on=a;p.g.visible=!!a});arena.update(t,dt,fx.emit)}
 const mo=me&&pls[net.id];let fovT=70;
 if(cine)cineStep(rdt,t);
 else if(ult&&ult.mine&&pls[ult.a]&&pls[ult.v]){const tt=(now-ult.t0)/1000,A=pls[ult.a].c.g.position,Vv=pls[ult.v].c.g.position,c=ultCam(tt,A,Vv);cam.position.set(...c.p);cam.lookAt(...c.l);fovT=52;
  if(tt>3.8){ult=null;ui.mashUi(false)}else{if(Math.random()<.5)fx.emit(Vv.x,Vv.y+1.2,Vv.z,EC[ult.el],4,5,.3);fx.sh.v=Math.max(fx.sh.v,.1);const o=S.ps.find(p=>p.id==(ult.a==net.id?ult.v:ult.a));ui.mashUi(true,me?me.mc:0,o?o.mc:0)}}
 else if(joined&&me&&mo){const lp=mo.c.g.position;fx.L.x=lp.x;fx.L.z=lp.z;
  const T=lockId&&S.ps.find(p=>p.id==lockId);if(lockId&&(!T||T.dead))lockId=0;
  if(T&&lockId){const tp=posOf(T),dx=tp.x-lp.x,dz2=tp.z-lp.z;yaw=Math.atan2(-dx,-dz2);pitch=Math.max(-.7,Math.min(.9,Math.atan2(tp.y+1-(lp.y+1.5),Math.hypot(dx,dz2))))}
  D.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
  cam.position.set(lp.x+Math.cos(yaw)*1.1,lp.y+1.8,lp.z-Math.sin(yaw)*1.1).addScaledVector(D,-6.5);cam.position.y=Math.max(.5,cam.position.y);
  const shk=fx.sh.v;fx.sh.v*=Math.exp(-rdt*8);if(shk>.01){cam.position.x+=(Math.random()-.5)*shk;cam.position.y+=(Math.random()-.5)*shk}
  cam.lookAt(V.copy(cam.position).add(D));if(me.fy&&mo.sp>8)fovT=82;else if(mo.sp>9)fovT=76;
  ray.set(cam.position,D);let hd=60,en=0;
  for(const p of S.ps){const q=pls[p.id];if(!foeP(p)||!q)continue;SPH.center.set(q.c.g.position.x,q.c.g.position.y+1.1,q.c.g.position.z);if(ray.intersectSphere(SPH,V)){const d=V.distanceTo(cam.position);if(d<hd){hd=d;en=1}}}
  $('cross').classList.toggle('en',!!en);
  V.copy(cam.position).addScaledVector(D,hd).sub(CHV.set(lp.x,lp.y+1.4,lp.z)).normalize();ay=Math.atan2(-V.x,-V.z);ap=Math.asin(V.y);
  if((lmb||keys.m1)&&!me.dead&&me.cd[0]<=0&&now-lb>40){lb=now;skill(0)}
  if(T){const tp=posOf(T);V.set(tp.x,tp.y+1.1,tp.z).project(cam);ui.lockAt(V.x,V.y,V.z<1)}else ui.lockAt(0,0,false);
  ui.hud(me,net.SK,pve);ui.boss(S.ps.find(p=>p.bo&&!p.dead));$('lock').hidden=mobile||!!document.pointerLockElement;
  if(++sn%6==0)ui.board(S,net.id,net.mode)}
 else if(!joined){cam.position.set(Math.cos(t*.1)*46,16,Math.sin(t*.1)*46);cam.lookAt(0,4,0)}
 if(Math.abs(fov-fovT)>.1){fov+=(fovT-fov)*Math.min(1,rdt*6);cam.fov=fov;cam.updateProjectionMatrix()}
 fx.stepFx(dt);if(comp)comp.render();else rd.render(sc,cam)}
loop();
