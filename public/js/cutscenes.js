// Roteiros das cutscenes da História e geradores de planos cinematográficos (chefes, agarrão).
// Plano: {d: duração(s), a: câmera início, b: câmera fim, l: ponto de foco, say:[nome,fala], fx:'flash'|'shake'}
const H=Math.PI;
export const STORY=[null,
 {t:'O Despertar',arena:'classic',actors:[{ch:'mira',el:'water',p:[0,0,-6],yaw:0},{hero:1,p:[0,0,2],yaw:H}],
  intro:[{d:4,a:[0,9,22],b:[0,4,14],l:[0,2,-2],say:['Narrador','Há muito tempo, os quatro elementos viviam em equilíbrio...']},
   {d:4,a:[-6,2,6],b:[-3,2.2,4],l:[0,1.6,-6],say:['Mira','Você despertou cedo, jovem mestre. O Templo dos Pilares testa quem deseja dominar o poder.']},
   {d:3.5,a:[4,2,-2],b:[2,2,0],l:[0,1.6,2],say:['Mira','Mostre o que sabe. Enfrente meu discípulo.'],fx:'flash'}],
  outro:[{d:4,a:[0,3,10],b:[0,2.5,6],l:[0,1.6,-4],say:['Mira','Bom começo. Mas uma sombra se aproxima do templo...']}]},
 {t:'Emboscada',arena:'volcano',actors:[{hero:1,p:[0,1.2,3],yaw:H},{ch:'zephyr',el:'air',p:[0,1.2,-5],yaw:0}],
  intro:[{d:4,a:[10,6,12],b:[4,3,8],l:[0,2,0],say:['Narrador','A Cratera Vulcânica ferve sob seus pés. Não está sozinho.']},
   {d:4,a:[-3,2,-1],b:[-2,2.2,-3],l:[0,2,-5],say:['Zephyr','Capangas da Tempestade cercaram a cratera! Lute ao meu lado... ou caia na lava.'],fx:'shake'}],
  outro:[{d:3.5,a:[0,4,9],b:[0,3,5],l:[0,2,-2],say:['Zephyr','O Rival vem aí. Ele quer o poder dos quatro elementos.']}]},
 {t:'O Rival',arena:'ring',actors:[{hero:1,p:[0,1.5,5],yaw:H},{ch:'gorok',el:'earth',p:[0,1.5,-5],yaw:0}],
  intro:[{d:4,a:[0,12,26],b:[0,5,16],l:[0,2,0],say:['Narrador','No ringue da Arena Antiga, só um sai de pé.']},
   {d:4,a:[3,2.4,-1],b:[2,2.4,-3],l:[0,3,-5],say:['Rival Gorok','Você achou que seria fácil? Meu punho quebra montanhas!'],fx:'shake'}],
  outro:[{d:3.5,a:[0,3,8],b:[0,2.8,4],l:[0,3,-1],say:['Rival Gorok','Hmpf... o Guardião não será tão gentil.']}]},
 {t:'O Guardião',arena:'sky',actors:[{hero:1,p:[0,0,6],yaw:H}],
  intro:[{d:4,a:[0,3,16],b:[0,10,10],l:[0,4,-4],say:['Narrador','Acima das nuvens, o Guardião do Templo desperta.']},
   {d:4,a:[4,1.5,3],b:[2,2,1],l:[0,3,6],say:['Guardião','Poucos chegam aqui. Menos ainda saem.'],fx:'flash'}],
  outro:[{d:3.5,a:[0,4,10],b:[0,3,6],l:[0,3,0],say:['Guardião','Vá. A Tempestade já cobre o horizonte.']}]},
 {t:'A Tempestade',arena:'classic',actors:[{hero:1,p:[0,0,6],yaw:H}],
  intro:[{d:4,a:[0,14,24],b:[0,6,16],l:[0,6,0],say:['Narrador','O céu escurece. O Senhor da Tempestade ergue-se sobre o templo.'],fx:'shake'},
   {d:4,a:[0,2,9],b:[0,3,6],l:[0,6,-2],say:['Senhor da Tempestade','Entregue o poder dos quatro elementos!']}],
  outro:[{d:5,a:[0,6,18],b:[0,10,10],l:[0,4,0],say:['Narrador','A tempestade se dissipa. A lenda do mestre dos quatro elementos apenas começou.']}]}];
export const bossIntro=(p,name)=>[{d:1.8,a:[p.x+11,9,p.z+11],b:[p.x+7,3.5,p.z+7],l:[p.x,2.5,p.z],fx:'shake'},{d:2,a:[p.x+3,1.2,p.z+6],b:[p.x-1,2.2,p.z+4],l:[p.x,2.8,p.z],say:[name,'Você ousa me desafiar?'],fx:'flash'}];
// câmera do agarrão: aproximação → órbita → recuo. t em segundos desde o início
export function ultCam(t,A,V){const mx=(A.x+V.x)/2,my=(A.y+V.y)/2+1.4,mz=(A.z+V.z)/2,a0=Math.atan2(V.x-A.x,V.z-A.z);let ang,dist,h;
 if(t<.9){ang=a0+1.2;dist=4.5-t*1.5;h=.4}else if(t<2.6){ang=a0+1.2+(t-.9)*1.1;dist=3.5;h=.8}else{ang=a0+3.1;dist=3.5+(t-2.6)*1.5;h=1.2}
 return{p:[mx+Math.sin(ang)*dist,my+h,mz+Math.cos(ang)*dist],l:[mx,my,mz]}}
