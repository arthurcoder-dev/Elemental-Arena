// Interface: menu (modo/capítulo/personagem/elemento/arena + party), HUD com ícones .webp, placar e progressão infinita salva no localStorage.
import {ARENAS,sm,lvFromXp,xpFor} from './shared.js';
import {net,pcreate,pjoin,pleave,pinfo} from './network.js';
export const $=id=>document.getElementById(id);
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const DEF={
 fire:{n:'Fogo',d:'Agressivo · dano alto',s:['Rajada de Fogo','Arco de Fogo','Propulsão','Relâmpago','Vanish de Brasa','Onda de Fogo','Agarrão Ígneo']},
 water:{n:'Água',d:'Controle · versátil',s:['Jato de Água','Estacas de Gelo','Onda Curativa','Prisão de Gelo','Vanish de Névoa','Jato Tsunami','Agarrão Glacial']},
 earth:{n:'Terra',d:'Tanque · impacto',s:['Arremesso de Rocha','Parede de Pedra','Terremoto','Meteoro','Vanish de Areia','Lança de Pedra','Agarrão Sísmico']},
 air:{n:'Ar',d:'Mobilidade · esquiva',s:['Lufada','Esfera de Ar','Furacão','Explosão Sônica','Vanish de Vento','Corte do Vendaval','Agarrão do Ciclone']}};
export const CHARS={kael:{n:'Kael',d:'Lutador ágil',c:'#ff7a3a'},mira:{n:'Mira',d:'Duelista veloz',c:'#5fc2ff'},gorok:{n:'Gorok',d:'Guardião robusto',c:'#c9a15a'},zephyr:{n:'Zephyr',d:'Mestre do vento',c:'#bfe9ff'}};
const MODES=[['train','Treino','Bonecos com regeneração'],['story','História','5 capítulos com cutscenes'],['pvc','Jogador vs CPU','1v1 contra o bot'],['pvp','Jogador vs Jogador','1v1 online (nível fixo)'],['tv2','2v2','Duplas (completa com bots)'],['ffa','Todos contra Todos','Até 8 jogadores'],['waves','Ondas','Sobreviva a ondas infinitas'],['boss','Chefe','Luta contra um chefe'],['raid','Raid','3 etapas com chefes']];
const KEY=['M1','Q','E','R','M2','Z','V'],NEED=[0,1,1,2,0,3,2],ELC={fire:'#ff5a1f',water:'#2fa8ff',earth:'#b08a52',air:'#cfeeff'};
// ---- progressão global e infinita (um nível para todos os elementos) ----
const LK='arena4e_xp2';let XP=0;try{XP=+localStorage.getItem(LK)||0;if(!XP){XP=Object.values(JSON.parse(localStorage.getItem('arena4e_prog')||'{}')).reduce((a,b)=>a+(+b||0),0)}}catch(e){}
export const curLv=()=>lvFromXp(XP);
export function addXp(n){XP+=n;try{localStorage.setItem(LK,String(Math.floor(XP)))}catch(e){}}
const SKY='arena4e_story';export const storyMax=()=>{try{return Math.max(1,Math.min(5,+localStorage.getItem(SKY)||1))}catch(e){return 1}};
export const unlockStory=n=>{try{if(n>storyMax())localStorage.setItem(SKY,String(Math.min(5,n)))}catch(e){}};
export function lvlInfo(){const l=curLv(),s=sm(l),p=v=>'+'+Math.round((v-1)*100)+'%';return `Nível ${l} · ${Math.floor(XP)} / ${xpFor(l+1)} XP · Vida ${p(s.hp)} · Dano ${p(s.dmg)} · Defesa ${p(s.def)} · Velocidade ${p(s.sp)} · Mana ${p(s.mp)} · ${l<5?'Voo no nível 5':'Voo liberado'}`}
export const locked=(me,i)=>!me.av&&me.lv<NEED[i];
// ---- menu ----
let party=null;
export function menu(onGo){const sel={mode:'train',ch:'kael',el:'fire',arena:'classic',sc:1};
 const G=[['mode','Modo',MODES.map(([v,n,d])=>[v,n,d,''])],['sc','Capítulo',[1,2,3,4,5].map(i=>[String(i),'Cap. '+i,i>storyMax()?'Bloqueado':'',''])],
  ['ch','Personagem',Object.entries(CHARS).map(([v,c])=>[v,c.n,c.d,`--c:${c.c}`])],['el','Elemento',Object.entries(DEF).map(([v,c])=>[v,c.n,c.d,`--c:${ELC[v]}`,`<img src="assets/icons/${v}_0.webp" alt="">`])],
  ['arena','Arena',Object.entries(ARENAS).map(([v,a])=>[v,a.n,'',`background:linear-gradient(${a.sky[0]},${a.sky[1]})`])]];
 $('mm').innerHTML=G.map(([k,t,it])=>`<h3 class="h-${k}">${t}</h3><div class="grp g-${k}" data-k="${k}">${it.map(([v,n,d,st,im])=>`<div class="opt${String(sel[k])==v?' on':''}${k=='sc'&&+v>storyMax()?' lock':''}" data-v="${v}" style="${st}">${im||''}<b>${n}</b><small>${d}</small></div>`).join('')}</div>`).join('');
 const vis=()=>{document.querySelectorAll('.g-sc,.h-sc').forEach(x=>x.hidden=sel.mode!='story');document.querySelectorAll('.g-arena,.h-arena').forEach(x=>x.hidden=sel.mode=='story')};vis();
 const nick=()=>$('nick').value.trim()||'Mestre',info=()=>pinfo({n:nick(),ch:sel.ch,el:sel.el,lv:curLv()});
 $('lvl').textContent=lvlInfo();
 $('mm').onclick=ev=>{const o=ev.target.closest('.opt');if(!o||o.classList.contains('lock'))return;const k=o.parentNode.dataset.k;sel[k]=k=='sc'?+o.dataset.v:o.dataset.v;o.parentNode.querySelectorAll('.opt').forEach(x=>x.classList.toggle('on',x==o));vis();info()};
 $('nick').oninput=info;$('nick').onkeydown=e=>{if(e.key=='Enter')$('go').click()};
 $('go').onclick=()=>onGo({...sel,n:nick(),lv:curLv()});
 $('pc').onclick=()=>{info();pcreate()};$('pj').onclick=()=>{info();pjoin($('pcode').value)};$('pl').onclick=pleave;
 net.hooks.party=d=>{party=d;const inP=!!d;$('pc').hidden=$('pj').hidden=$('pcode').hidden=inP;$('pl').hidden=!inP;
  $('pm').innerHTML=inP?`Código: <b>${esc(d.code)}</b> — ${d.m.map(m=>`${m.id==d.leader?'★ ':''}${esc(m.n)} (Nv ${m.lv})`).join(' · ')}`:'';
  const lead=!inP||d.leader==net.id;$('go').disabled=!lead;$('go').textContent=lead?'Jogar':'Aguardando o líder'};
 net.hooks.pmsg=t=>msg(t);info();return sel}
export const msg=t=>$('msg').textContent=t;
export function start(){$('menu').hidden=true;$('hud').hidden=false}
// ---- HUD ----
export function setPick(fn){$('rp').innerHTML=Object.keys(DEF).map((e,i)=>`<span data-e="${e}">${i+1} · ${DEF[e].n}</span>`).join('');$('rp').onclick=ev=>{const s=ev.target.closest('span');if(s)fn(s.dataset.e)}}
export const hl=el=>document.querySelectorAll('#rp span').forEach(x=>x.classList.toggle('sel',x.dataset.e==el));
let cur='',hs=[],slotCb=()=>{};export const onSlot=f=>slotCb=f;
export function hud(me,SK,pve){const el=me.el,lv=curLv(),key=el+me.lv+(me.av?1:0);
 if(cur!=key){cur=key;const h=$('hot');h.innerHTML='';hs=[];for(let i=0;i<7;i++){const lk=locked(me,i),d=document.createElement('div');d.className='sl'+(lk?' lk':'');d.title=DEF[el].s[i];
  d.innerHTML=`<img src="assets/icons/${el}_${i}.webp" alt=""><small>${KEY[i]}</small><u></u><b></b><em>${lk?'Nv'+NEED[i]:''}</em>`;d.addEventListener('pointerdown',ev=>{ev.preventDefault();slotCb(i)});h.append(d);hs.push({e:d,u:d.children[2],b:d.children[3]})}}
 $('hp').style.width=100*me.hp/me.mh+'%';$('hpt').textContent=me.hp+' / '+me.mh;$('mp').style.width=100*me.mp/me.mx+'%';
 hs.forEach((h,i)=>{const [cd,mc]=SK[el].s[i],c=me.cd[i],m=cd*(me.av?.5:1);h.u.style.height=c>0?Math.min(100,c/m*100)+'%':'0';h.b.textContent=c>.05?c.toFixed(1):'';h.e.classList.toggle('nm',me.mp<mc&&!me.av)});
 const a=xpFor(lv),b=xpFor(lv+1);$('xp').textContent=`${DEF[el].n} · Nv ${lv}${me.lv!=lv?' (nível fixo '+me.lv+')':''}`;$('xpb').style.width=Math.max(0,Math.min(100,(XP-a)/(b-a)*100))+'%';
 $('dead').hidden=!me.dead;$('rp').hidden=$('play').hidden=!!pve;$('dmsg').textContent=pve?'Aguarde: seus aliados podem terminar a etapa e reviver você.':'Escolha o elemento (teclas 1-4) e clique em Jogar'}
export function board(S,id,mode){const a=[...S.ps].filter(p=>!p.du&&!p.bo).sort((x,y)=>y.k-x.k||x.d-y.d),m=a.find(p=>p.id==id),rm=net.rm||{};
 $('top3').innerHTML=(mode=='tv2'?`Azul ${rm.ts?rm.ts[0]:0} × ${rm.ts?rm.ts[1]:0} Vermelho<br>`:'')+a.slice(0,3).map((p,i)=>`${i+1}. ${esc(p.n)} — ${p.k}`).join('<br>');if(m)$('kd').textContent=`Abates ${m.k} · Mortes ${m.d}`;
 $('sb').innerHTML='<table><tr><th>Jogador<th>Elemento<th>Nv<th>Abates<th>Mortes</tr>'+a.map(p=>`<tr${p.id==id?' class="me"':''}><td>${esc(p.n)}<td>${DEF[p.el].n}<td>${p.lv}<td>${p.k}<td>${p.d}</tr>`).join('')+'</table>'}
export function boss(p){const b=$('boss');b.hidden=!p;if(p){$('bname').textContent=p.n+' · Nv '+p.lv;$('bhp').style.width=100*p.hp/p.mh+'%'}}
export function banner(t,ms=3000){const e=$('stg');e.textContent=t;e.hidden=false;clearTimeout(banner.t);banner.t=setTimeout(()=>e.hidden=true,ms)}
export function feed(h){const el=document.createElement('div'),f=$('feed');el.innerHTML=h;f.append(el);setTimeout(()=>el.remove(),5000);while(f.children.length>5)f.firstChild.remove()}
export function floatDmg(x,y,d,b){const e=document.createElement('div');e.className='dmg';e.textContent=d<0?'+'+-d:b?d+' (def)':d;if(d<0)e.style.color='#7dff9a';e.style.left=x+'px';e.style.top=y+'px';document.body.append(e);setTimeout(()=>e.remove(),1000)}
export function toast(t,ms=1800){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,ms)}
export function lockAt(x,y,on){const e=$('lk');e.hidden=!on;if(on){e.style.left=(x*.5+.5)*innerWidth+'px';e.style.top=(.5-y*.5)*innerHeight+'px'}}
export function mashUi(on,me,op){$('mash').hidden=!on;if(on){$('mme').style.width=Math.min(100,me*3)+'%';$('mop').style.width=Math.min(100,op*3)+'%'}}
export function cineUi(on){document.body.classList.toggle('cin',on);$('cine').hidden=!on;if(!on){$('who').textContent=$('say').textContent=''}}
export function say(shot,f){if(shot&&shot.say){$('who').textContent=shot.say[0];const s=shot.say[1];$('say').textContent=s.slice(0,Math.ceil(s.length*Math.min(1,f*1.4)))}else{$('who').textContent=$('say').textContent=''}}
export function overUi(d,txt){$('over').hidden=false;$('ovt').textContent=d.win?'Vitória!':'Fim de jogo';$('ovp').textContent=txt}
