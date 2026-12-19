from PIL import Image,ImageDraw,ImageFont,ImageFilter
import math,random
ink='15152f'
def start(im):
 global d
 d=ImageDraw.Draw(im)
def pts(a):
 return list(zip(a[::2],a[1::2]))
def P(c,*a):
 d.polygon(pts(a),'#'+c)
def L(c,*a,w=1):
 d.line(pts(a),'#'+c,width=w)
def O(c,x,y,r,s=None):
 s=s or r;d.ellipse((x-r,y-s,x+r,y+s),'#'+c)
def edged(im,w=1):
 bg=Image.new('RGBA',im.size,'#'+ink);bg.putalpha(im.getchannel('A').filter(ImageFilter.MaxFilter(2*w+1)));bg.alpha_composite(im);return bg
def hero(i,f):
 im=Image.new('RGBA',(96,96));start(im)
 a,b,c,h,j,k,skin,sh=[
 '9c303e f25932 ffc45a 622442 bd3938 ff8046 ffd199 d58066',
 '25628e 31c6ad c3ffe6 484186 8674d4 eaccff ffdfbd da8c84',
 '413978 7552cd f5aaff 365579 8bb6ce eeffff c88061 854250',
 'bb5430 ffb82f ffffea df6837 ffe75c ffffff ffd199 d58066'][i].split()
 air=f==1;hit=f==2;cast=f==3;guard=f==4;t=f%3*3
 dark='242341';mid='424164';sun='fff3ac'
 # Hair and split silk tails
 if i==1:
  P(h,40,18,22,12,10,19,4,36,13,31,5,50,12,48,3,68,22,60,37,42)
  P(j,34,19,18,16,10,24,7,31,21,24,12,43,24,33,10,59,25,48)
  L(k,11,26,17,19,24,18,27,19)
 P(a,45,38,25,41,12,34+t,1,39+t,12,38+t,22,50,35,48,15,57+t,4,54+t,16,64+t,40,53)
 P(b,42,38,24,45,13,36+t,4,38+t,13,34+t,26,40)
 L(c,42,39,24,42,14,35+t)
 # trousers and boots
 for near in (False,True):
  if near:
   X,Y=(23,73) if air else ((55,79) if hit else (57,78));u,v=(45,64) if air else (58,65)
  else:
   X,Y=(9,66) if air else (19,77);u,v=(24,63) if air else (34,67)
  P(dark,37,50,52,54,u+7,v,X+4,Y,X-6,Y,u-7,v,31,60)
  P(mid,38,54,49,56,u+4,v-2,u-5,v,34,60)
  P(a,X-6,Y-7,X+5,Y-8,X+4,Y+2,X+12,Y+5,X+12,Y+8,X-6,Y+8)
  P(b,X-2,Y-7,X+4,Y-6,X+4,Y+1,X,Y+3)
  P(dark,X-6,Y+3,X+2,Y+2,X+12,Y+6,X+12,Y+9,X-6,Y+9)
  L(c,X-5,Y-7,X+4,Y-8,w=2);L('acb1c8',X-5,Y+8,X+11,Y+8)
 # back arm
 P(a,48,36,58,39,64,50,58,54,49,46)
 if not hit and not cast:
  P(dark,57,51,63,41,70,44,65,56,59,57);O(sh,68,40,5);P(skin,64,37,70,35,73,40,67,42)
 if i==2:
  P(mid,35,39,24,29,25,45,15,56,34,53,18,73,35,66,47,45)
  L(c,18,72,34,60,37,50)
 # torso and belt
 P(a,32,36,48,34,56,37,55,47,51,54,58,63,41,59,29,65,35,52,29,44)
 P(b,37,35,53,36,54,44,43,52,35,48)
 P(c,37,36,47,38,52,38,43,41,35,40)
 P(dark,33,51,53,50,53,56,32,56)
 L(c,33,51,52,50);O('ffb542',47,53,3);O('fff6b8',48,52,1)
 P(dark,33,35,44,34,55,34,55,38,41,40)
 L(c,33,34,42,37,54,35,w=2)
 # head
 P(sh,35,17,57,15,60,23,59,27,61,29,56,35,44,35,36,29)
 P(skin,42,20,58,16,59,24,57,28,60,29,55,33,48,33,43,29)
 O(sh,39,26,4);O(skin,39,25,2)
 P('fff8e6',47,23,54,25,54,29,49,28)
 L(ink,48,23,54,25,55,25,w=2);L(ink,53,25,53,28,w=2);L(b,52,27,52,28);L(ink,54,31,57,30)
 if i==1:
  P(h,31,28,26,19,31,10,43,6,56,9,63,16,64,23,52,17,56,24,44,19,43,33,37,22)
  P(j,29,20,33,11,46,8,56,12,61,19,51,15,51,19,42,15,40,24,37,18)
  P(k,32,16,36,11,46,9,52,12,38,13,34,18)
  P(c,30,19,25,11,32,14,35,7,36,18);O('ffba45',32,18,3)
 else:
  P(h,34,30,24,25,29,24,17,15,30,17,25,6,39,11,44,2,49,11,63,6,58,14,67,16,56,23,51,17,43,28,38,23)
  P(j,31,23,22,17,35,20,29,10,40,15,44,5,48,15,60,9,54,16,62,16,56,20,49,15,41,23,41,19)
  P(k,32,12,42,16,44,7,46,15,55,12,45,18,39,17)
  if i==2:
   P(dark,42,27,49,30,59,28,57,35,47,36);L(c,47,32,57,31)
   L(b,30,20,43,17,56,20,w=2)
 # gauntlet
 if hit or cast:
  P(a,33,39,48,39,61,42,78,40,79,49,56,50,33,47)
  P(b,34,39,49,40,61,43,74,41,76,45,55,46,38,44)
  P(mid,62,40,77,39,79,49,64,50);L(c,74,40,75,49,w=3)
  O(sh,83,44,6);P(skin,78,40,85,38,89,40,89,45,81,44)
  if cast:
   for q in range(3):L(skin,82,42,79+q*4,32+q,w=2)
   O(c,89,42,4);O('ffffff',90,42,2)
 else:
  x,y=(45,29) if guard else ((22,54) if air else (42,49))
  P(a,35,36,25,39,22,52,30,58,x+3,y+3,x,y-5,33,46,38,43)
  P(b,27,40,35,37,30,48,25,51)
  L(dark,28,53,x,y,w=10);L(mid,26,51,x,y-2,w=5);O(c,x-3,y+1,5);O(sh,x+1,y,5);O(skin,x+2,y-2,4)
 O(a,33,41,6);P(b,26,41,30,36,36,36,39,40,34,43);L(c,28,39,31,36,36,36)
 if i==3:
  for x,y in [(17,18),(73,16),(79,64),(9,52)]:P(c,x,y-5,x+2,y,x,y+5,x-1,y)
 return edged(im)
def beast(i,f):
 im=Image.new('RGBA',(96,96));start(im)
 a,b,c=['195869 35bfa9 c6ffb5','763653 f96247 ffd876','40328e 9071f5 82fbff','66353f b8834e fde9ad','442875 ba3ab3 ffbf65'][i].split()
 t=(0,5,-4,1,-2)[f]
 for side in (-1,1):
  def poly(col,*v):P(col,*[48+side*x if n%2==0 else x for n,x in enumerate(v)])
  if i in (0,2,4):
   poly(a,11,40,28,22+t,45,8+t,40,35+t,29,43,43,44+t,24,59,16,55)
   poly(b,17,42,28,24+t,43,12+t,33,34+t,24,42,37,37+t,23,50)
   poly(c,20,36,29,23+t,41,15+t,29,29+t)
  if i in (1,3,4):
   poly(a,8,53,27,53,26,70+t,32,77+t,11,78+t)
   poly(b,12,57,25,56,22,70+t,15,69+t)
   poly(c,14,72+t,22,71+t,12,77+t)
   O(a,48+side*30,46+t,13,14);O(b,48+side*31,42+t,10,8)
   poly(c,26,42+t,34,35+t,39,42+t,35,40+t)
 O(a,48,46,23,22);O(b,48,39,20,15)
 for side in (-1,1):
  poly(a,6,35,14,14,24,6,21,23,15,36)
  poly(c,12,29,16,15,22,10,18,23)
  poly(ink,1,43,18,35,13,49,5,49)
  poly(c,5,44,15,39,11,45,6,46)
  poly(c,2,55,11,51,6,59)
 if i==2 or i==4:
  P(ink,48,3,59,24,48,42,37,24);P(c,48,6,55,24,48,36,42,24);P('fffdf9',48,9,48,30,44,24)
  for j in range(3):O(b,48,68+j*7,8-j*2,4)
 if i==4:
  L(c,5,27,15,11,30,5,66,5,81,11,91,27,w=2)
  for x in [9,87]:O(c,x,25,4)
 if i==0: O(c,48,61,7,4)
 return edged(im)
sheet=Image.new('RGBA',(480,864))
for i in range(9):
 for f in range(5):sheet.alpha_composite(hero(i,f) if i<4 else beast(i-4,f),(f*96,i*96))
sheet.save('cast.png')
small=Image.new('RGBA',(320,576))
for i in range(9):
 for f in range(5):small.alpha_composite(sheet.crop((96*f,96*i,96*f+96,96*i+96)).resize((64,64),0),(64*f,64*i))
small.save('flight.png')
icons=Image.new('RGBA',(15*36,36));start(icons)
for i in range(15):
 x=i*36+18; y=18;col=['ffba4a','51ffd4','ad97ff'][i//5]
 for j in range(5):
  r=15-j*2;v=i%5
  if v==0:P(col,x-r,y+8,x+4,y-r,x+1,y-1,x+r,y-7,x-5,y+r,x-2,y)
  if v==1:P(col,x-r,y-9,x,y-r,x+r,y-9,x+9,y+7,x,y+14,x-9,y+7)
  if v==2:O(col,x,y,r)
  if v==3:P(col,x,y-r,x+6,y-4,x+r,y,x+5,y+5,x,y+r,x-5,y+5,x-r,y,x-5,y-5)
  if v==4:
   for n in range(6):L(col,x,y,x+int(r*math.sin(n*1.047)),y+int(r*math.cos(n*1.047)),w=5)
  if v in (1,2,3) and j==0:O(ink,x,y,8);break
 O('ffffff',x,y,4)
 for j in range(i//5+1):O('ffffff',x-11+j*5,32,1)
icons.save('sigils.png')
board=Image.new('RGB',(1260,740),'#10172d');start(board)
def text(x,y,s,size,col='fff1cc'):
 try:f=ImageFont.truetype('DejaVuSans-Bold.ttf',size)
 except:f=ImageFont.load_default(size=size)
 d.text((x,y),s,font=f,fill='#'+col)
text(42,23,'A E T H E R    /    E C H O E S   O F   T H E   S K Y',25)
for i,name in enumerate(['KAEL','LYRA','VEYR','KAEL  /  NOVA','MISTRAL','ASWACHT','ORAKEL','BASALT','NOX  /  ECLIPS']):
 x=35+(i%5)*238;y=84+(i//5)*292
 if i<4:x+=120
 else:x=35+(i-4)*238;y=376
 d.rounded_rectangle((x,y,x+226,y+275),radius=18,fill=['#34405a','#174458','#383667','#573547','#1b4550','#57324b','#302762','#463340','#46255a'][i])
 tile=sheet.crop((0,i*96,96,i*96+96)).resize((192,192),0)
 board.paste(tile,(x+17,y+18),tile);text(x+20,y+225,name,18)
board.save('Aether-pixelart.png')
