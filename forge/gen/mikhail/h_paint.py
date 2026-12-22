import numpy as np
GREEN,HAORI,BELT,WRAP,SHOE,SOLE,TRIM,BTN,LIN=range(9)
C=np.array([(44,76,64),(216,210,212),(214,209,214),(226,216,208),(40,74,62),(232,228,224),(214,208,218),(222,218,226),(150,142,156)],float); mats=[0,0,5,6,5,5,0,0,0]
crease={GREEN:.014,HAORI:.03}
I=np.array([(14,30,26),(120,108,130),(120,112,128),(140,122,120),(12,26,22),(120,112,118),(110,102,120),(70,66,80),(80,72,90)],float)
def ink(col,lab): return I[lab]
def lab_(x,y,p,n):
    dx=np.abs(x-320); L=np.full(len(x),GREEN); fr=p[:,2]>np.interp(y,[250,500],[-.03,0]); op=np.interp(y,[250,300,330,400,445,500,548],[30,38,40,58,68,77,89]); hem=np.interp(dx,[0,60,115,140],[553,551,546,530])
    L[(y<hem)&(~fr|(dx>op))]=HAORI; b=(L==GREEN)&(y>462)&(y<491); L[b]=BELT; L[(L==GREEN)&(y<456)&(y<277-dx*.0)&(y<np.interp(dx,[0,12,40],[272,262,256]))&(y>np.interp(dx,[0,12,40],[264,254,248]))]=TRIM
    L[(y>826)&(dx<110)]=WRAP; L[y>884]=SHOE; L[y>929]=SOLE
    return L
def paint(x,y,p,n):
    L=lab_(x,y,p,n); fr=p[:,2]>0
    for by in (314,369,423): L[(L==GREEN)&fr&((x-319)**2+(y-by)**2<6.4**2)]=BTN
    c=C[L].copy(); pl=(L==GREEN)&fr&(y<460)&(np.abs(x-310)<1.1)&(y>270); c[pl]=I[GREEN]
    bk=(L==BELT)&fr; dx=np.abs(x-320); dy=np.abs(y-476); r=np.maximum(dx-14,(dy-9)*1.0); c[bk&(np.abs(r-1)<2.4)]=(150,146,162); c[bk&(np.abs(r-4.6)<1.1)]=I[BELT]; return L,c,mats
def vmat(x,y,p,n): return np.array(mats)[lab_(x,y,p,n)]
