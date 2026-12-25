#!/usr/bin/env python3
"""Traduz o GLSL do jogo (guardado em godot/data/scene.json) para sombreadores da Godot (godot/shaders)."""
import json, re, subprocess, os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
S = json.load(open(os.path.join(ROOT, 'data/scene.json')))
OUT = os.path.join(ROOT, 'shaders'); os.makedirs(OUT, exist_ok=True)

def cpp(src, defines):
    head = ''.join(f'#define {k} {v}\n' for k, v in defines.items())
    r = subprocess.run(['cpp', '-P', '-w', '-undef', '-nostdinc'], input=head + src, capture_output=True, text=True, check=True)
    return r.stdout

def block(src, start):
    """índice logo depois da chave que fecha o bloco que começa em start"""
    i = src.index('{', start); d = 0
    for j in range(i, len(src)):
        d += {'{': 1, '}': -1}.get(src[j], 0)
        if d == 0: return j + 1
    raise ValueError('chaves')

def cut_main(src):
    a = src.index('void main('); b = block(src, a); body = src[src.index('{', a) + 1:b - 1]
    return src[:a] + src[b:], body

def take(src, word):
    """tira as declarações `word tipo nome, nome2[n];` e devolve [(tipo, nome)]"""
    out = []
    def f(m):
        typ = m.group(2)
        for n in m.group(3).split(','): out.append((typ, n.strip()))
        return ''
    src = re.sub(r'\b' + word + r'\s+((?:highp|mediump|lowp)\s+)?(\w+)\s+([^;]+);', f, src)
    return src, out

def sampler_hint(name, tex):
    if name == 'uTA': return ' : source_color, repeat_enable, filter_linear_mipmap_anisotropic'
    if name == 'uNA': return ' : repeat_enable, filter_linear_mipmap_anisotropic'
    if tex is None: return ''
    t = S['tex'][tex]
    if 'raw' in t: return ' : repeat_disable, filter_nearest'
    h = ['repeat_enable' if t['repeat'] else 'repeat_disable', 'filter_linear_mipmap_anisotropic']
    if t['srgb']: h.insert(0, 'source_color')
    return ' : ' + ', '.join(h)

def split_args(s):
    out, d, a = [], 0, 0
    for i, c in enumerate(s):
        d += {'(': 1, ')': -1}.get(c, 0)
        if c == ',' and d == 0: out.append(s[a:i]); a = i + 1
    return out + [s[a:]]

def mat2s(src):
    # a Godot não monta mat2 com quatro números
    i = 0
    while True:
        i = src.find('mat2(', i)
        if i < 0: return src
        d = 0
        for j in range(i + 4, len(src)):
            d += {'(': 1, ')': -1}.get(src[j], 0)
            if d == 0: break
        a = split_args(src[i + 5:j])
        if len(a) == 4: src = src[:i] + f'mat2(vec2({a[0]},{a[1]}),vec2({a[2]},{a[3]}))' + src[j + 1:]
        i += 5

def common(src):
    src = mat2s(src).replace('vec2 o=vec2(x,y)', 'vec2 o=vec2(float(x),float(y))').replace('ivec2(i)&255', 'ivec2(int(i.x)&255,int(i.y)&255)')
    src = re.sub(r'precision\s+\w+\s+float\s*;', '', src)
    src = src.replace('texture2D(', 'texture(')
    src = src.replace('-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])', 'vCamF')
    src = src.replace('cameraPosition', 'vCam')
    return src

POST = S['post']
def grade():
    mt = POST['mTint']
    return f'''
// o que o pós-processamento do jogo faz com a cor (src/render/post.js), aqui por material. who: 1 cenário, 2 lutador
vec3 tone_(vec3 x){{ x=max(x,vec3(0.)); float m=max(x.r,max(x.g,x.b))+1e-5,k=m<.62?m:.62+.38*(1.-exp(-(m-.62)/.38)); return mix(x*(k/m),vec3(k),smoothstep(1.3,5.,m)*.85); }}
vec3 finish(vec4 o){{ vec3 c=o.rgb; float raw=max(c.r,max(c.g,c.b)),chr=(raw-min(c.r,min(c.g,c.b)))/(raw+.001); float hot=smoothstep(1.3,2.4,raw);
  c=pow(tone_(c*1.28),vec3(1./2.2)); float L=dot(c,vec3(.3,.59,.11)); c=mix(vec3(L),c,{POST['sat']:.5f}); c=clamp((c-.46)*{POST['contrast']:.5f}+.46,vec3(0.),vec3(1.));
  float sc=clamp(1.-abs(o.a-1.),0.,1.)*{POST['uPaint']:.3f}, fig=clamp(o.a-1.,0.,1.)*{POST['uPaint']:.3f}; float l=dot(c,vec3(.3,.59,.11));
  vec3 b=mix(vec3(l),c,1.10); b=(b-.55)*1.18+.47; b*=mix(vec3(.80,.90,1.18),vec3(1.03,1.0,.95),smoothstep(.25,.75,l)); c=mix(c,clamp(b,vec3(0.),vec3(1.)),sc*(1.-hot));
  c=mix(c,clamp((mix(vec3(l),c,1.18)-.5)*1.10+.54,vec3(0.),vec3(1.)),fig);
  float keep=max(smoothstep(.9,1.4,raw)*smoothstep(.2,.55,chr),smoothstep(3.,5.,raw)), w=clamp(1.-abs(o.a-1.),0.,1.)*(1.-keep);
  vec3 md=mix(vec3(dot(c,vec3(.3,.59,.11))),c,{POST['mSat']:.5f})*{POST['mExpo']:.5f}*vec3({mt[0]},{mt[1]},{mt[2]}); c=clamp(mix(c,md,w),vec3(0.),vec3(1.));
  return mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(vec3(.04045), c)); }}
'''

def build(key, m):
    D = dict(m['defines']); vs, fs = m['vs'], m['fs']
    kind = 'cel' if 'skinning_pars_vertex' in vs else 'grass' if 'attribute vec4 r;attribute vec2 w;' in vs else 'flower' if 'attribute float y;attribute vec4 r;' in vs else 'sky'
    mesh = [x for x in S['meshes'] if x['mat'] == key][0]; attrs = S['geos'][mesh['geo']]['attrs']
    skin, cloth = mesh['kind'] == 'skin', mesh['kind'] == 'cloth'
    if kind == 'cel':
        D.pop('SOFT', None)  # o balanço de partes moles não entra no teste
        if skin: D['USE_SKINNING'] = 1
        vs = vs.replace('#include <common>', '').replace('#include <skinning_pars_vertex>', 'uniform mat4 bones[80];').replace('#include <skinbase_vertex>',
            'int bi0=int(UV2.x+.5),bi1=int(UV2.y+.5); mat4 boneMatX=bones[bi0%256],boneMatY=bones[bi0/256],boneMatZ=bones[bi1%256],boneMatW=bones[bi1/256];').replace('bindMatrixInverse*sk*bindMatrix', 'sk')
        fs = '#define shade1(t,m,p,b,x) SHADE_##t\n#define SHADE_uShS SH_\n#define SHADE_uShD SH_\n#define SHADE_uSelf 1.\n' + fs[:fs.index('float shade1(')] + fs[block(fs, fs.index('float shade1(')):]
    lit = kind == 'cel' and 'OUTLINE' not in D
    vs, fs = common(cpp(vs, D)), common(cpp(fs, D))
    uni = {}
    vs, u1 = take(vs, 'uniform'); fs, u2 = take(fs, 'uniform')
    for typ, n in u1 + u2: uni.setdefault(n, typ)
    for n in list(uni):
        if uni[n] == 'sampler2DShadow' or n in ('uSoft',): del uni[n]
    vs, at = take(vs, 'attribute')
    vs, va = take(vs, 'varying'); fs, vb = take(fs, 'varying')
    var = {}
    for typ, n in va + vb: var.setdefault(n, typ)
    vs, vmain = cut_main(vs); fs, fmain = cut_main(fs)
    vfun, ffun = vs.strip(), fs.strip()
    # funções iguais nos dois lados (ruído) só uma vez
    names = set(re.findall(r'^\s*\w+\s+(\w+)\s*\([^)]*\)\s*\{', ffun, re.M))
    for n in re.findall(r'^\s*\w+\s+(\w+)\s*\([^)]*\)\s*\{', vfun, re.M):
        if n in names:
            a = re.search(r'^\s*\w+\s+' + n + r'\s*\(', vfun, re.M).start(); vfun = vfun[:a] + vfun[block(vfun, a):]

    # ---- vértice
    A = []
    def decl(n, expr):
        t = dict((b, a) for a, b in at).get(n)
        if t: A.append(f'  {t} {n}={expr};')
    if kind == 'cel':
        A += ['  vec3 position=VERTEX; vec3 normal=NORMAL;']
        if cloth: A += [f'  {{ int row=int(uRow); position=texelFetch(uAnimP,ivec2(VERTEX_ID,row),0).xyz; normal=texelFetch(uAnimN,ivec2(VERTEX_ID,row),0).xyz; }}']
        decl('aSN', 'normal' if cloth else 'CUSTOM0.xyz'); decl('aMat', 'CUSTOM0.w'); decl('aColor', 'CUSTOM1.xyz'); decl('aSway', 'CUSTOM1.w')
        decl('aFold', 'CUSTOM2'); decl('aLay', 'CUSTOM2'); decl('aArm', 'CUSTOM3.xy'); decl('aRest', 'vec3(UV,UV2.x)'); A.append('  vec2 uv=UV;')
        if skin: A += ['  vec4 skinWeight=COLOR;']
    elif kind == 'grass' or kind == 'flower':
        A += ['  vec3 position=VERTEX;', '  float y=CUSTOM0.x;']
        if kind == 'grass': A += ['  vec2 w=CUSTOM0.yz;']
        A += ['  vec4 r=INSTANCE_CUSTOM;']
    else:
        A += ['  vec3 position=VERTEX;']
    b = vmain
    b = b.replace('gl_Position=p.xyww*vec4(1.,1.,.999999,1.);', 'POSITION=p; POSITION.z=p.w*1e-6; VERTEX=(VIEW_MATRIX*vec4(d,1.)).xyz;')
    b = re.sub(r'gl_Position=projectionMatrix\*viewMatrix\*(\w+);', r'VERTEX=(VIEW_MATRIX*\1).xyz;', b)
    b = b.replace('projectionMatrix', 'PROJECTION_MATRIX').replace('viewMatrix', 'VIEW_MATRIX').replace('modelViewMatrix', 'MODELVIEW_MATRIX').replace('modelMatrix', 'MODEL_MATRIX')
    if kind == 'cel' and 'CARD' not in D: pass
    post_v = []
    if kind == 'cel':
        post_v += ['  vInst=uInst>.5?fract(MODEL_MATRIX[3].x*3.17+MODEL_MATRIX[3].z*7.31+MODEL_MATRIX[3].y*1.7):0.;',
                   '  NORMAL=normalize(mat3(VIEW_MATRIX)*vN);']
        uni['uInst'] = 'float'
        if cloth: uni.update({'uRow': 'float', 'uAnimP': 'sampler2D', 'uAnimN': 'sampler2D'})
    vcam = ['  vCam=CAMERA_POSITION_WORLD; vCamF=-vec3(VIEW_MATRIX[0][2],VIEW_MATRIX[1][2],VIEW_MATRIX[2][2]);']
    var.update({'vCam': 'vec3', 'vCamF': 'vec3'})

    # ---- fragmento
    body = fmain
    disc = []
    if kind == 'cel':
        body = re.sub(r'gl_FragColor\s*=\s*([^;]+);(\s*return;)?', r'return \1;', body)
        body = body.replace('gl_FrontFacing', 'FF_').replace('gl_FragCoord', 'FC_')
        if 'SEE' in D:
            a = body.find('{ vec3 r=vW-')
            if a >= 0:
                e = block(body, a); see = body[a:e]; body = body[:a] + body[e:]
                disc.append('  ' + see.replace('gl_FragCoord', 'FRAGCOORD').replace('FC_', 'FRAGCOORD'))
        if 'MAP' in D: disc.append('  if(texture(uMap,vUv).a<.5) discard;')
        if 'CARD' in D: disc.append('  if(vUv.x>=0.){ vec4 ph=texture(uCards,vUv); vec2 tp=fwidth(vUv)*vec2(1024.,1536.); float lod=max(0.,log2(max(tp.x,tp.y))); if(ph.a*(1.+lod*.22)<.45||uTexOn<.5) discard; }')
        if 'FACE' in D: disc.append('  if(texture(uFaceTex,vUv).a<.45) discard;')
        body = body.replace('discard;', 'return vec4(0.);')
        var['vFront'] = 'float'
        fn = f'vec4 cel_main(bool FF_, vec2 FC_, float SH_){{{body}\n}}'
    elif kind == 'grass' or kind == 'flower':
        body = re.sub(r'gl_FragColor\s*=\s*([^;]+);', r'ALBEDO=finish(vec4((\1).rgb,1.));', body)
        fn = ''
    else:
        body = re.sub(r'gl_FragColor\s*=\s*([^;]+);', r'ALBEDO=finish(vec4((\1).rgb,1.));', body)
        fn = ''

    side = {0: 'cull_back', 1: 'cull_front', 2: 'cull_disabled'}[m['side']]
    modes = ['skip_vertex_transform', side, 'fog_disabled']
    modes += ['ambient_light_disabled', 'specular_disabled'] if lit else ['unshaded']
    U = []
    for n, typ in uni.items():
        v = m['uniforms'].get(n.split('[')[0])
        tex = v['tex'] if isinstance(v, dict) and 'tex' in v else None
        U.append(f'uniform {typ} {n}{sampler_hint(n, tex) if typ.startswith("sampler") else ""};' if not n.endswith(']') else f'uniform {typ} {n};')
    V = [f'varying {t} {n};' for n, t in var.items()]
    code = ['shader_type spatial;', f'render_mode {", ".join(modes)};', '// GERADO por tools/shaders.py a partir do sombreador do jogo; não editar à mão', *U, *V, vfun, ffun, grade(),
            fn, 'void vertex(){', *A, *vcam, b, *post_v, '}']
    if kind == 'cel':
        if lit:
            code += ['void fragment(){', *disc, '  vFront=FRONT_FACING?1.:0.;', '  ALBEDO=vec3(1.);', '}',
                     'void light(){ if(LIGHT_IS_DIRECTIONAL){ vec4 o=cel_main(vFront>.5,FRAGCOORD.xy,ATTENUATION); DIFFUSE_LIGHT=finish(o); } }']
        else:
            code += ['void fragment(){', *disc, '  ALBEDO=finish(cel_main(FRONT_FACING,FRAGCOORD.xy,1.));', '}']
    else:
        mark = ['  ROUGHNESS=0.; // o contorno de nanquim pula o capim (ink.gdshader)'] if kind in ('grass', 'flower') else []
        code += ['void fragment(){', body.replace('gl_FragCoord', 'FRAGCOORD'), *mark, '}']
    open(os.path.join(OUT, f'{key}.gdshader'), 'w').write('\n'.join(code) + '\n')

for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
ids = {}
for i, (k, m) in enumerate(S['mats'].items()): build(k, m)
print(len(S['mats']), 'sombreadores')
