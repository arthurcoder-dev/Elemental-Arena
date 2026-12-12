// Controles de toque (celular): joystick virtual, arrastar para olhar, botões de ataque/voo/mira/aura/defesa. As habilidades usam a própria hotbar.
export function initTouch(a){
 const root=document.createElement('div');root.id='touch';root.hidden=true;document.body.append(root);
 const pad=document.createElement('div');pad.id='lookpad';root.append(pad);let lid=null,lx=0,ly=0;
 pad.addEventListener('pointerdown',e=>{lid=e.pointerId;pad.setPointerCapture(lid);lx=e.clientX;ly=e.clientY});
 pad.addEventListener('pointermove',e=>{if(e.pointerId!=lid)return;a.look(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY});
 const le=e=>{if(e.pointerId==lid)lid=null};pad.addEventListener('pointerup',le);pad.addEventListener('pointercancel',le);
 const btn=(cls,txt,down,up,par=root)=>{const b=document.createElement('button');b.className='tb '+cls;b.textContent=txt;
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('dn');down&&down()});
  const end=()=>{b.classList.remove('dn');up&&up()};b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);par.append(b);return b};
 btn('atk','Golpe',()=>a.keys.m1=1,()=>a.keys.m1=0);
 const tu=document.createElement('div');tu.id='tu';root.append(tu);
 btn('','Subir',()=>{a.keys.Space=1;a.jump()},()=>a.keys.Space=0,tu);btn('','Descer',()=>a.keys.KeyC=1,()=>a.keys.KeyC=0,tu);
 btn('','Voar',a.fly,null,tu);btn('','Mira',a.lock,null,tu);btn('','Alvo',a.next,null,tu);btn('','Esquiva',()=>a.skill(7),null,tu);btn('','Aura',()=>a.keys.KeyX=1,()=>a.keys.KeyX=0,tu);btn('','Defesa',()=>a.keys.KeyG=1,()=>a.keys.KeyG=0,tu);
 const js=document.createElement('div');js.id='js';js.innerHTML='<i></i>';root.append(js);const knob=js.firstChild;let jid=null,c0=null;
 const mv=e=>{if(e.pointerId!=jid)return;let dx=e.clientX-c0.x,dy=e.clientY-c0.y;const R=55,m=Math.hypot(dx,dy);if(m>R){dx*=R/m;dy*=R/m}
  a.joy.x=dx/R;a.joy.y=-dy/R;a.keys.run=Math.hypot(a.joy.x,a.joy.y)>.95?1:0;knob.style.transform=`translate(${dx}px,${dy}px)`};
 js.addEventListener('pointerdown',e=>{e.preventDefault();js.setPointerCapture(e.pointerId);jid=e.pointerId;const r=js.getBoundingClientRect();c0={x:r.left+r.width/2,y:r.top+r.height/2};mv(e)});
 js.addEventListener('pointermove',mv);
 const je=e=>{if(e.pointerId!=jid)return;jid=null;a.joy.x=a.joy.y=0;a.keys.run=0;knob.style.transform=''};js.addEventListener('pointerup',je);js.addEventListener('pointercancel',je);
 return root}
