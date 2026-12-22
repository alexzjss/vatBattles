import sys,time,torch; import os; S=os.environ['GEN'].rstrip('/')+'/'; sys.path.insert(0,S+'repo')
from PIL import Image; from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline as P
import torch.nn.attention as A, contextlib
torch.backends.cuda.sdp_kernel=lambda *a,**k:contextlib.nullcontext()
out,octree,steps=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); im={k:Image.open(v).convert('RGBA') for k,v in (a.split('=') for a in sys.argv[4:])}
t=time.time(); lg=lambda *a:print(round(time.time()-t),*a,flush=True)
d=S+'mv/hunyuan3d-dit-v2-mv-turbo/'; p=P.from_single_file(d+'model.fp16.safetensors',d+'config.yaml',device='cpu',dtype=torch.bfloat16,use_safetensors=True); lg('loaded')
import os
with torch.inference_mode():
    if os.path.exists(S+out+'.pt'): l=torch.load(S+out+'.pt')
    else: l=p(image=im,num_inference_steps=steps,generator=torch.manual_seed(7),output_type='latent',callback=lambda i,*a:lg('step',i),callback_steps=1); torch.save(l,S+out+'.pt'); lg('latent',l.shape)
