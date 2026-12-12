// Rede: socket, predição no cliente (mesma simulação do servidor), reconciliação e interpolação dos outros jogadores.
import {DT,ARENAS,step,sm} from './shared.js';
const sock=io();
export const net={id:null,SK:null,A:null,alive:[],snaps:[],P:null,pend:[],seq:0,off:{x:0,y:0,z:0},S:{ps:[],pj:[],ob:[],pl:[],ev:[]},me:null,hooks:{}};
sock.on('init',d=>{net.id=d.id;net.SK=d.sk});
sock.on('joined',d=>{net.A=ARENAS[d.arena];net.mode=d.mode;net.tm=d.tm;net.hooks.joined&&net.hooks.joined(d)});
sock.on('full',()=>net.hooks.full&&net.hooks.full());
sock.on('s',d=>{const m={};d.ps.forEach(p=>m[p.id]=p);net.S=d;net.rm=d.rm;net.alive=d.pl;net.snaps.push({t:performance.now(),m});if(net.snaps.length>12)net.snaps.shift();
 const me=m[net.id];net.me=me||null;if(me&&net.A)reconcile(me);d.ev.forEach(e=>net.hooks.ev&&net.hooks.ev(e))});
function sync(P,me){Object.assign(P,{x:me.x,y:me.y,z:me.z,vy:me.pr[0],jn:me.pr[1],kx:me.pr[2],kz:me.pr[3],dsh:me.pr[4],dx:me.pr[5],dz:me.pr[6],dv:me.pr[7],slow:me.sl,bst:me.bs,frz:me.fz,sp:net.SK[me.el].sp*sm(me.lv).sp*(me.av?1.4:1),air:me.el=='air'})}
function reconcile(me){let P=net.P;
 if(!P||me.dead||me.cin){net.P=P=P||{vx:0,vz:0,fly:0};sync(P,me);net.pend=[];net.off.x=net.off.y=net.off.z=0;return}
 const bx=P.x,by=P.y,bz=P.z;sync(P,me);net.pend=net.pend.filter(i=>i.seq>me.ack);
 for(const i of net.pend)step(P,i,DT,net.A,net.alive);          // reaplica inputs ainda não confirmados
 const dx=bx-P.x,dy=by-P.y,dz=bz-P.z;
 if(Math.hypot(dx,dy,dz)<2.5){net.off.x+=dx;net.off.y+=dy;net.off.z+=dz}else net.off.x=net.off.y=net.off.z=0}  // erro pequeno: suaviza; grande (vanish): corta
export function predict(i){i.seq=++net.seq;if(net.P){step(net.P,i,DT,net.A,net.alive);net.pend.push(i);if(net.pend.length>120)net.pend.shift()}sock.emit('in',i)}
export const join=o=>sock.emit('join',o),cast=(s,yaw,pitch)=>sock.emit('cast',{s,yaw,pitch}),pick=(e,lv)=>sock.emit('pick',e,lv),respawn=()=>sock.emit('respawn'),mash=()=>sock.emit('mash'),ready=()=>sock.emit('ready'),pcreate=()=>sock.emit('pcreate'),pjoin=c=>sock.emit('pjoin',c),pleave=()=>sock.emit('pleave'),pinfo=o=>sock.emit('pinfo',o);
sock.on('pstate',d=>net.hooks.party&&net.hooks.party(d));sock.on('pmsg',t=>net.hooks.pmsg&&net.hooks.pmsg(t));
export function sample(id){const rt=performance.now()-100,s=net.snaps;let a=null,b=null;           // atraso de 100 ms para interpolar
 for(let i=s.length-1;i>=0;i--)if(s[i].t<=rt){a=s[i];b=s[i+1];break}
 if(!a){a=s[0];b=s[1]}if(!a)return null;const pa=a.m[id];if(!pa)return null;const pb=b&&b.m[id];if(!pb)return pa;
 if(Math.hypot(pb.x-pa.x,pb.z-pa.z)>5)return rt-a.t<(b.t-a.t)/2?pa:pb;
 const k=Math.min(1,Math.max(0,(rt-a.t)/(b.t-a.t||1)));return{x:pa.x+(pb.x-pa.x)*k,y:pa.y+(pb.y-pa.y)*k,z:pa.z+(pb.z-pa.z)*k,yw:pa.yw}}
