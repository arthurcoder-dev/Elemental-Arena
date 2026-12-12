// Servidor autoritativo: salas, modos (treino, PvC, PvP, FFA, 2v2, história, chefe, raid, ondas), parties, bots, níveis e agarrão com cutscene.
import express from 'express';import http from 'http';import path from 'path';import {fileURLToPath} from 'url';import {Server} from 'socket.io';
import {DT,MAXP,ARENAS,floorAt,step,sm} from './public/js/shared.js';
const dir=path.dirname(fileURLToPath(import.meta.url)),app=express(),srv=http.createServer(app),io=new Server(srv);
app.use(express.static(path.join(dir,'public')));app.use('/three',express.static(path.join(dir,'node_modules/three')));
const CHS=['kael','mira','gorok','zephyr'],AV=['fire','water','earth','air'],MM=100;
const MODES={train:{cap:1},pvc:{cap:1},pvp:{cap:2},ffa:{cap:8},tv2:{cap:4},story:{cap:4,pve:1,last:1},boss:{cap:4,pve:1,last:1},raid:{cap:8,pve:1,last:3},waves:{cap:4,pve:1,last:1e9}};
const PVP=['pvp','ffa','tv2'],GOAL={pvc:5,pvp:5,ffa:15},NEED=[0,1,1,2,0,3,2,0];   // NEED: nível mínimo de cada slot (M1,Q,E,R,M2,Z,V,B)
const BN=['Titã de Ferro','Senhor da Cinza','Colosso das Marés','Tempestade Viva','Guardião Antigo'];
const PK={fire:{v:32,d:9,r:.5,l:1.3},bolt:{v:75,d:45,r:.6,l:1.2},jet:{v:38,d:5,r:.45,l:1},ice:{v:34,d:8,r:.45,l:1.2,slow:2},prison:{v:40,d:4,r:.6,l:1.4,frz:2.5},rock:{v:24,d:14,r:.8,l:1.8,kb:4},meteor:{v:14,d:60,r:2,l:3.5,kb:12},gust:{v:36,d:4,r:.7,l:1,kb:9}};
const EL={fire:{sp:8.5,hp:100,s:[[.35,0,'p','fire'],[4,20,'arc'],[6,20,'dash'],[9,45,'p','bolt']]},
water:{sp:8,hp:110,s:[[.18,0,'p','jet'],[5,25,'p','ice',3],[10,30,'heal'],[12,40,'p','prison']]},
earth:{sp:7,hp:150,s:[[.7,0,'p','rock'],[8,25,'wall'],[8,30,'quake'],[14,50,'p','meteor']]},
air:{sp:9.5,hp:90,s:[[.3,0,'p','gust'],[12,25,'boost'],[12,40,'tornado'],[9,35,'sonic']]}};
const VAN=[4,15,'van'],MEL=[.32,0,'mel'],BEAM=[12,55,'beam'],GRAB=[22,50,'grab'],DODGE=[1.2,8,'dodge'];
const rooms=new Map(),parties=new Map();let rid=1;
const r2=v=>Math.round(v*100)/100,ev=(r,o)=>r.E.push(o),pk=a=>a[Math.random()*a.length|0],cl=v=>Math.max(-1,Math.min(1,Math.round(+v||0)));
const humans=r=>Object.values(r.P).filter(p=>!p.bot&&!p.dummy),foe=(p,q)=>q!==p&&!q.dead&&(p.tm==null||p.tm!==q.tm);
const pref=m=>({n:String(m.n||'Mestre').replace(/[<>&"]/g,'').slice(0,14),ch:CHS.includes(m.ch)?m.ch:'kael',el:EL[m.el]?m.el:'fire',lv:Math.max(1,Math.min(200,m.lv|0||1))});

// ---------- salas e jogadores ----------
function mkRoom(mode,arena,o={}){const A=ARENAS[arena],M=MODES[mode],r={id:'r'+rid++,mode,arena,A,P:{},PJ:[],OB:[],PL:A.pl.map(()=>({hp:120,rt:0})),alive:A.pl.map(()=>1),E:[],tk:0,nid:1,rs:0,ts:[0,0],ults:[],pve:!!M.pve,last:M.last||1,ch:o.ch||1,alv:o.alv||1,st:'',stage:1,over:0,t0:0};rooms.set(r.id,r);
 if(mode=='train')[[7,0],[-5,6],[0,-8]].forEach(([x,z],i)=>addBot(r,{dummy:1,n:'Boneco '+(i+1),x,z,lv:1}));
 if(mode=='pvc')addBot(r,{n:'CPU',el:pk(Object.keys(EL)),lv:r.alv,ag:.5,iv:12});
 if(mode=='tv2')[0,0,1,1].forEach(t=>addBot(r,{n:'CPU',el:pk(Object.keys(EL)),lv:5,tm:t,ag:.5,iv:12}));
 return r}
const addBot=(r,o)=>mkP(r,'b'+r.nid++,{...o,bot:!o.dummy,el:o.el||'earth',ch:pk(CHS),rlv:o.lv||1});
function mkP(r,id,o){const rl=o.rlv||o.lv||1,lv=PVP.includes(r.mode)&&!o.bot?5:rl;   // PvP usa nível fixo 5 (justo para todos)
 const p={id,n:o.n,ch:o.ch,el:o.el,nx:o.el,rlv:rl,lv,S:sm(lv),bot:!!o.bot,dummy:!!o.dummy,boss:!!o.boss,tm:o.tm==null?null:o.tm,hm:o.hm||1,dm:o.dm||1,df:1,ag:o.ag||.4,iv:o.iv||16,off:Math.random()*20|0,ph:0,hx:o.x,hz:o.z,k:0,d:0,q:[],in:{f:0,r:0,u:0,yaw:0},ack:0,lock:0,cb:0,ct:0,lh:0,xg:0,sq:0,sqt:0,avcd:0,ava:0,avc:0,ch2:0,rdy:0};
 r.P[id]=p;spawn(r,p);return p}
function spawn(r,p){const A=r.A;let x,z,y=0;
 if(p.dummy&&p.hx!=null){x=p.hx;z=p.hz;y=floorAt(A,x,z,5)}
 else if(A.plat.length){const a=pk(A.plat),t=Math.random()*6.28,d=2+Math.random()*(a.r-3.5);x=a.x+Math.cos(t)*d;z=a.z+Math.sin(t)*d;y=a.y}
 else{const t=Math.random()*6.28,d=8+Math.random()*(A.R*.5-4);x=Math.cos(t)*d;z=Math.sin(t)*d}
 const S=p.S,mh=EL[p.nx].hp*S.hp*p.hm;
 Object.assign(p,{el:p.nx,x,y,z,vx:0,vy:0,vz:0,kx:0,kz:0,sp:EL[p.nx].sp*S.sp,air:p.nx=='air',mh,hp:mh,mmax:MM*S.mp,mp:MM*S.mp,cd:[0,0,0,0,0,0,0,0],slow:0,frz:0,bst:0,dsh:0,dx:0,dz:0,dv:0,jn:0,lc:0,fh:0,tr:0,tc:0,lt:0,dead:0,fly:0,blk:0,chg:0,cin:0,mc:0,ava:0,sq:0,q:[],lock:0,inv:r.tk+(p.dummy||(p.bot&&r.pve)?0:45)})}
const getP=s=>{const r=rooms.get(s.data.room);return r&&r.P[s.id]},getR=s=>rooms.get(s.data.room);
function leave(s){const r=getR(s);if(!r)return;delete r.P[s.id];s.leave(r.id);s.data.room=null;if(!humans(r).length)rooms.delete(r.id)}
function place(group,mode,arena,ch){const M=MODES[mode]||MODES.ffa;if(!MODES[mode])mode='ffa';group=group.slice(0,M.cap);
 const alv=Math.max(1,Math.round(group.reduce((a,s)=>a+s.data.pref.lv,0)/group.length));let r=null,t=null;
 if(mode=='pvp'||mode=='ffa')r=[...rooms.values()].find(x=>x.mode==mode&&x.arena==arena&&humans(x).length+group.length<=M.cap);
 else if(mode=='tv2'){for(const x of rooms.values()){if(x.mode!='tv2'||x.arena!=arena)continue;const k=[0,1].findIndex(q=>humans(x).filter(p=>p.tm==q).length+group.length<=2);if(k>=0){r=x;t=k;break}}if(!r)t=0}
 if(!r){if(rooms.size>=40)return group.forEach(s=>s.emit('full'));r=mkRoom(mode,arena,{ch,alv})}
 if(Object.keys(r.P).length+group.length>MAXP+4)return group.forEach(s=>s.emit('full'));
 group.forEach(s=>{const f=s.data.pref;s.join(r.id);s.data.room=r.id;
  if(mode=='tv2'){const b=Object.values(r.P).find(p=>p.bot&&p.tm==t);if(b)delete r.P[b.id]}
  const tm=mode=='tv2'?t:M.pve?0:null;mkP(r,s.id,{...f,rlv:f.lv,tm});s.emit('joined',{mode,arena,ch,tm:tm==null?-1:tm})});
 if(r.pve&&!r.st)beginStage(r)}

// ---------- PvE: ondas, chefe, raid, história ----------
function stageDef(r){const n=r.stage,m=r.mode,mn=k=>Array.from({length:k},()=>({off:-1}));
 if(m=='waves')return n%5==0?{title:`Onda ${n} — Chefe`,boss:1,foes:[{boss:1,off:0,hm:2.5+n/5,dm:.6}]}:{title:`Onda ${n}`,foes:Array.from({length:Math.min(2+(n>>1),6)},()=>({off:(Math.random()*3|0)-1}))};
 if(m=='boss')return{title:'Chefe',boss:1,foes:[{boss:1,off:0,hm:4,dm:.6}]};
 if(m=='raid')return[{title:'Raid — Vanguarda',foes:mn(5)},{title:'Raid — Capitão',boss:1,foes:[{boss:1,off:-1,hm:2.5,dm:.55},...mn(2)]},{title:'Raid — Titã',boss:1,foes:[{boss:1,off:1,hm:5,dm:.6}]}][n-1];
 return[0,{title:'Cap. 1 — O Despertar',foes:[{off:-1,ag:.25,n:'Discípulo Rebelde'}]},{title:'Cap. 2 — Emboscada',foes:mn(3)},{title:'Cap. 3 — O Rival',foes:[{off:0,ag:.6,n:'Rival Gorok',el:'earth'}]},
  {title:'Cap. 4 — O Guardião',boss:1,foes:[{boss:1,off:0,hm:3,dm:.55,n:'Guardião do Templo'}]},{title:'Cap. 5 — A Tempestade',boss:1,foes:[{boss:1,off:1,hm:5,dm:.6,n:'Senhor da Tempestade'}]}][r.ch]}
function beginStage(r){const d=stageDef(r),hn=humans(r).length;r.st='intro';r.t0=r.tk+(r.mode=='story'&&r.stage==1?600:d.boss?105:45);
 const list=d.boss?d.foes:[...d.foes,...Array(Math.max(0,hn-1)).fill({off:-1})];
 for(const f of list){const b=addBot(r,{...f,n:f.n||(f.boss?pk(BN):'Capanga'),lv:Math.max(1,r.alv+(f.off||0)),tm:1,hm:f.boss?(f.hm||1)*(1+.5*(hn-1)):1,iv:f.boss?14:18});if(f.boss)b.dm*=Math.min(1,.7+r.alv*.06);b.inv=r.tk+99999}   // chefe mais brando em níveis baixos   // dificuldade acompanha o nível do grupo
 ev(r,{t:'stg',n:r.stage,title:d.title,boss:d.boss?1:0,ch:r.ch})}
function over(r,win){if(r.over)return;r.over=1;const x=r.stage*15+(win?({story:60*r.ch,boss:150,raid:300}[r.mode]||0):0);humans(r).forEach(p=>p.xg+=x);ev(r,{t:'over',win:win?1:0,stage:r.stage,ch:r.ch,xp:x})}
function pveTick(r){if(r.over)return;const hs=humans(r);if(!hs.length)return;const al=hs.filter(p=>!p.dead);if(!al.length)return over(r,false);
 const foes=Object.values(r.P).filter(p=>p.bot&&!p.dead);
 if(r.st=='intro'){if(r.tk>=r.t0||(r.mode=='story'&&hs.every(p=>p.rdy))){r.st='fight';foes.forEach(b=>b.inv=0)}}
 else if(r.st=='fight'){const boss=Object.values(r.P).find(p=>p.boss);if(boss&&boss.dead)foes.forEach(b=>{b.hp=0;b.dead=1;b.rt=1e12});
  if(!foes.length||(boss&&boss.dead)){r.st='clear';r.t0=r.tk+120;ev(r,{t:'clr',n:r.stage});hs.forEach(p=>{if(p.dead)spawn(r,p);p.hp=Math.min(p.mh,p.hp+p.mh*.4)})}}   // fim da etapa: reviver e curar 40%
 else if(r.st=='clear'&&r.tk>=r.t0){r.stage++;if(r.stage>r.last)over(r,true);else beginStage(r)}}
function bossTick(r,b){const f=b.hp/b.mh;if((f<.66&&b.ph<1)||(f<.33&&b.ph<2)){b.ph++;b.dm*=1.12;b.ag=Math.min(.9,b.ag+.1);ev(r,{t:'ph',id:b.id,n:b.ph});for(let i=0;i<2;i++)addBot(r,{lv:Math.max(1,r.alv-1),tm:1,ag:.3,iv:18,n:'Servo'})}}

// ---------- combate ----------
function hurt(r,p,q,d,dx,dz,kb,e,raw){
 if(q.dead||(!raw&&(q.inv>r.tk||q.cin)))return;if(p!==q&&p.tm!=null&&p.tm===q.tm)return;
 if(p!==q){d*=p.S.dmg*p.dm*(p.ava?2:1)/(q.S.def*q.df*(q.ava?2:1));if(q.blk)d*=.35}
 q.hp-=d;q.lh=r.tk;if(!q.dummy){q.kx+=dx*kb;q.kz+=dz*kb}
 if(e){if(e.slow)q.slow=e.slow;if(e.frz)q.frz=e.frz}
 if(p!==q&&!p.bot&&!p.dummy)p.xg+=d*.5*(1+.1*q.lv)*(q.dummy?.25:1);
 ev(r,{t:'h',d:Math.round(d),x:q.x,y:q.y+2,z:q.z,id:q.id,a:p.id,b:q.blk?1:0});
 if(q.hp<=0){q.hp=0;q.dead=1;q.d++;q.cin=0;if(p!==q&&!q.dummy)p.k++;q.rt=q.dummy?r.tk+30:q.bot?(r.pve?1e12:r.tk+90):1e12;q.frz=0;
  if(p!==q&&!p.bot&&!p.dummy&&!q.dummy)p.xg+=20+5*q.lv+(q.boss?150:0);
  ev(r,{t:'k',a:p.n,ae:p.el,v:q.n,ve:q.el,x:q.x,y:q.y,z:q.z,id:p.id});
  if(r.mode=='tv2'&&p.tm!=null){if(++r.ts[p.tm]>=10&&!r.rs){r.rs=r.tk+150;ev(r,{t:'w',n:'Time '+(p.tm?'Vermelho':'Azul')})}}
  else{const g=GOAL[r.mode];if(g&&p.k>=g&&!r.rs){r.rs=r.tk+150;ev(r,{t:'w',n:p.n})}}}}
function aoe(r,p,rad,cone,d,kb){for(const q of Object.values(r.P)){if(!foe(p,q))continue;const ex=q.x-p.x,ez=q.z-p.z,m=Math.hypot(ex,ez)||.01;
 if(m>rad||(cone&&m>1&&(ex*cone[0]+ez*cone[1])/m<.6))continue;hurt(r,p,q,d,ex/m,ez/m,kb)}}
function near(r,p,T,fx,fz,rg){if(T&&Math.hypot(T.x-p.x,T.z-p.z)<rg&&Math.abs(T.y-p.y)<3)return T;let b=null,bd=rg;
 for(const q of Object.values(r.P)){if(!foe(p,q))continue;const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d<bd&&Math.abs(q.y-p.y)<3&&(dx*fx+dz*fz)/(d||1)>.2){bd=d;b=q}}return b}
// mecânica secreta: sequência de ações (ver SEQ) → ativa um estado especial temporário
const SEQ='ddvcb';
function act(r,p,k){if(p.bot||p.ava||p.avcd>r.tk)return;if(r.tk-p.sqt>900)p.sq=0;
 if(k==SEQ[p.sq]){if(!p.sq)p.sqt=r.tk;p.sq++;if(p.sq==SEQ.length){p.sq=0;if(p.hp<p.mh*.4&&p.rlv>=8){p.ava=r.tk+750;p.hp=p.mh;p.mp=p.mmax;p.sp*=1.4;ev(r,{t:'ava',id:p.id})}}}else p.sq=k==SEQ[0]?1:0}
function startUlt(r,p,q){const a=Math.atan2(-(q.x-p.x),-(q.z-p.z));p.in.yaw=a;q.in.yaw=a+Math.PI;p.x=q.x+Math.sin(a)*2.2;p.z=q.z+Math.cos(a)*2.2;p.y=q.y;
 p.vx=p.vz=p.kx=p.kz=q.kx=q.kz=0;p.cin=q.cin=1;p.mc=q.mc=0;p.inv=q.inv=r.tk+110;r.ults.push({a:p.id,v:q.id,t:r.tk+105,yaw:a});ev(r,{t:'ult',a:p.id,v:q.id,el:p.el,x:q.x,y:q.y,z:q.z,yaw:a})}
function ultTick(r,i){const u=r.ults[i],A=r.P[u.a],V=r.P[u.v];
 if(!A||!V||A.dead||V.dead){[A,V].forEach(x=>{if(x)x.cin=0});return r.ults.splice(i,1)}
 if(A.bot&&r.tk%5==0)A.mc++;if(V.bot&&!V.dummy&&r.tk%8==0)V.mc++;if(r.tk<u.t)return;
 const ra=Math.max(.4,Math.min(2.2,(A.mc+3)/(V.mc*.8+3))),dmg=30*ra;A.cin=V.cin=0;V.inv=0;A.inv=r.tk+12;
 hurt(r,A,V,dmg,-Math.sin(u.yaw),-Math.cos(u.yaw),24,null,true);ev(r,{t:'ulte',a:A.id,v:V.id,dmg:Math.round(dmg),x:V.x,y:V.y,z:V.z});r.ults.splice(i,1)}

function cast(r,p,s,yaw,pt){
 if(p.dead||p.cin||p.frz>0||p.blk||p.chg||s<0||s>7||r.over)return;if(!p.bot&&!p.ava&&p.lv<NEED[s])return;pt=Math.max(-1.2,Math.min(1.2,pt));
 const L=p.lock&&r.P[p.lock],T=L&&foe(p,L)?L:null;
 if(T){const dx=T.x-p.x,dz=T.z-p.z;yaw=Math.atan2(-dx,-dz);pt=Math.atan2(T.y+1-(p.y+1.4),Math.hypot(dx,dz)||1)}   // lock-on: mira no alvo
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw),tg=s==0?near(r,p,T,fx,fz,4.2):null,en=p.ava&&s?AV[p.avc++%4]:p.el;   // modo especial: cada golpe usa um elemento
 const sk=s==4?VAN:s==5?BEAM:s==6?GRAB:s==7?DODGE:tg?MEL:EL[en].s[s];if(p.cd[s]>0||(p.mp<sk[1]&&!p.ava))return;
 p.cd[s]=sk[0]*(p.ava?.5:1);if(!p.ava)p.mp-=sk[1];
 const c=Math.cos(pt),dy=Math.sin(pt),k=sk[2],ox=p.x,oy=p.y,oz=p.z,X={};
 if(k=='mel'){const i=r.tk-p.ct>27?0:p.cb;p.cb=(i+1)%4;p.ct=r.tk;X.m=i;const dx=tg.x-p.x,dz=tg.z-p.z,m=Math.hypot(dx,dz)||1;p.dsh=.1;p.dx=dx/m;p.dz=dz/m;p.dv=14;hurt(r,p,tg,[5,5,7,12][i],dx/m,dz/m,[2,2,3,14][i])}
 else if(k=='p'){const n=sk[4]||1;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.14,ca=Math.cos(a),sa=Math.sin(a);
  r.PJ.push({id:r.nid++,o:p.id,k:sk[3],x:p.x+fx*.8,y:p.y+1.4,z:p.z+fz*.8,vx:(fx*ca-fz*sa)*c,vy:dy,vz:(fx*sa+fz*ca)*c,l:PK[sk[3]].l})}}
 else if(k=='arc')aoe(r,p,7.5,[fx,fz],20,7);
 else if(k=='dash'){let mx=p.in.f*fx+p.in.r*Math.cos(yaw),mz=p.in.f*fz-p.in.r*Math.sin(yaw);const m=Math.hypot(mx,mz);
  if(m<.1){mx=fx;mz=fz}else{mx/=m;mz/=m}p.dx=mx;p.dz=mz;p.dsh=.28;p.dv=30;p.tr=.4}
 else if(k=='heal'){p.hp=Math.min(p.mh,p.hp+30*p.S.hp);ev(r,{t:'h',d:-Math.round(30*p.S.hp),x:p.x,y:p.y+2,z:p.z,id:p.id})}
 else if(k=='wall')r.OB.push({id:r.nid++,k:'wall',o:p.id,x:p.x+fx*5,z:p.z+fz*5,yaw,l:8,hp:150});
 else if(k=='quake')aoe(r,p,7,0,12,16);else if(k=='sonic')aoe(r,p,8,0,15,20);else if(k=='boost')p.bst=5;
 else if(k=='tornado')r.OB.push({id:r.nid++,k:'tornado',o:p.id,x:p.x+fx*5,z:p.z+fz*5,vx:fx*5,vz:fz*5,l:4.5,r:3.2});
 else if(k=='beam'){const bx=p.x,by=p.y+1.4,bz=p.z,ax=fx*c,az=fz*c;X.ax=ax;X.ay=dy;X.az=az;
  for(const q of Object.values(r.P)){if(!foe(p,q))continue;const vx=q.x-bx,vy=q.y+1-by,vz=q.z-bz,t=vx*ax+vy*dy+vz*az;if(t<0||t>45)continue;if(Math.hypot(vx-ax*t,vy-dy*t,vz-az*t)<1.5)hurt(r,p,q,34,ax,az,10)}
  act(r,p,'b')}
 else if(k=='grab'){const t2=T&&Math.hypot(T.x-p.x,T.z-p.z)<4?T:near(r,p,T,fx,fz,3.8);
  if(!t2||t2.cin||t2.inv>r.tk){p.cd[s]=1;if(!p.ava)p.mp+=sk[1];return}startUlt(r,p,t2);return}
 else if(k=='dodge'){let mx=p.in.r*Math.cos(yaw),mz=-p.in.r*Math.sin(yaw);if(!p.in.r){mx=-fx;mz=-fz}const m=Math.hypot(mx,mz)||1;p.dx=mx/m;p.dz=mz/m;p.dsh=.22;p.dv=16;p.inv=r.tk+10;act(r,p,'d')}
 else if(k=='van'){let tx,tz,ty=p.y;   // vanish: atrás do alvo travado, ou 7 m na direção do movimento
  if(T&&Math.hypot(T.x-p.x,T.z-p.z)<35){const a=T.in.yaw||0;tx=T.x+Math.sin(a)*2.6;tz=T.z+Math.cos(a)*2.6;ty=T.y}
  else{let mx=p.in.f*fx+p.in.r*Math.cos(yaw),mz=p.in.f*fz-p.in.r*Math.sin(yaw);const m=Math.hypot(mx,mz);if(m<.1){mx=fx;mz=fz}else{mx/=m;mz/=m}tx=p.x+mx*7;tz=p.z+mz*7}
  const e=Math.hypot(tx,tz);if(e>r.A.R-1){tx*=(r.A.R-1)/e;tz*=(r.A.R-1)/e}
  p.x=tx;p.z=tz;p.y=Math.max(ty,floorAt(r.A,tx,tz,ty+1));p.kx=p.kz=0;X.tx=tx;X.ty=p.y;X.tz=tz;act(r,p,'v')}
 ev(r,{t:'c',id:p.id,el:en,s,x:ox,y:oy,z:oz,yaw,...X})}

function botAI(r,b){const i={seq:0,f:0,r:0,u:0,yaw:b.in.yaw,run:0,chg:0,blk:0,fly:1,j:0,lk:''};if(r.over||(r.pve&&r.st!='fight')||b.cin)return i;
 let T=null,bd=1e9;for(const q of Object.values(r.P)){if(!foe(b,q)||q.dummy)continue;const d=Math.hypot(q.x-b.x,q.z-b.z);if(d<bd){bd=d;T=q}}
 if(!T){i.chg=b.mp<b.mmax*.9?1:0;return i}
 const dx=T.x-b.x,dz=T.z-b.z,dy=T.y-b.y;i.yaw=Math.atan2(-dx,-dz);i.lk=T.id;b.lock=T.id;
 if(r.tk>(b.bt||0)){b.bt=r.tk+25+(Math.random()*30|0);b.sd=Math.random()<.5?-1:1}
 i.u=Math.abs(dy)>1.2?Math.sign(dy):0;i.r=b.sd||1;i.f=bd>(b.boss?9:5)?1:bd<(b.boss?5:2.5)?-1:0;i.run=bd>22?1:0;
 if(b.mp<b.mmax*.2&&bd>14){i.chg=1;i.f=0;i.r=0}
 const thr=r.PJ.some(j=>r.P[j.o]&&foe(b,r.P[j.o])&&Math.hypot(j.x-b.x,j.z-b.z)<9&&Math.abs(j.y-b.y-1)<3&&j.vx*(b.x-j.x)+j.vz*(b.z-j.z)>0);
 if(thr&&b.cd[7]<=0&&Math.random()<b.ag*.5)cast(r,b,7,0,0);else if(thr&&Math.random()<.3)i.blk=1;   // desvia ou defende
 else if(!((r.tk+b.off)%b.iv)&&Math.random()<b.ag){if(bd<4)cast(r,b,0,0,0);else cast(r,b,pk(b.boss?[1,2,3,5,5]:[1,2,3,0,0]),0,0)}
 return i}
function run(r,p,i){if(p.cin)return;i={...i,fly:i.fly&&(p.lv>=5||p.ava||p.boss)?1:0};   // voo só a partir do nível 5
 step(p,i,DT,r.A,r.alive);p.in=i;p.blk=i.blk;p.chg=i.chg;p.lock=i.lk;p.ack=i.seq;
 if(i.chg)p.ch2++;else{if(p.ch2>45)act(r,p,'c');p.ch2=0}}

function tick(r){r.tk++;const ps=Object.values(r.P),A=r.A;r.alive=r.PL.map(a=>a.hp>0?1:0);
 if(r.rs&&r.tk>=r.rs){r.rs=0;r.ts=[0,0];ps.forEach(p=>p.k=p.d=0)}
 if(r.pve)pveTick(r);
 for(let i=r.ults.length-1;i>=0;i--)ultTick(r,i);
 for(const p of ps){
  if(p.dead){p.q=[];if(r.tk>=p.rt)spawn(r,p);continue}
  for(let i=0;i<8;i++)p.cd[i]-=DT;p.slow-=DT;p.frz-=DT;p.bst-=DT;p.lc-=DT;p.fh-=DT;
  if(p.ava&&r.tk>=p.ava){p.ava=0;p.sp/=1.4;p.avcd=r.tk+3600;ev(r,{t:'avx',id:p.id})}
  if(p.bot){if(p.boss){bossTick(r,p);p.mp=p.mmax}run(r,p,botAI(r,p))}
  else if(p.dummy){p.kx=p.kz=0;if(r.tk-p.lh>60)p.hp=Math.min(p.mh,p.hp+40*DT)}
  else for(let n=p.q.length>3?2:1;n--&&p.q.length;)run(r,p,p.q.shift());
  p.mp=p.ava?p.mmax:Math.min(p.mmax,p.mp+(p.chg?45:8)*p.S.mp*DT);if(!p.dummy)p.hp=Math.min(p.mh,p.hp+.8*DT*p.S.hp);
  if(p.tr>0){p.tr-=DT;if(++p.tc%2==0)r.OB.push({id:r.nid++,k:'flame',o:p.id,x:p.x,z:p.z,l:2.4,r:1.6})}
  if(A.lava&&p.y<=.05){p.lt-=DT;if(p.lt<=0){p.lt=.5;hurt(r,p,p,7,0,0,0)}}
  if(!p.dummy)for(const o of r.OB)if(o.k=='wall'&&p.y<3.2){const c=Math.cos(o.yaw),s=Math.sin(o.yaw),dx=p.x-o.x,dz=p.z-o.z,lx=dx*c-dz*s;let lz=dx*s+dz*c;
   if(Math.abs(lx)<3.6&&Math.abs(lz)<1.1){lz=lz<0?-1.1:1.1;p.x=o.x+lx*c+lz*s;p.z=o.z-lx*s+lz*c}}}
 for(let i=r.OB.length-1;i>=0;i--){const o=r.OB[i];o.l-=DT;if(o.k=='tornado'){o.x+=o.vx*DT;o.z+=o.vz*DT}
  for(const q of ps){if(q.dead||q.id==o.o)continue;const ow=r.P[o.o]||q;if(ow!==q&&!foe(ow,q))continue;const d=Math.hypot(q.x-o.x,q.z-o.z);
   if(o.k=='flame'&&d<o.r&&q.y<1.5+q.y&&q.fh<=0){q.fh=.5;hurt(r,ow,q,6,0,0,0)}
   if(o.k=='tornado'&&d<o.r&&q.lc<=0){q.lc=1.2;q.vy=13;q.jn=1;hurt(r,ow,q,6,(q.x-o.x)/(d||1),(q.z-o.z)/(d||1),4)}}
  if(o.l<=0||o.hp<=0)r.OB.splice(i,1)}
 for(let i=r.PJ.length-1;i>=0;i--){const j=r.PJ[i],k=PK[j.k],ow=r.P[j.o];let dead=0;j.l-=DT;
  for(let st=0;st<2&&!dead;st++){
   j.x+=j.vx*k.v*DT/2;j.y+=j.vy*k.v*DT/2;j.z+=j.vz*k.v*DT/2;
   if(j.y<floorAt(A,j.x,j.z,j.y)){dead=1;break}
   for(const q of ps){if(q.dead||q.id==j.o||(ow&&!foe(ow,q)))continue;
    if(Math.hypot(q.x-j.x,q.z-j.z)<.6+k.r&&j.y>q.y-k.r&&j.y<q.y+2+k.r){const n=Math.hypot(j.vx,j.vz)||1;hurt(r,ow||q,q,k.d,j.vx/n,j.vz/n,k.kb||0,k);dead=1;break}}
   if(dead)break;
   A.pl.forEach((a,n)=>{const pl=r.PL[n];if(!dead&&pl.hp>0&&j.y>a.y0&&j.y<a.y0+a.h&&Math.hypot(j.x-a.x,j.z-a.z)<a.r+k.r*.5){pl.hp-=k.d;if(pl.hp<=0){pl.hp=0;pl.rt=450}dead=1}});
   if(dead)break;
   for(const o of r.OB)if(o.k=='wall'&&o.o!=j.o){const c=Math.cos(o.yaw),s2=Math.sin(o.yaw),dx=j.x-o.x,dz=j.z-o.z,lx=dx*c-dz*s2,lz=dx*s2+dz*c;
    if(Math.abs(lx)<3+k.r&&Math.abs(lz)<.5+k.r&&j.y<3.2){o.hp-=k.d;dead=1;break}}}
  if(dead||j.l<=0||Math.hypot(j.x,j.z)>A.R+10)r.PJ.splice(i,1)}
 for(const a of r.PL)if(a.hp<=0&&--a.rt<=0)a.hp=120;
 io.to(r.id).emit('s',{ps:ps.map(p=>({id:p.id,n:p.n,ch:p.ch,el:p.el,x:r2(p.x),y:r2(p.y),z:r2(p.z),yw:r2(p.in.yaw||0),hp:Math.ceil(p.hp),mh:Math.round(p.mh),mp:Math.floor(p.mp),mx:Math.round(p.mmax),lv:p.lv,tm:p.tm==null?-1:p.tm,k:p.k,d:p.d,
  dead:p.dead,fz:p.frz>0?1:0,bs:p.bst>0?1:0,sl:p.slow>0?1:0,fy:p.fly?1:0,bk:p.blk?1:0,cg:p.chg?1:0,lk:p.lock||0,ack:p.ack||0,du:p.dummy?1:0,bo:p.boss?1:0,av:p.ava?1:0,cin:p.cin?1:0,mc:p.mc||0,xg:r2(p.xg),
  cd:p.cd.map(c=>Math.max(0,r2(c))),pr:[r2(p.vy),p.jn,r2(p.kx),r2(p.kz),r2(p.dsh),r2(p.dx),r2(p.dz),r2(p.dv)]})),
  pj:r.PJ.map(j=>[j.id,j.k,r2(j.x),r2(j.y),r2(j.z)]),ob:r.OB.map(o=>[o.id,o.k,r2(o.x),r2(o.z),o.yaw||0,o.hp||0]),pl:r.alive,rm:{st:r.st,n:r.stage,ov:r.over,ts:r.ts},ev:r.E});r.E=[]}

// ---------- parties ----------
function pstate(pt){const ms=pt.m.map(i=>io.sockets.sockets.get(i)).filter(Boolean),info={code:pt.code,leader:pt.leader,m:ms.map(s=>({id:s.id,n:(s.data.pref||{}).n||'Jogador',lv:(s.data.pref||{}).lv||1}))};ms.forEach(s=>s.emit('pstate',info))}
function pleave(s){const c=s.data.party;if(!c)return;s.data.party=null;const pt=parties.get(c);s.emit('pstate',null);if(!pt)return;pt.m=pt.m.filter(i=>i!=s.id);
 if(!pt.m.length)parties.delete(c);else{if(pt.leader==s.id)pt.leader=pt.m[0];pstate(pt)}}
io.on('connection',s=>{
 s.emit('init',{id:s.id,sk:Object.fromEntries(Object.entries(EL).map(([k,v])=>[k,{hp:v.hp,sp:v.sp,s:[...v.s.map(a=>[a[0],a[1]]),[VAN[0],VAN[1]],[BEAM[0],BEAM[1]],[GRAB[0],GRAB[1]],[DODGE[0],DODGE[1]]]}]))});
 s.on('pinfo',m=>{s.data.pref=pref(m||{});const pt=parties.get(s.data.party);if(pt)pstate(pt)});
 s.on('pcreate',()=>{pleave(s);const code=Math.random().toString(36).slice(2,6).toUpperCase();parties.set(code,{code,leader:s.id,m:[s.id]});s.data.party=code;pstate(parties.get(code))});
 s.on('pjoin',c=>{const pt=parties.get(String(c||'').toUpperCase().trim());if(!pt||pt.m.length>=8)return s.emit('pmsg','Código inválido ou party cheia');pleave(s);pt.m.push(s.id);s.data.party=pt.code;pstate(pt)});
 s.on('pleave',()=>pleave(s));
 s.on('join',m=>{m=m||{};leave(s);s.data.pref=pref(m);const pt=parties.get(s.data.party);
  if(pt&&pt.leader!=s.id)return s.emit('pmsg','Só o líder da party inicia o jogo');
  const group=pt?pt.m.map(i=>io.sockets.sockets.get(i)).filter(Boolean):[s];group.forEach(g=>{leave(g);g.data.pref=g.data.pref||pref({})});
  place(group,MODES[m.mode]?m.mode:'ffa',ARENAS[m.arena]?m.arena:'classic',Math.max(1,Math.min(5,m.sc|0||1)))});
 s.on('in',m=>{const p=getP(s);if(!p||!m)return;p.q.push({seq:m.seq|0,f:cl(m.f),r:cl(m.r),u:cl(m.u),yaw:+m.yaw||0,run:m.run?1:0,chg:m.chg?1:0,blk:m.blk?1:0,fly:m.fly?1:0,j:m.j?1:0,lk:String(m.lk||'')});if(p.q.length>8)p.q.shift()});
 s.on('cast',m=>{const p=getP(s),r=getR(s);if(p&&m)cast(r,p,m.s|0,+m.yaw||0,+m.pitch||0)});
 s.on('mash',()=>{const p=getP(s);if(p&&p.cin&&p.mc<90)p.mc++});
 s.on('ready',()=>{const p=getP(s);if(p)p.rdy=1});
 s.on('pick',(el,lv)=>{const p=getP(s),r=getR(s);if(!p||!EL[el])return;p.nx=el;if(lv&&!PVP.includes(r.mode)){p.rlv=Math.max(1,Math.min(200,lv|0));p.lv=p.rlv;p.S=sm(p.lv)}});
 s.on('respawn',()=>{const p=getP(s),r=getR(s);if(p&&p.dead&&!r.pve&&!r.over)spawn(r,p)});
 s.on('disconnect',()=>{leave(s);pleave(s)});
});
setInterval(()=>{for(const r of rooms.values()){try{tick(r)}catch(e){console.error(e)}}},1000/30);
srv.listen(process.env.PORT||3000,()=>console.log('Arena rodando na porta '+(process.env.PORT||3000)));
