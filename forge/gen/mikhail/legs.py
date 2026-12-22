# open a gap between the legs of the neutral drawing, from the crotch down
import numpy as np; from PIL import Image,ImageDraw
for f in 'fb':
    a=np.asarray(Image.open(f's{f}.png').convert('RGB')).astype(float); a0=a.copy(); dx=np.abs(np.arange(640)-320)
    for y in range(430,549):
        yy=int(430+(y-430)*(500-430)/118); m=(a0[yy].min(1)>105)&(a0[yy].max(1)<246)&((dx>60) if f=='f' else True)&(dx<124); a[y,m]=a0[yy,m]
    o=a.copy(); H,W=a.shape[:2]; xs=np.arange(W)
    for y in range(520,H):
        t=np.clip((y-520)/300,0,1); sh=30*t; gap=np.interp(y,[585,640,740,828,1024],[0,9,13,20,20]) if y>585 else 0; row=np.full((W,3),254.)
        for s in(1,-1): # each half slides outwards; its inner edge is trimmed for the gap
            src=320+(xs-320)-s*sh; ok=(s*(xs-320)>=max(gap,0))&(s*(src-320)>=-sh); q=np.where(s*(src-320)<1,320+s*np.abs(src-320),src).clip(0,W-1).astype(int); row[ok]=a[y,q[ok]]
            if gap>3: e=ok&(s*(xs-320)<gap+7)&(a[y,q].min(1)<235); row[e]=row[e]*.45
        o[y]=row
    Image.fromarray(o.clip(0,255).astype('u1')).save(f't{f}.png')
