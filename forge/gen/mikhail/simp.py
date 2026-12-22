import cv2,numpy as np; from PIL import Image,ImageDraw
im=np.asarray(Image.open('c1.png').convert('RGB')); s=cv2.pyrMeanShiftFiltering(cv2.medianBlur(im,7),14,38); f=Image.fromarray(s); f.save('sf.png')
b=Image.fromarray(s[:,::-1].copy()).resize((1280,2048),Image.LANCZOS); d=ImageDraw.Draw(b); P=lambda *p,c:d.polygon([(x*2,y*2) for x,y in p],fill=c); wh=(208,198,200); sh=(150,140,148)
P((262,268),(290,254),(350,254),(378,268),(410,300),(425,400),(440,470),(438,500),(320,512),(202,500),(200,470),(215,400),(230,300),c=wh)
P((300,262),(340,262),(334,300),(320,330),(306,300),c=sh); P((228,330),(262,400),(238,470),c=sh); P((412,330),(378,400),(402,470),c=sh); P((320,400),(336,510),(304,510),c=sh)
P((282,244),(358,244),(356,266),(320,272),(284,266),c=(30,48,42)); d.ellipse([540,196,740,470],fill=(22,20,26))
for x in range(-3,4): P((300+x*13,215),(330+x*13,215),(318+x*15,258-abs(x)*7),c=(22,20,26) if x%2 else (40,38,48))
b.resize((640,1024),Image.LANCZOS).save('sb.png')
