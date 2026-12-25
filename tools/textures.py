# Makes world/tex from the CC0 sets of ambientCG. usage: python3 -I tex.py <dir of the unzipped sets> <out>
import sys, random, math
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
D, O = sys.argv[1], sys.argv[2]; random.seed(7)
def load(n, k, mode='RGB'): return Image.open(f'{D}/{n}/{n}_1K-JPG_{k}.jpg').convert(mode)
def save(im, name, q=80): im.save(f'{O}/{name}.webp', 'WEBP', quality=q, method=6, exact=True)
for n, name in [('Ground037','grass'),('Ground048','dirt'),('Rock030','rock'),('Bark012','bark'),('Planks037A','wood'),('Bricks076C','blocks'),('RoofingTiles006','tiles')]:
    save(load(n,'Color').resize((1024,1024)), name); save(load(n,'NormalGL').resize((512,512)), name+'_n', 88)
def pieces(n, least=600):
    """each separate leaf or blade of a set, cut out by its opacity"""
    col, a = load(n,'Color'), load(n,'Opacity','L'); W,H = a.size; px = a.load(); seen = bytearray(W*H); out = []
    for y in range(0,H,2):
        for x in range(0,W,2):
            if px[x,y] < 128 or seen[y*W+x]: continue
            todo=[(x,y)]; seen[y*W+x]=1; box=[x,y,x,y]; c=0
            while todo:
                i,j=todo.pop(); c+=1; box=[min(box[0],i),min(box[1],j),max(box[2],i),max(box[3],j)]
                for u,v in ((i+2,j),(i-2,j),(i,j+2),(i,j-2)):
                    if 0<=u<W and 0<=v<H and not seen[v*W+u] and px[u,v]>=128: seen[v*W+u]=1; todo.append((u,v))
            if c*4 < least: continue
            b=(max(0,box[0]-2),max(0,box[1]-2),min(W,box[2]+3),min(H,box[3]+3)); im=col.crop(b).convert('RGBA'); im.putalpha(a.crop(b)); out.append(im)
    return out
def paste(canvas, im, cx, cy, ang, pivot=(.5,.5)):
    w,h=im.size; big=Image.new('RGBA',(w*3,h*3)); big.paste(im,(int(w*1.5-w*pivot[0]),int(h*1.5-h*pivot[1])))
    r=big.rotate(ang,resample=Image.BICUBIC); canvas.alpha_composite(r,(0,0),(0,0)) if False else canvas.paste(r,(int(cx-w*1.5),int(cy-h*1.5)),r)
def shade(im,k): r,g,b,a=im.split(); rgb=ImageEnhance.Brightness(Image.merge('RGB',(r,g,b))).enhance(k); rgb.putalpha(a); return rgb
def bleed(im):
    """the colour of the clear pixels is that of their neighbours, so that no pale rim shows when seen small"""
    rgb=Image.new('RGB',im.size); a=im.split()[3]; small=im.copy()
    st=[p for p in im.resize((64,64)).getdata() if p[3]>100]; avg=tuple(sum(p[i] for p in st)//len(st) for i in range(3))
    base=Image.new('RGB',im.size,avg); base.paste(im,(0,0),a.point(lambda v:255 if v>60 else 0)); base.putalpha(a); return base
blades = pieces('Foliage001', 300); print('blades', len(blades))
# a tuft of grass, rooted at the bottom edge
C=Image.new('RGBA',(512,512))
for i in range(95):
    b=random.choice(blades); h=random.randint(220,500); w=max(7,int(b.width*h/b.height*1.5)); t=b.resize((w,h),Image.LANCZOS)
    if random.random()<.5: t=t.transpose(Image.FLIP_LEFT_RIGHT)
    x=256+random.gauss(0,75); paste(C,shade(t,random.uniform(.8,1.5)),x,508,random.uniform(-20,20)-(x-256)*.07,(.5,1.))
TUFT=bleed(C)
# a bough of pine, from the trunk on the left to the tip on the right
C=Image.new('RGBA',(1024,512)); d=ImageDraw.Draw(C); needle=max(blades,key=lambda b:b.height/b.width)
def twig(x0,y0,ang,L,wid):
    x1,y1=x0+math.cos(ang)*L,y0+math.sin(ang)*L; d.line((x0,y0,x1,y1),fill=(74,56,42,255),width=wid)
    n=int(L/3.2)
    for i in range(n):
        s=(i+random.random())/n; px_,py_=x0+(x1-x0)*s,y0+(y1-y0)*s; side=random.choice((-1,1)); a=ang+side*random.uniform(.5,1.15); l=int(random.uniform(46,82)*(1-.35*s))
        t=needle.resize((random.randint(7,10),l),Image.LANCZOS); paste(C,shade(t,random.uniform(.62,1.25)),px_,py_,-math.degrees(a)-90,(.5,1.))
twig(8,256,0,930,13)
for i in range(13):
    s=.06+i*.068; side=1 if i%2 else -1; twig(8+930*s,256,side*random.uniform(.55,.85),300*(1-s*.7),7)
PINE=bleed(C)
def cluster(n,name,count,size,tone):
    L=pieces(n,1500); print(name,len(L)); C=Image.new('RGBA',(512,512))
    for i in range(count):
        a=random.uniform(0,math.tau); r=math.sqrt(random.random())*195; x,y=256+math.cos(a)*r,256+math.sin(a)*r*.92
        im=random.choice(L); s=random.uniform(*size)/max(im.size); im=im.resize((max(4,int(im.width*s)),max(4,int(im.height*s))),Image.LANCZOS)
        paste(C,shade(im,random.uniform(*tone)*(.75+.35*i/count)),x,y,random.uniform(0,360))
    return bleed(C)
GOLD=cluster('LeafSet030','gold',150,(90,135),(.85,1.35))
GREEN=cluster('LeafSet026','green',150,(75,110),(.55,1.0))
# one sheet for every cut-out: the pine bough on top, then grass tuft and golden leaves, then green leaves (see real.js)
A=Image.new('RGBA',(1024,1536),(70,80,45,0))
for im,at in ((PINE,(0,0)),(TUFT,(0,512)),(GOLD,(512,512)),(GREEN,(0,1024))): A.paste(im,at)
save(A,'cards',86)
