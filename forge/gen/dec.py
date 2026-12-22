# latent -> mesh, own coarse-to-fine decoder: dec.py name [res]
import sys,torch,time,numpy as np; import os; S=os.environ['GEN'].rstrip('/')+'/'; sys.path.insert(0,S+'repo'); t=time.time()
from safetensors import safe_open; from omegaconf import OmegaConf; from hy3dgen.shapegen.models import ShapeVAE; from scipy.ndimage import binary_dilation,zoom; from skimage.measure import marching_cubes; import trimesh
name=sys.argv[1]; R=int(sys.argv[2]) if len(sys.argv)>2 else 384
c=OmegaConf.load(S+'mv/hunyuan3d-dit-v2-mv-turbo/config.yaml'); v=ShapeVAE(**OmegaConf.to_container(c.vae.params)); f=safe_open(S+'mv/hunyuan3d-dit-v2-mv-turbo/model.fp16.safetensors','pt'); v.load_state_dict({k[4:]:f.get_tensor(k) for k in f.keys() if k.startswith('vae.')},strict=False); v=v.float().eval()
B=1.01
def q(p):
    o=[]
    for i in range(0,len(p),20000):
        with torch.autocast('cpu',torch.bfloat16): o.append(v.geo_decoder(queries=torch.from_numpy(p[i:i+20000]).float()[None],latents=z).float()[0,:,0])
    return torch.cat(o).numpy()
with torch.inference_mode():
    l=torch.load(S+name+'.pt').float()
    with torch.autocast('cpu',torch.bfloat16): z=v.decode(l/v.scale_factor)
    z=z.float(); r=R//8; g=np.stack(np.meshgrid(*[np.linspace(-B,B,r+1)]*3,indexing='ij'),-1).reshape(-1,3); V=q(g).reshape((r+1,)*3)
    while r<R:
        s=V>0; near=binary_dilation(s,iterations=1)&~(~binary_dilation(~s,iterations=1)); near|=np.abs(V)<.9; r*=2; U=zoom(V,(r+1)/V.shape[0],order=1,grid_mode=False); n=np.zeros((r+1,)*3,bool); i=np.argwhere(near)*2; n[tuple(i.T)]=1; n=binary_dilation(n,np.ones((3,3,3))); i=np.argwhere(n); U[n]=q(i/r*2*B-B); V=U; print(r,len(i),round(time.time()-t),flush=True)
P,F,_,_=marching_cubes(V,0.); P=P/R*2*B-B; m=trimesh.Trimesh(P,F[:,::-1]); 
if m.volume<0: m.invert()
m.export(S+name+'.ply'); print(len(P),len(F),P.min(0),P.max(0),round(time.time()-t))
