# bind.py <mesh.ply> <views prefix> <out> : generated A-pose body -> game rest pose, skin weights, UV + painted texture
import sys,json,numpy as np,trimesh,pymeshlab,xatlas,time; from PIL import Image; from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.ndimage import distance_transform_edt as edt
t0=time.time(); import os; S=os.environ['GEN'].rstrip('/')+'/'; src,out=sys.argv[1:3]; cfg=json.load(open(S+out+'.cfg.json'))
J={k:np.array(v) for k,v in json.load(open(cfg['rig']))['J'].items()}
m=trimesh.load(S+src,process=True); m=max(m.split(only_watertight=False),key=lambda c:len(c.faces))
ms=pymeshlab.MeshSet(); ms.add_mesh(pymeshlab.Mesh(m.vertices,m.faces)); ms.apply_coord_taubin_smoothing(stepsmoothnum=cfg.get('sm0',12)); h=ms.current_mesh(); HV,HF=h.vertex_matrix(),h.face_matrix(); Hn=trimesh.Trimesh(HV,HF,process=False).vertex_normals
e=np.concatenate([HF[:,[0,1]],HF[:,[1,2]],HF[:,[2,0]]]); e=np.concatenate([e,e[:,::-1]]); L_=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(HV),)*2).tocsr(); L_.data[:]=1; dg=np.asarray(L_.sum(1)).ravel(); Q=HV.copy()
for _ in range(cfg.get('valley',14)): Q=.4*Q+.6*(L_@Q)/dg[:,None]
val=((Q-HV)*Hn).sum(1) # valleys: how deep the surface sits under its own average
ms.apply_coord_taubin_smoothing(stepsmoothnum=cfg.get('sm1',25)); ms.meshing_decimation_quadric_edge_collapse(targetfacenum=cfg.get('faces',16000),preservenormal=True,qualitythr=.4); q=ms.current_mesh(); V,F=q.vertex_matrix(),q.face_matrix(); print('mesh',len(V),len(F),round(time.time()-t0))
# drawing pixel (640x1024) -> mesh space : the drawing's top/bottom equal the mesh's
y0,y1=cfg['span']; k=(V[:,1].max()-V[:,1].min())/(y1-y0); px=lambda x,y,z=0:np.array([(x-320)*k,V[:,1].max()-(y-y0)*k,z])
P=cfg['px']; A={n:px(*p) for n,p in P.items()}
def depth(p,r=.05): # centre of the body behind a joint
    d=np.hypot(V[:,0]-p[0],V[:,1]-p[1])<r; return (V[d,2].min()+V[d,2].max())/2 if d.any() else 0
for n in A: A[n][2]=depth(A[n])
for s,g in (('L',1),('R',-1)):
    for n in ('up','fo','ha','ti','th','sh','ft','to'): a=A[n].copy(); a[0]*=g; A[n+s]=a
    A['to'+s][2]=A['ft'+s][2]+.12
# bones: name -> (A-pose head, tail) , (rest head, tail)
mid=lambda a,b,t:a*(1-t)+b*t; B={}
B['hips']=(A['hips'],A['spine'],J['hips'],J['spine']); B['spine']=(A['spine'],A['mid'],J['spine'],J['mid']); B['mid']=(A['mid'],A['chest'],J['mid'],J['chest']); B['chest']=(A['chest'],A['neck'],J['chest'],J['neck'])
B['neck']=(A['neck'],px(320,200,A['neck'][2]),J['neck'],J['head'])
for s in 'LR':
    U,E,H,T=(A[n+s] for n in ('up','fo','ha','ti')); u,e,h,f=J['up'+s],J['fo'+s],J['ha'+s],J['f22'+s]
    B['up'+s]=(U,mid(U,E,.5),u,J['ut'+s]); B['ut'+s]=(mid(U,E,.5),E,J['ut'+s],e); B['fo'+s]=(E,mid(E,H,.55),e,J['fw'+s]); B['fw'+s]=(mid(E,H,.55),H,J['fw'+s],h); B['ha'+s]=(H,T,h,f)
    B['th'+s]=(A['th'+s],A['sh'+s],J['th'+s],J['sh'+s]); B['sh'+s]=(A['sh'+s],A['ft'+s],J['sh'+s],J['ft'+s]); B['ft'+s]=(A['ft'+s],A['to'+s],J['ft'+s],J['to'+s])
N=list(B); W=np.zeros((len(V),len(N))); cs=(J['chest'][1]-J['hips'][1])/(A['chest'][1]-A['hips'][1])
for i,n in enumerate(N):
    a,b=B[n][:2]; d=b-a; L=np.linalg.norm(d); t=((V-a)@d/L**2).clip(0,1); D=np.linalg.norm((V-a-t[:,None]*d)*np.array([1,1,.75]),axis=1); W[:,i]=1/(D/{'t':.05,'s':.05,'f':.05,'u':.05,'h':.05}.get(n[0],.05))**4 if n not in('hips','spine','mid','chest','neck') else 1/(np.maximum(D-(.02 if n=='neck' else .085 if n!='hips' else .06),.004)/.05)**4
arm=[i for i,n in enumerate(N) if n[:2] in('up','ut','fo','fw','ha')]; leg=[i for i,n in enumerate(N) if n[:2] in('th','sh','ft')]
for i,n in enumerate(N):
    s=1 if n[-1]=='L' else -1
    if i in arm:
        u=B['up'+n[-1]][0]; e=B['ut'+n[-1]][1]; ax=(e-u)/np.linalg.norm(e-u); lat=(V-u)@ax; W[:,i]*=1/(1+np.exp(-(lat+.0)/.018)); W[V[:,0]*s<0,i]=0
    if i in leg: W[V[:,0]*s<-.012,i]=0; W[:,i]*=1/(1+np.exp((V[:,1]-A['hips'][1]+.03)/.02))
W/=W.sum(1,keepdims=True); e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); e=np.concatenate([e,e[:,::-1]]); M=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(V),)*2).tocsr(); M.data[:]=1; dg=np.asarray(M.sum(1)).ravel(); 
for _ in range(cfg.get('smooth',6)): W=.5*W+.5*(M@W)/dg[:,None]
# unpose
def frame(d,ref): y=d/np.linalg.norm(d); z=ref-y*(ref@y); z/=np.linalg.norm(z); return np.stack([np.cross(y,z),y,z],1)
R=np.zeros_like(V); Rn=np.zeros((len(V),3,3)); zf=np.array([0,0,1.]); girth=cfg['girth']
for i,n in enumerate(N):
    a,b,c,d=B[n]; Q,Z=frame(b-a,zf if n[:2]!='ft' else np.array([0,1.,0])),frame(d-c,zf if n[:2]!='ft' else np.array([0,1.,0])); s=np.linalg.norm(d-c)/np.linalg.norm(b-a); g=girth[n[:2] if n[-1] in'LR' else n]; X=Z@np.diag([g[0],s,g[1]])@Q.T; R+=W[:,i:i+1]*((V-a)@X.T+c); Rn+=W[:,i,None,None]*(Z@Q.T)
nv=trimesh.Trimesh(V,F,process=False).vertex_normals; f=np.asarray(R)
X_=lambda q:(q[:,0]/k+320,(V0max-q[:,1])/k+y0); V0max=V[:,1].max(); xx,yy=X_(V); dead=yy<cfg['neck']+.0*xx
u,e_=A['upL'],A['foL']; ax=(e_-u)/np.linalg.norm(e_-u); lat=np.abs(V[:,0])*ax[0]+V[:,1]*ax[1]-u@(ax*[1,1,0]); dead|=(lat>np.linalg.norm(e_-u)+cfg['cuff'])&(W[:,arm].sum(1)>.5); F=F[~dead[F].any(1)]
_m=trimesh.Trimesh(V,F,process=False); cc=trimesh.graph.connected_component_labels(_m.face_adjacency,len(F)); F=F[np.isin(cc,np.where(np.bincount(cc)>200)[0])]
vm,Fi,uv=xatlas.parametrize(V.astype('f4'),F.astype('u4'),nv.astype('f4')); print('uv',len(vm),round(time.time()-t0),flush=True)
P0,N0=V[vm],nv[vm]; T=2048
# rasterise surface points into the atlas
tri=uv[Fi]*T; pos=np.zeros((T,T,3),'f4'); nor=np.zeros((T,T,3),'f4'); msk=np.zeros((T,T),bool); lo=np.floor(tri.min(1)).astype(int).clip(0,T-1); hi=np.ceil(tri.max(1)).astype(int).clip(0,T-1)
for k_ in range(len(Fi)):
    a,b,c=tri[k_]; x,y=np.meshgrid(np.arange(lo[k_,0],hi[k_,0]+1),np.arange(lo[k_,1],hi[k_,1]+1)); X=np.stack([x.ravel()+.5,y.ravel()+.5],1); det=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(det)<1e-9: continue
    w1=((X[:,0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(X[:,1]-a[1]))/det; w2=((b[0]-a[0])*(X[:,1]-a[1])-(X[:,0]-a[0])*(b[1]-a[1]))/det; w0=1-w1-w2; o=(w0>-.02)&(w1>-.02)&(w2>-.02)
    if o.any(): u=X[o].astype(int); ww=np.stack([w0,w1,w2],1)[o]; pos[u[:,1],u[:,0]]=ww@P0[Fi[k_]]; nor[u[:,1],u[:,0]]=ww@N0[Fi[k_]]; msk[u[:,1],u[:,0]]=1
print('raster',round(time.time()-t0),flush=True); p,n=pos[msk],nor[msk]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
px_,py_=p[:,0]/k+320,(V0max-p[:,1])/k+y0; import importlib.util as iu; sp=iu.spec_from_file_location('paint',S+out+'_paint.py'); md=iu.module_from_spec(sp); sp.loader.exec_module(md)
lab,col,mats=md.paint(px_,py_,p,n) # label per texel, colour, label->material
g_=(np.bincount(np.zeros(1,int)),); LT=np.full((T,T),-1); LT[msk]=lab
tv=cKDTree(HV); d_,j_=tv.query(p,k=3,workers=4); v_=val[j_].mean(1); th=np.array([np.quantile(v_[lab==l],1-md.crease[l]) if l in md.crease and (lab==l).any() else 9 for l in range(len(mats))])[lab]; a_=np.clip((v_-th)/(th*.35),0,1)[:,None]; col=col*(1-a_)+md.ink(col,lab)*a_
# ink between two regions, measured on the surface
bt=[cKDTree(p[lab==l][::3]) if (lab==l).any() else None for l in range(len(mats))]; dm=np.full(len(p),9.)
for l,tr in enumerate(bt):
    if tr is None: continue
    o=lab!=l; d,_=tr.query(p[o],distance_upper_bound=.012,workers=4); dm[o]=np.minimum(dm[o],d)
o=np.clip((.0042-dm)/.0012,0,1)[:,None]; col=col*(1-o)+md.ink(col,lab)*.8*o; print('paint',round(time.time()-t0),flush=True)
tex=np.zeros((T,T,3)); tex[msk]=col; i=edt(~msk,return_distances=False,return_indices=True); tex=tex[i[0],i[1]]; tex[-6:,-6:]=255; Image.fromarray(tex.clip(0,255).astype('u1')).save(S+out+'_tex.png')
# weights top4
Wt=W[vm]; o=np.argsort(-Wt,1)[:,:4]; w4=np.take_along_axis(Wt,o,1); w4/=w4.sum(1,keepdims=True); Rm=np.asarray(R)[vm]; ap=(P0-A['foL']); 
np.savez(S+out+'.npz',P=Rm.astype('f4'),A=P0.astype('f4'),UV=uv.astype('f4'),I=Fi.astype('u4'),so=o,sw=w4.astype('f4')); json.dump(N,open(S+out+'_bones.json','w'))
import struct; b=[Rm.astype('f4'),uv.astype('f4'),Fi.astype('u4'),o.astype('u4'),w4.astype('f4')]; open(S+out+'.bin','wb').write(b''.join(x.tobytes() for x in b)); json.dump(dict(mat=[int(x) for x in md.vmat(P0[:,0]/k+320,(V0max-P0[:,1])/k+y0,P0,N0)],n=len(Rm),f=len(Fi),bones=N),open(S+out+'.json','w')); print('done',Rm.min(0),Rm.max(0),round(time.time()-t0))
