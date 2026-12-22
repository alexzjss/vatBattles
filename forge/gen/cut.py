import sys,numpy as np; from PIL import Image; from scipy.ndimage import label,binary_erosion,gaussian_filter as g
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); w=a.min(2)>243; l,n=label(w); e=set(l[0])|set(l[:,0])|set(l[:,-1])|set(l[-1]); e.discard(0); bg=np.isin(l,list(e)); m=~bg; l,n=label(m); s=np.bincount(l.ravel()); s[0]=0; m=l==s.argmax(); m=binary_erosion(m,iterations=1)
o=np.dstack([a,g(m.astype(float),.7)*255]).clip(0,255).astype('u1'); im=Image.fromarray(o); im=im.resize((im.width*2,im.height*2),Image.LANCZOS); im.save(sys.argv[2])
