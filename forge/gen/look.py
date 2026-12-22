# look.py out.png a.ply b.ply ... : clay views, painter by z-buffer splat
import sys,trimesh,numpy as np; from PIL import Image
import os; S=os.environ['GEN'].rstrip('/')+'/'; rows=[]
for n in sys.argv[2:]:
    m=trimesh.load(S+n,process=False); k=max(1,int(3e6/len(m.faces))); p,f=trimesh.sample.sample_surface(m,2500000,seed=1); N=m.vertex_normals[m.faces[f]].mean(1); c=(m.bounds[0]+m.bounds[1])/2; s=700/(m.bounds[1]-m.bounds[0]).max(); r=[]
    for a in (0,45,90,180,270):
        a=np.radians(a); M=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]); q=(p-c)@M.T*s; w=N@M.T; o=np.argsort(q[:,2]); x=(q[o,0]+280).astype(int); y=(375-q[o,1]).astype(int); im=np.full((750,560,3),235.); ok=(x>=0)&(x<560)&(y>=0)&(y<750); sh=(np.clip(w[o]@np.array([-.4,.6,.7]),0,1)*170+50+30*np.clip(w[o][:,0],0,1)); im[y[ok],x[ok]]=sh[ok][:,None]; r.append(im)
    rows.append(np.concatenate(r,1))
Image.fromarray(np.concatenate(rows).astype('u1')).save(S+sys.argv[1])
