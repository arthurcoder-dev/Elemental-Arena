// Código compartilhado entre servidor e cliente: dados das arenas + simulação de movimento determinística (usada na predição do cliente).
export const DT=1/30,MAXP=8;
export const EC={fire:'#ff5a1f',water:'#2fa8ff',earth:'#b08a52',air:'#cfeeff'};
const ring=(n,rad,r,h,hs)=>[...Array(n)].map((_,i)=>({x:Math.cos(i/n*6.2832)*rad,z:Math.sin(i/n*6.2832)*rad,r,h:hs?hs[i%hs.length]:h,y0:0}));
const VP=[{x:0,z:0,r:9,y:1.2},...[...Array(6)].map((_,i)=>({x:Math.cos(i*1.0472)*24,z:Math.sin(i*1.0472)*24,r:6,y:2.5+i%3*2.5}))];
// R=raio jogável, fo=obstáculo central, lava=dano no chão, plat=plataformas flutuantes, pl=pilares {x,z,r,h,y0}
export const ARENAS={
 classic:{n:'Pilares Clássica',R:38,fo:3.2,lava:0,plat:[],pl:ring(8,24,1.5,9),sky:['#5b7fd6','#f2b27a'],fog:'#e9b787'},
 volcano:{n:'Cratera Vulcânica',R:40,fo:0,lava:1,plat:VP,pl:VP.slice(1).map(p=>({x:p.x,z:p.z,r:1,h:5,y0:p.y})),sky:['#2b0d0d','#a63b12'],fog:'#5a1d0e'},
 sky:{n:'Santuário Celestial',R:36,fo:2.8,lava:0,plat:[],pl:[...ring(10,22,1.3,0,[9,4,7,3,9,5,2,8,6,3]),...ring(4,11,1.1,0,[5,2,6,3])],sky:['#7aa8ff','#ffd9e8'],fog:'#f3e3ee'}};
export function floorAt(A,x,z,y){let f=0;for(const p of A.plat)if(p.y<=y+.6&&p.y>f&&(x-p.x)**2+(z-p.z)**2<p.r*p.r)f=p.y;return f}
// p: estado; i: input {f,r,u,yaw,run,chg,blk,fly,j}; alive[k]: pilar k em pé
export function step(p,i,dt,A,alive){
 const s=Math.sin(i.yaw),c=Math.cos(i.yaw);let mx=-i.f*s+i.r*c,mz=-i.f*c-i.r*s;const m=Math.hypot(mx,mz)||1;
 let sp=p.sp*(p.slow>0?.5:1)*(p.bst>0?1.8:1)*(i.run?1.7:1)*(p.fly?1.6:1);
 if(p.frz>0||i.chg)sp=0;else if(i.blk)sp*=.3;
 p.vx=mx/m*sp;p.vz=mz/m*sp;
 if(p.dsh>0){p.dsh-=dt;p.vx=p.dx*p.dv;p.vz=p.dz*p.dv}
 p.fly=!!i.fly&&!(p.frz>0);
 if(p.fly)p.vy=(i.u||0)*12;
 else{if(i.j&&!(p.frz>0)&&p.jn<(p.air?2:1)){p.vy=11*(p.bst>0?1.35:1);p.jn++}p.vy-=28*dt}
 p.x+=(p.vx+p.kx)*dt;p.z+=(p.vz+p.kz)*dt;p.y+=p.vy*dt;p.kx*=.88;p.kz*=.88;if(p.y>45){p.y=45;if(p.vy>0)p.vy=0}
 const f=floorAt(A,p.x,p.z,p.y);if(p.y<=f){p.y=f;if(p.vy<0)p.vy=0;p.jn=0}
 const e=Math.hypot(p.x,p.z)||.01;
 if(A.fo&&e<A.fo+.6){p.x=p.x/e*(A.fo+.6);p.z=p.z/e*(A.fo+.6)}else if(e>A.R-.8){p.x*=(A.R-.8)/e;p.z*=(A.R-.8)/e}
 A.pl.forEach((a,k)=>{if(!alive[k]||p.y>=a.y0+a.h||p.y+1.8<=a.y0)return;const ex=p.x-a.x,ez=p.z-a.z,d=Math.hypot(ex,ez)||.01,mn=a.r+.6;if(d<mn){p.x=a.x+ex/d*mn;p.z=a.z+ez/d*mn}});
}
// ---- níveis infinitos: cada nível aumenta vida, dano, defesa, velocidade e mana ----
export const sm=lv=>({hp:1+.08*(lv-1),dmg:1+.06*(lv-1),def:1+.04*(lv-1),sp:Math.min(1.6,1+.012*(lv-1)),mp:1+.05*(lv-1)});
export const lvFromXp=x=>1+Math.floor((-50+Math.sqrt(2500+40*x))/20);
export const xpFor=l=>{const n=l-1;return 40*n+10*n*(n+1)};   // XP acumulado necessário para atingir o nível l
ARENAS.ring={n:'Ringue',R:34,fo:0,lava:0,plat:[{x:0,z:0,r:21,y:1.5}],pl:[],sky:['#0e1020','#2b3050'],fog:'#14172a'};
