// 3 arenas leves (geometrias + texturas procedurais): Pilares Clássica, Cratera Vulcânica, Santuário Celestial.
import * as THREE from 'three';
import {ARENAS} from './shared.js';
const U={top:{value:new THREE.Color()},hor:{value:new THREE.Color()}};
export function initSky(sc){sc.add(new THREE.Mesh(new THREE.SphereGeometry(300,24,12),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top;uniform vec3 hor;varying float h;void main(){gl_FragColor=vec4(mix(hor,top,smoothstep(-.05,.6,h)),1.);}'})))}
function cv(w,f,rep){const c=document.createElement('canvas');c.width=c.height=w;f(c.getContext('2d'),w);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(rep,rep);return t}
function stone(base,rep){const t=cv(256,(g,w)=>{g.fillStyle=base;g.fillRect(0,0,w,w);for(let i=0;i<3000;i++){g.fillStyle=Math.random()<.5?'#0000000d':'#ffffff0d';g.fillRect(Math.random()*w,Math.random()*w,4,4)}
 g.strokeStyle='#0006';g.lineWidth=4;g.strokeRect(0,0,w,w);g.beginPath();g.moveTo(128,0);g.lineTo(128,128);g.moveTo(0,128);g.lineTo(256,128);g.moveTo(64,128);g.lineTo(64,256);g.moveTo(192,128);g.lineTo(192,256);g.stroke()},rep);
 return new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:3,roughness:.9})}
export function buildArena(id,sc,low){const A=ARENAS[id],g=new THREE.Group(),vol=id=='volcano',upd=[];sc.add(g);
 U.top.value.set(A.sky[0]).convertLinearToSRGB();U.hor.value.set(A.sky[1]).convertLinearToSRGB();sc.fog=new THREE.Fog(A.fog,70,240);
 const add=(geo,mat,x,y,z,cs=1)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=!!cs;g.add(m);return m};
 g.add(new THREE.HemisphereLight(vol?0xff9a60:0xffe0b0,vol?0x2a0a05:0x4a3a2a,vol?.7:.9));
 const sun=new THREE.DirectionalLight(vol?0xff8a50:id=='sky'?0xffffff:0xffd9a0,vol?1.4:2.4);sun.position.set(40,60,20);sun.castShadow=true;sun.shadow.mapSize.set(low?1024:2048,low?1024:2048);Object.assign(sun.shadow.camera,{left:-50,right:50,top:50,bottom:-50,far:160});g.add(sun);
 const flat=-Math.PI/2;let pm;
 if(id=='classic'){pm=stone('#b9a782',2);const sm=stone('#b9a782',10);
  add(new THREE.CircleGeometry(42,72),sm,0,0,0).rotation.x=flat;
  add(new THREE.PlaneGeometry(900,900),new THREE.MeshStandardMaterial({color:0x7a6a4a,roughness:1}),0,-.06,0,0).rotation.x=flat;
  add(new THREE.TorusGeometry(38.6,.8,8,90),sm,0,.2,0).rotation.x=Math.PI/2;
  add(new THREE.CylinderGeometry(3,3.3,1,32),sm,0,.5,0);add(new THREE.CylinderGeometry(.3,.5,4,10),sm,0,2,0);
  const w=add(new THREE.CylinderGeometry(2.6,2.6,.1,32),new THREE.MeshStandardMaterial({color:0x3aa0ff,emissive:0x1060c0,emissiveIntensity:.6,roughness:.1,transparent:true,opacity:.85}),0,1.02,0,0);
  const o=add(new THREE.SphereGeometry(.45,16,12),new THREE.MeshStandardMaterial({color:0x7fd0ff,emissive:0x40a0ff,emissiveIntensity:1.5}),0,4.3,0,0);
  upd.push((t,dt,emit)=>{w.position.y=1.02+Math.sin(t*2)*.03;o.rotation.y=t;emit(0,4.6,0,'#7fd0ff',1,3,.9)})}
 else if(vol){pm=new THREE.MeshStandardMaterial({color:0x2c2420,roughness:.95});
  const lt=cv(128,(c,w)=>{c.fillStyle='#7a1408';c.fillRect(0,0,w,w);for(let i=0;i<260;i++){c.fillStyle=['#ff5a10','#ffb030','#c02808'][i%3]+'99';c.beginPath();c.arc(Math.random()*w,Math.random()*w,2+Math.random()*9,0,6.3);c.fill()}},9);
  add(new THREE.CircleGeometry(80,48),new THREE.MeshBasicMaterial({map:lt}),0,-.05,0,0).rotation.x=flat;
  const rock=new THREE.MeshStandardMaterial({color:0x3a302a,roughness:.95}),glow=new THREE.MeshStandardMaterial({color:0xff5a10,emissive:0xff5a10,emissiveIntensity:1.2});
  A.plat.forEach(p=>{add(new THREE.CylinderGeometry(p.r,p.r*.92,.8,24),rock,p.x,p.y-.4,p.z);add(new THREE.ConeGeometry(p.r*.9,p.r*1.3,12),rock,p.x,p.y-.8-p.r*.65,p.z).rotation.x=Math.PI;
   add(new THREE.TorusGeometry(p.r,.12,6,32),glow,p.x,p.y+.02,p.z,0).rotation.x=Math.PI/2});
  const pl=new THREE.PointLight(0xff6a20,350,90,2);pl.position.set(0,8,0);g.add(pl);
  upd.push((t,dt,emit)=>{lt.offset.x+=dt*.015;lt.offset.y+=dt*.01;pl.intensity=330+Math.sin(t*7)*30;if(Math.random()<.6)emit((Math.random()-.5)*70,.2,(Math.random()-.5)*70,'#ff8030',1,.6,1.6,4)})}
 else if(id=='ring'){pm=stone('#8b8f9a',2);const sm=stone('#cfc8b8',6),red=new THREE.MeshStandardMaterial({color:0xb02a2a,roughness:.6}),blue=new THREE.MeshStandardMaterial({color:0x2a4ab0,roughness:.6}),rope=new THREE.MeshStandardMaterial({color:0xf0f0f0,roughness:.5});
  add(new THREE.CircleGeometry(60,48),new THREE.MeshStandardMaterial({color:0x14161f,roughness:.9}),0,0,0).rotation.x=flat;
  add(new THREE.CylinderGeometry(21,22,3,48),sm,0,0,0);add(new THREE.CylinderGeometry(22.4,22.4,.8,48),red,0,-.6,0);
  const ps=[0,1,2,3].map(i=>{const a=Math.PI/4+i*Math.PI/2,x=Math.cos(a)*19,z=Math.sin(a)*19;add(new THREE.CylinderGeometry(.28,.28,3.4,10),i%2?blue:red,x,3.2,z);return[x,z]});
  ps.forEach((p,i)=>{const q=ps[(i+1)%4],dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz);for(let k=0;k<3;k++){const m=add(new THREE.CylinderGeometry(.07,.07,L,6),k==1?blue:rope,(p[0]+q[0])/2,2.4+k*.9,(p[1]+q[1])/2,0);m.rotation.set(0,-Math.atan2(dz,dx),Math.PI/2)}});
  const cr=new THREE.InstancedMesh(new THREE.BoxGeometry(.9,1.4,.7),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}),360),dm=new THREE.Object3D(),cc=new THREE.Color();
  for(let i=0;i<360;i++){const a=i/360*6.283,r=37+Math.floor(i/90)*3.2;dm.position.set(Math.cos(a)*r,1+Math.floor(i/90)*1.6,Math.sin(a)*r);dm.lookAt(0,dm.position.y,0);dm.updateMatrix();cr.setMatrixAt(i,dm.matrix);cr.setColorAt(i,cc.setHSL(Math.random(),.5,.5))}g.add(cr);
  const spots=[0,1,2,3].map(i=>{const s=new THREE.SpotLight(i%2?0x6a8aff:0xff6a6a,900,90,.5,.5,1.5);s.position.set(Math.cos(i*1.57)*20,24,Math.sin(i*1.57)*20);s.target.position.set(0,1.5,0);g.add(s,s.target);return s});
  upd.push(t=>spots.forEach((s,i)=>s.intensity=800+Math.sin(t*2+i)*200))}
 else{pm=stone('#e9e4ec',2);const sm=stone('#ddd6e4',8);
  add(new THREE.CircleGeometry(38,72),sm,0,0,0).rotation.x=flat;add(new THREE.TorusGeometry(36.6,.7,8,90),sm,0,.2,0).rotation.x=Math.PI/2;
  add(new THREE.CylinderGeometry(2.8,3.2,1.4,24),sm,0,.7,0);add(new THREE.CylinderGeometry(1.2,1.4,3.5,16),sm,0,3,0);
  const cm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.88}),cl=new THREE.Group();g.add(cl);
  for(let i=0;i<44;i++){const a=Math.random()*6.283,d=30+Math.random()*60,m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),cm);m.position.set(Math.cos(a)*d,-5-Math.random()*8,Math.sin(a)*d);m.scale.set(5+Math.random()*7,2+Math.random()*2,5+Math.random()*7);cl.add(m)}
  for(let i=0;i<6;i++){const a=i*1.05+.3,m=add(new THREE.DodecahedronGeometry(2+i%3,0),sm,Math.cos(a)*55,6+i*3,Math.sin(a)*55);m.rotation.set(i,i*2,0)}
  upd.push((t,dt)=>{cl.rotation.y+=dt*.01})}
 const pillars=A.pl.map(a=>{const p=new THREE.Group(),h=a.h,sh=new THREE.Mesh(vol?new THREE.ConeGeometry(a.r*1.3,h,7):new THREE.CylinderGeometry(a.r*.85,a.r,h,14),pm);sh.position.y=h/2;sh.castShadow=true;p.add(sh);
  if(id=='classic'){const c=new THREE.Mesh(new THREE.BoxGeometry(a.r*2.6,.8,a.r*2.6),pm);c.position.y=h+.4;c.castShadow=true;p.add(c)}
  if(id=='sky'){const c=new THREE.Mesh(new THREE.BoxGeometry(a.r*1.1,.5,a.r*.9),pm);c.position.set(a.r*1.4,h+.7+(h%3)*.3,0);c.rotation.set(.5,.6,.3);c.castShadow=true;p.add(c)}
  p.position.set(a.x,a.y0,a.z);g.add(p);return{g:p,x:a.x,y:a.y0+h/2,z:a.z,on:1}});
 return{pillars,update:(t,dt,emit)=>upd.forEach(f=>f(t,dt,emit))}}
