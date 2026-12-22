import sys,time,torch,types; import os; S=os.environ['GEN'].rstrip('/')+'/'; sys.path.insert(0,S+'sgrepo'); t=time.time()
sys.modules['rm_anime_bg']=types.ModuleType('a'); c=types.ModuleType('b'); c.get_mask=c.SCALE=None; sys.modules['rm_anime_bg.cli']=c; import diffusers,importlib.machinery as im_; o=types.ModuleType('onnxruntime'); o.__spec__=im_.ModuleSpec('onnxruntime',None); sys.modules['onnxruntime']=o
import infer_canonicalize as I; from omegaconf import OmegaConf; from PIL import Image; from diffusers import DDIMScheduler,AutoencoderKL
from transformers import CLIPTextModel,CLIPTokenizer,CLIPImageProcessor,CLIPVisionModelWithProjection
import canonicalize.models.transformer_mv2d as T, canonicalize.models.refunet as Rf, torch.nn.functional as FN
T.xformers=types.SimpleNamespace(ops=types.SimpleNamespace(memory_efficient_attention=lambda q,k,v,attn_bias=None,op=None,scale=None:FN.scaled_dot_product_attention(q[None].contiguous(),k[None].contiguous(),v[None].contiguous())[0])); Rf.is_xformers_available=lambda:True
_u=I.UNetMV2DConditionModel.forward
def _f(s,*a,**k): print('unet',round(time.time()-t),flush=True); return _u(s,*a,**k)
I.UNetMV2DConditionModel.forward=_f
T.MVAttnProcessor.__call__=T.XFormersMVAttnProcessor.__call__
W=torch.bfloat16; I.weight_dtype=W; p=S+'sg/StdGEN-canonicalize-1024'; cfg=OmegaConf.load(S+'sgrepo/configs/canonicalization-infer.yaml'); k=OmegaConf.to_container(cfg.unet_from_pretrained_kwargs)
te=CLIPTextModel.from_pretrained(p,subfolder='text_encoder',variant='fp16').to(W); ie=CLIPVisionModelWithProjection.from_pretrained(p,subfolder='image_encoder').to(W); vae=AutoencoderKL.from_pretrained(p,subfolder='vae').to(W)
un=I.UNetMV2DConditionModel.from_pretrained_2d(p,subfolder='unet',local_crossattn=True,**k).to(W); rf=I.UNetMV2DRefModel.from_pretrained_2d(p,subfolder='ref_unet',local_crossattn=True,**k).to(W); print('loaded',round(time.time()-t),flush=True)
tk=CLIPTokenizer.from_pretrained(p,subfolder='tokenizer'); fe=CLIPImageProcessor()
pipe=I.CanonicalizationPipeline(vae=vae,text_encoder=te,tokenizer=tk,unet=un,ref_unet=rf,feature_extractor=fe,image_encoder=ie,scheduler=DDIMScheduler.from_pretrained(p,subfolder='scheduler-zerosnr'))
for a in sys.argv[2:]:
    src,out,seed=a.split(':'); im=I.inference(pipe,None,Image.open(src).convert('RGBA'),vae,fe,ie,un,rf,tk,te,p,torch.Generator().manual_seed(int(seed)),dict(guidance_scale=5.0,use_inv_latent=False),640,1024,'image',use_noise=False,seed=int(seed),timestep=int(sys.argv[1])); im.save(out); print('done',out,round(time.time()-t),flush=True)
print('ALL',flush=True)
