"""Gera 20 ícones 256x256 .webp (RPG estilizado) em public/assets/icons/{elemento}_{0..4}.webp (0=M1, 1=Q, 2=E, 3=R, 4=M2).
Substitua qualquer arquivo por arte gerada no Higgsfield (mesmo nome, 256x256 webp) usando tools/icon-prompts.txt."""
import sys,os,math
from PIL import Image,ImageDraw
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);S=512
P={'fire':((255,110,40),(110,12,8),(255,226,120)),'water':((60,170,255),(8,36,100),(210,250,255)),'earth':((190,150,90),(56,36,18),(246,222,160)),'air':((205,240,255),(40,90,140),(255,255,255))}
N={'fire':['Rajada de Fogo','Arco de Fogo','Propulsão em chamas','Relâmpago','Vanish de brasa'],'water':['Jato de água','Estacas de gelo','Onda curativa','Prisão de gelo','Vanish de névoa'],
'earth':['Arremesso de rocha','Parede de pedra','Terremoto','Meteoro','Vanish de areia'],'air':['Lufada de vento','Esfera de ar','Furacão','Explosão sônica','Vanish de vento']}
def bg(a,b):
 im=Image.new('RGB',(128,128));px=im.load()
 for y in range(128):
  for x in range(128):
   d=min(1,math.hypot(x-64,y-50)/90);px[x,y]=tuple(int(a[i]*.55*(1-d)+b[i]*d) for i in range(3))
 return im.resize((S,S),Image.BICUBIC)
def poly(d,pts,f,o):d.polygon(pts,fill=f,outline=o,width=12)
def ell(d,b,f,o):d.ellipse(b,fill=f,outline=o,width=12)
def flame(d,cx,cy,s,f,o):poly(d,[(cx,cy-s*1.1),(cx+s*.55,cy-s*.2),(cx+s*.8,cy+s*.35),(cx+s*.35,cy+s*.9),(cx-s*.35,cy+s*.9),(cx-s*.8,cy+s*.35),(cx-s*.5,cy-s*.2),(cx-s*.15,cy-s*.45)],f,o)
def drop(d,cx,cy,s,f,o):ell(d,[cx-s*.6,cy-s*.1,cx+s*.6,cy+s],f,o);poly(d,[(cx,cy-s*1.1),(cx-s*.55,cy+s*.2),(cx+s*.55,cy+s*.2)],f,o)
def man(d,cx,cy,s,f,o):ell(d,[cx-s*.25,cy-s,cx+s*.25,cy-s*.5],f,o);poly(d,[(cx-s*.4,cy-s*.4),(cx+s*.4,cy-s*.4),(cx+s*.3,cy+s*.2),(cx+s*.35,cy+s),(cx+s*.08,cy+s),(cx,cy+s*.3),(cx-s*.08,cy+s),(cx-s*.35,cy+s),(cx-s*.3,cy+s*.2)],f,o)
def glyph(d,e,i,c1,c3,c2):
 o=(30,15,10);cx=cy=256
 if i==5:
  d.rectangle([cx-70,cy-50,cx+200,cy+50],fill=c1,outline=o,width=12);d.rectangle([cx-70,cy-22,cx+200,cy+22],fill=c3);ell(d,[cx-190,cy-110,cx-20,cy+110],c1,o);ell(d,[cx-150,cy-60,cx-60,cy+60],c3,o);return
 if i==6:
  ell(d,[cx-120,cy-30,cx+120,cy+170],c1,o)
  for k in range(4):x=cx-110+k*62;d.rounded_rectangle([x,cy-170+abs(k-1.5)*30,x+50,cy+20],radius=24,fill=c1,outline=o,width=12)
  d.arc([cx-190,cy-190,cx+190,cy+190],200,340,fill=c3,width=24);return
 if i==4:
  for k,(dx,sc) in enumerate([(-110,.55),(-55,.7),(0,1)]):
   col=tuple(int(c1[j]*(.45+.28*k)) for j in range(3)) if k<2 else c1;man(d,cx+dx,cy+20,150*sc,col,o)
  return
 if e=='fire':
  if i==0:ell(d,[cx-90,cy-60,cx+90,cy+120],c1,o);flame(d,cx-20,cy-60,120,c1,o);flame(d,cx,cy+20,70,c3,o)
  if i==1:d.arc([cx-170,cy-150,cx+170,cy+190],200,340,fill=o,width=90);d.arc([cx-170,cy-150,cx+170,cy+190],200,340,fill=c3,width=60)
  if i==2:
   for k in range(3):x=cx-110+k*90;poly(d,[(x,cy-90),(x+90,cy),(x,cy+90),(x+30,cy)],c3 if k==2 else c1,o)
  if i==3:poly(d,[(cx+40,cy-190),(cx-80,cy+10),(cx-5,cy+10),(cx-40,cy+190),(cx+90,cy-30),(cx+10,cy-30)],c3,o)
 if e=='water':
  if i==0:drop(d,cx,cy-20,130,c1,o);drop(d,cx+60,cy+90,50,c3,o)
  if i==1:
   for k,(x,h) in enumerate([(-90,150),(0,200),(90,130)]):poly(d,[(cx+x,cy+170),(cx+x-45,cy+170-h*.5),(cx+x,cy+170-h-40),(cx+x+45,cy+170-h*.5)],c3 if k==1 else c1,o)
  if i==2:drop(d,cx,cy-30,130,c1,o);d.rectangle([cx-18,cy-10,cx+18,cy+110],fill=c3);d.rectangle([cx-55,cy+27,cx+55,cy+63],fill=c3)
  if i==3:poly(d,[(cx,cy-190),(cx+150,cy-90),(cx+150,cy+90),(cx,cy+190),(cx-150,cy+90),(cx-150,cy-90)],c1,o);poly(d,[(cx,cy-100),(cx+80,cy-40),(cx+80,cy+50),(cx,cy+100),(cx-80,cy+50),(cx-80,cy-40)],c3,o)
 if e=='earth':
  if i==0:poly(d,[(cx-150,cy+40),(cx-90,cy-110),(cx+30,cy-160),(cx+140,cy-60),(cx+150,cy+80),(cx+40,cy+160),(cx-90,cy+130)],c1,o);poly(d,[(cx-70,cy-40),(cx+20,cy-100),(cx+80,cy-20),(cx-10,cy+20)],c3,o)
  if i==1:
   for r in range(3):
    for k in range(3 if r%2==0 else 2):x=cx-150+k*100+(50 if r%2 else 0);y=cy-130+r*90;d.rectangle([x,y,x+96,y+82],fill=c1 if (r+k)%2 else c3,outline=o,width=10)
  if i==2:d.line([(cx-170,cy-120),(cx-40,cy-20),(cx-90,cy+30),(cx+40,cy+110),(cx+10,cy+170)],fill=o,width=60);d.line([(cx-170,cy-120),(cx-40,cy-20),(cx-90,cy+30),(cx+40,cy+110),(cx+10,cy+170)],fill=c3,width=26)
  if i==3:poly(d,[(cx-190,cy-190),(cx-20,cy-60),(cx+60,cy-120),(cx+10,cy+10)],c3,o);ell(d,[cx-20,cy-30,cx+170,cy+160],c1,o);ell(d,[cx+20,cy+10,cx+90,cy+80],c3,o)
 if e=='air':
  if i==0:
   for k in range(3):d.arc([cx-170+k*30,cy-150+k*50,cx+150-k*10,cy+30+k*50],200,20,fill=o,width=50);d.arc([cx-170+k*30,cy-150+k*50,cx+150-k*10,cy+30+k*50],200,20,fill=c3 if k==1 else c1,width=28)
  if i==1:ell(d,[cx-130,cy-130,cx+130,cy+130],c1,o);d.arc([cx-80,cy-80,cx+80,cy+80],30,300,fill=c3,width=24);d.arc([cx-35,cy-35,cx+35,cy+35],100,400,fill=c3,width=20)
  if i==2:
   for k in range(5):w=170-k*28;y=cy-150+k*65;ell(d,[cx-w,y,cx+w,y+60],c3 if k%2 else c1,o)
  if i==3:
   for k in range(4):r=50+k*40;d.ellipse([cx-r,cy-r,cx+r,cy+r],outline=o if k%2 else c3,width=24)
for e,(c1,c2,c3) in P.items():
 for i in range(7):
  im=bg(c1,c2);d=ImageDraw.Draw(im);glyph(d,e,i,c1,c3,c2)
  d.rounded_rectangle([8,8,S-8,S-8],radius=60,outline=(201,162,74),width=14)
  im.resize((256,256),Image.LANCZOS).save(f'{OUT}/{e}_{i}.webp','WEBP',quality=82)
for e in N:N[e]+=['Beam supremo','Agarrão especial']
os.makedirs('tools',exist_ok=True)
with open('tools/icon-prompts.txt','w',encoding='utf-8') as f:
 for e in P:
  for i,n in enumerate(N[e]):f.write(f"{e}_{i}.webp | stylized RPG anime skill icon, {n}, {e} element, bold glowing glyph centered, dark vignette background, golden rounded frame, 1:1, game UI icon, no text\n")
