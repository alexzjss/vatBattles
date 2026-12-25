// The world, seen whole, at the end of the game (ui/epilogue.js): snow peaks in the north-west, a violet range on the western edge, the great wood and its tower,
// the canyon, rivers and lakes, the ringed monument, ruins and fields. Then fire falls out of the sky and a bird flies over while it all burns.
// Everything is laid out in the units of a 1448 x 1086 chart (px below); one unit is .2 m of the little world. When each thing catches fire is worked out once (arrive).
import { enrich } from '../render/skyfx.js';
import { LIT_ADD } from '../render/cel.js';
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, rng, lerp, clamp, smooth, TAU } from '../core/math.js';

const S = .2, px = (u, v, y = 0) => V((u - 724) * S, y, (v - 543) * S), toU = x => x / S + 724, toV = z => z / S + 543;
/** fire from the sky: [u, v, second it lands, metres a second it then spreads] */
const HITS = [[1150, 420, 8, 4.5], [1000, 760, 12, 5], [890, 590, 16, 5.5], [660, 650, 21, 6], [1180, 990, 24, 8], [330, 420, 27, 7], [700, 320, 31, 6.5], [900, 150, 35, 8], [548, 230, 40, 9], [260, 830, 42, 10], [1250, 240, 45, 12]];
export const LENGTH = 62;

// ---- the chart ----
const RIVERS = [
  [[520, 350, 3], [505, 410, 4], [560, 450, 5], [545, 490, 6], [600, 500, 8], [640, 530, 6]],
  [[975, 495, 6], [950, 535, 8], [905, 545, 10], [860, 575, 16], [885, 610, 14], [850, 650, 14], [880, 670, 7], [930, 695, 6], [945, 730, 7], [1000, 750, 6], [1015, 800, 7], [1050, 830, 6], [1040, 865, 7], [1095, 880, 6], [1115, 915, 7], [1070, 955, 6], [1055, 1000, 7], [985, 1035, 6], [965, 1086, 6]],
];
const LAKES = [[610, 515, 46, 24], [875, 590, 52, 38], [845, 640, 30, 22], [1150, 995, 30, 18], [890, 710, 16, 10], [720, 670, 10, 7], [1020, 715, 18, 10]];
const CANYON = [[1075, 20], [1110, 90], [1140, 140], [1095, 215], [1075, 280], [1010, 340], [1030, 415], [985, 465], [975, 505]];
const PURPLE = [[55, 370], [45, 480], [65, 580], [95, 700], [120, 800], [190, 880], [250, 950], [350, 975], [430, 1020], [540, 1050], [600, 1086]];
const PATHS = [[[566, 905], [600, 820], [640, 770], [630, 700], [672, 650], [700, 560], [660, 470], [590, 400], [555, 300]], [[672, 640], [560, 690], [460, 710], [380, 690], [300, 640]], [[700, 640], [800, 700], [870, 790], [870, 920], [960, 990], [1100, 985], [1200, 930], [1320, 880]], [[630, 770], [500, 790], [390, 800], [300, 760]],
  [[960, 990], [1010, 900], [995, 845], [1090, 790], [1105, 720], [1165, 665], [1240, 600], [1330, 560]], [[780, 560], [860, 500], [930, 420], [960, 370], [1060, 390], [1180, 450], [1270, 495], [1400, 480]], [[566, 905], [700, 960], [830, 960]], [[1000, 620], [1010, 700], [930, 760], [870, 920]]];
const SNOW_R = [[60, 110], [170, 70], [280, 80], [120, 190], [230, 170], [330, 190], [90, 280], [200, 270], [380, 110], [300, 260]];
const ROCK_R = [[90, 320], [170, 380], [250, 420], [330, 470], [420, 500], [280, 330], [200, 480], [320, 560], [420, 600], [150, 420], [380, 420]];

/** distance from (u, v) to a line of points, and the third number of the line there */
const along = (L, u, v) => { let best = 1e9, w = 0; for (let i = 1; i < L.length; i++) { const [ax, ay, aw = 0] = L[i - 1], [bx, by, bw = 0] = L[i], dx = bx - ax, dy = by - ay, t = clamp(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(u - ax - dx * t, v - ay - dy * t); if (d < best) { best = d; w = lerp(aw, bw, t); } } return [best, w]; };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1, y * 2.1) * .3 + noise(x * 4.3, y * 4.3) * .15;

const PEAKS = (() => { const R = rng(311), out = []; const chain = (list, n, h0, h1, r0, r1, kind, jit) => { for (let i = 0; i < n; i++) { const [u, v] = list[Math.floor(R() * list.length)]; out.push([u + (R() - .5) * jit, v + (R() - .5) * jit, lerp(h0, h1, R()), lerp(r0, r1, R()), kind]); } };
  chain(SNOW_R, 70, 8, 22, 40, 85, 1, 90); chain(ROCK_R, 80, 5, 14, 28, 64, 2, 90); for (let i = 1; i < PURPLE.length; i++) for (let k = 0; k < 9; k++) { const t = R(); out.push([lerp(PURPLE[i - 1][0], PURPLE[i][0], t) + (R() - .5) * 46, lerp(PURPLE[i - 1][1], PURPLE[i][1], t) + (R() - .5) * 46, lerp(4, 11, R()), lerp(16, 34, R()), 3]); }
  return out; })();
const BINS = (() => { const B = new Map(); for (const p of PEAKS) for (let i = Math.floor((p[0] - p[3]) / 80); i <= Math.floor((p[0] + p[3]) / 80); i++) for (let j = Math.floor((p[1] - p[3]) / 80); j <= Math.floor((p[1] + p[3]) / 80); j++) { const k = i + ',' + j; (B.get(k) || B.set(k, []).get(k)).push(p); } return B; })();

/** the ground at a place of the chart: height, what it is, and how far into water or canyon */
function ground(u, v) {
  let h = fbm(u * .012, v * .012) * 3 + fbm(u * .05, v * .05) * .7, kind = 0;
  for (const [pu, pv, H, r, k] of BINS.get(Math.floor(u / 80) + ',' + Math.floor(v / 80)) || []) { const d = Math.hypot(u - pu, v - pv) / r; if (d >= 1) continue; const q = H * Math.pow(1 - d, k === 3 ? 1.7 : 1.35) * (.72 + .56 * fbm(u * .07 + pu, v * .07)); if (q + 1 > h) { h = q + 1; kind = k; } }
  const [cd] = along(CANYON, u, v), cw = 30 + 16 * fbm(u * .02, v * .02); let canyon = 0; if (cd < cw * 1.9) { if (cd < cw) { const q = smooth(cw * .28, cw, cd); h = lerp(-9, h + 1.6, Math.floor(q * 5 + fbm(u * .09, v * .09) * .8) / 5); canyon = 1; kind = 4; } else h += 1.6 * (1 - smooth(cw, cw * 1.9, cd)); }
  let wet = 9; for (const L of RIVERS) { const [d, w] = along(L, u, v); wet = Math.min(wet, d / (w || 1)); } for (const [lu, lv, a, b] of LAKES) wet = Math.min(wet, Math.hypot((u - lu) / a, (v - lv) / b) + (fbm(u * .08, v * .08) - .5) * .5);
  if (wet < 1.5 && !canyon) h = lerp(-.9, h, smooth(.7, 1.5, wet));
  const flat = (fu, fv, r, y) => { const d = Math.hypot(u - fu, v - fv); if (d < r) h = lerp(y, h, smooth(r * .6, r, d)); }; flat(672, 600, 70, 1.4); flat(548, 250, 58, 2.0); flat(870, 940, 70, 1.2);
  return { h, kind, wet, canyon };
}
export const heightAt = (x, z) => ground(toU(x), toV(z)).h;
/** the second at which the fire reaches a place */
function arrive(x, z) { let t = 1e3; const n = (noise(x * .11, z * .11) - .5) * 11 + (noise(x * .4, z * .4) - .5) * 4; for (const [u, v, t0, sp] of HITS) { const d = Math.hypot(x - (u - 724) * S, z - (v - 543) * S) + n; t = Math.min(t, t0 + Math.max(0, d) / sp); } return t; }

// ---- paint ----
const C = h => new THREE.Color(h), GRASS = [C('#5e8a2c'), C('#86a834'), C('#4a7428'), C('#a3b23c')], ROCK = [C('#8d7d62'), C('#6e6150'), C('#a8987a')], SNOW = C('#eef3ff'), SNOWS = C('#aebcd8'), VIOLET = [C('#3a2450'), C('#241636'), C('#55306e')], STRATA = [C('#7a5c40'), C('#5c4430'), C('#96764e'), C('#453428')], PATH = C('#c9a86a'), SAND = C('#b7a674'), DARK = C('#2f4a22'), WHEAT = [C('#d8b446'), C('#b89234')];
function paint(u, v, g, out) {
  const n = fbm(u * .03, v * .03), m = noise(u * .2, v * .2);
  out.copy(GRASS[0]).lerp(GRASS[1], smooth(.35, .7, n)).lerp(GRASS[2], smooth(.55, .8, fbm(u * .017 + 9, v * .017))).lerp(GRASS[3], smooth(.62, .82, fbm(u * .045 + 3, v * .045)) * .7);
  if (v < 420 && u > 390 && u < 1040) out.lerp(DARK, smooth(430, 330, v) * smooth(380, 470, u) * smooth(1060, 960, u));
  for (const P of PATHS) if (along(P, u + (noise(u * .06, v * .06) - .5) * 14, v + (noise(v * .06, u * .06) - .5) * 14)[0] < 3.2) out.lerp(PATH, .75);
  if (Math.hypot(u - 870, (v - 942) * 1.5) < 76) out.copy(WHEAT[Math.floor((u + v * .4) / 7) & 1]).lerp(WHEAT[0], m * .4);
  if (g.kind === 1 || g.kind === 2) { const snowy = g.kind === 1 || (u < 250 && v < 330); if (g.h > 2.4) out.lerp(ROCK[0], smooth(2.4, 3.6, g.h)).lerp(ROCK[1], smooth(.45, .7, n)).lerp(ROCK[2], m > .72 ? .6 : 0); if (snowy && g.h > 5.5 + n * 5 - smooth(330, 90, v) * 4) out.copy(SNOWS).lerp(SNOW, smooth(.35, .65, m)); }
  if (g.kind === 3) out.copy(VIOLET[0]).lerp(VIOLET[1], smooth(.4, .7, n)).lerp(VIOLET[2], smooth(5, 10, g.h));
  if (g.kind === 4) { out.copy(STRATA[(Math.floor(g.h * .9 + n * 2) & 3)]).lerp(ROCK[2], m > .8 ? .5 : 0); }
  if (g.wet < 1.35 && !g.canyon) out.lerp(SAND, smooth(1.35, 1.0, g.wet));
  const [pd] = along(PURPLE, u, v); if (pd < 130 && g.kind !== 3) out.lerp(VIOLET[1], smooth(130, 40, pd) * .75);
  return out;
}

// ---- shaders ----
const NOISE = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){return vn(p)*.55+vn(p*2.1)*.3+vn(p*4.3)*.15;}';
const FOG = 'uniform vec3 uFog;uniform float uDark,uT;vec3 haze(vec3 c,vec3 w){float d=length(w-cameraPosition);return mix(c,uFog,clamp((d-90.)/360.,0.,.86));}';
/** land, stone and trees: three flat tones, then what the fire does to them. aBurn: when it arrives */
function landMat(U, { tree = 0 } = {}) {
  return new THREE.ShaderMaterial({ uniforms: U, vertexColors: false, vertexShader: `attribute vec3 aColor;attribute float aBurn;attribute float aGlow;uniform float uT;varying vec3 c,w;varying float age,g;
    void main(){vec3 p=position;age=uT-aBurn;g=aGlow;c=aColor;
      ${tree ? 'float k=clamp((age-.4)/3.5,0.,1.);if(aGlow<.5){p.xz*=1.-.72*k;p.y=mix(p.y,p.y*.72,k);}vec4 q=instanceMatrix*vec4(p,1.);c*=.85+.3*fract(instanceMatrix[3][0]*.71+instanceMatrix[3][2]*.37);g=aGlow>.5?aGlow-1.:0.;' : 'vec4 q=vec4(p,1.);'}
      vec4 m=modelMatrix*q;w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
  fragmentShader: `varying vec3 c,w;varying float age,g;${FOG}${NOISE}
    void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));float l=dot(n,normalize(vec3(-.55,.66,.5)));
      vec3 sun=mix(vec3(1.18,1.05,.84),vec3(1.05,.38,.20),uDark),amb=mix(vec3(.44,.52,.74),vec3(.30,.17,.22),uDark);
      float tone=l>.55?1.:l>.18?.62:.24;vec3 base=c*(amb+sun*tone);base*=.93+.14*vn(w.xz*1.7);
      if(age>-1.6){float warm=clamp((age+1.6)/1.6,0.,1.);base=mix(base,base*vec3(1.5,.95,.6),warm*(1.-step(0.,age)));}
      if(age>0.){float k=clamp(age/2.6,0.,1.);float a=fbm(w.xz*.55);vec3 dead=mix(vec3(.055,.038,.040),vec3(.34,.26,.24),smoothstep(.52,.74,a))*(.45+tone*.95);base=mix(base,dead,k);
        float rim=(1.-smoothstep(0.,1.1,age))*(.55+.6*vn(w.xz*2.+uT*3.));base+=vec3(2.2,.72,.08)*rim;
        float cr=abs(fbm(w.xz*.34+3.1)-.5);base+=vec3(1.5,.26,.03)*smoothstep(.028,.004,cr)*k*(.45+.55*sin(uT*2.+w.x*.6+w.z*.4))*(.4+.6*exp(-max(age-4.,0.)*.04));}
      if(g>0.){float live=1.-clamp(age/1.5,0.,1.);base=c*(.35+1.5*live)*g+base*(1.-g);}
      gl_FragColor=vec4(haze(base,w),1.);}` });
}
function waterMat(U) {
  return new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'attribute float aBurn;uniform float uT;varying vec3 w;varying float age;void main(){vec4 m=modelMatrix*vec4(position,1.);w=m.xyz;age=uT-aBurn;gl_Position=projectionMatrix*viewMatrix*m;}', fragmentShader: `varying vec3 w;varying float age;${FOG}${NOISE}
    void main(){vec2 p=w.xz;float a=fbm(p*.5+vec2(uT*.12,uT*.3)),b=fbm(p*1.4-vec2(uT*.25,0.)+a*2.);vec3 col=mix(vec3(.04,.24,.36),vec3(.10,.50,.58),smoothstep(.4,.65,b));col+=smoothstep(.022,0.,abs(b-.56))*vec3(.6,.9,1.);col*=1.-.55*uDark;
      float k=clamp(age/4.,0.,1.);vec3 bad=mix(vec3(.045,.012,.014),vec3(.22,.03,.02),smoothstep(.45,.7,b));bad+=smoothstep(.02,0.,abs(a-.5))*vec3(1.3,.3,.04)*.8;col=mix(col,bad,k);gl_FragColor=vec4(haze(col,w),1.);}` });
}
/** a point of light or smoke that faces the camera; many of them. kind: 0 flame, 1 smoke */
function puffs(U, list, smoke) {
  const n = list.length, q = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const a = new Float32Array(n * 3), b = new Float32Array(n * 3); list.forEach(([p, s, t, seed], i) => { a.set([p.x, p.y, p.z], i * 3); b.set([s, t, seed], i * 3); }); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 3)); g.setAttribute('b', new THREE.InstancedBufferAttribute(b, 3)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `attribute vec3 a,b;uniform float uT;varying vec2 v;varying vec3 w;varying float age,s,f;
    void main(){v=uv;s=b.z;age=uT-b.y;vec3 c=a;float size=b.x,k=0.;
      ${smoke ? 'float cyc=fract(age*.075+b.z);f=cyc;c.y+=cyc*size*5.;c.x+=cyc*cyc*size*2.6+sin(uT*.5+b.z*30.)*size*.2;c.z-=cyc*cyc*size*.8;k=step(1.2,age)*smoothstep(1.2,5.,age);size*=.55+cyc*1.35;' : 'f=0.;k=smoothstep(0.,.7,age)*(1.-.7*smoothstep(9.,22.,age))*step(0.,age);size*=1.+.18*sin(uT*9.+b.z*50.);'}
      w=c;vec4 p=viewMatrix*vec4(c,1.);p.xy+=vec2(position.x*size*${smoke ? '1.25' : '.8'},(position.y${smoke ? '-.5' : ''})*size*${smoke ? '1.25' : '1.55'})*k;gl_Position=projectionMatrix*p;}`,
  fragmentShader: `varying vec2 v;varying vec3 w;varying float age,s,f;${FOG}${NOISE}
    void main(){vec2 p=vec2((v.x-.5)*2.,v.y);
      ${smoke ? 'vec2 d=vec2(p.x,p.y*2.-1.);float n=fbm(d*2.2+s*40.+uT*.12);float e=length(d)+(n-.5)*.8;if(e>.95)discard;vec3 col=mix(vec3(.17,.12,.13),vec3(.40,.31,.29),step(.55,n));col+=vec3(.75,.22,.03)*(1.-smoothstep(0.,.45,f))*(1.-v.y);float al=.62*(1.-smoothstep(.62,.95,e))*(1.-smoothstep(.55,1.,f))*smoothstep(0.,.08,f);gl_FragColor=vec4(haze(col,w),al);'
    : 'float n=fbm(vec2(p.x*2.2+s*20.,p.y*2.4-uT*2.6));float e=(1.-p.y)*.95+(n-.5)*.95-abs(p.x+(n-.5)*.5*p.y);if(e<.06||v.y>.97)discard;vec3 col=e>.42?vec3(1.5,1.15,.38):e>.2?vec3(1.35,.46,.03):vec3(.62,.07,.02);gl_FragColor=vec4(haze(col,w),1.);'}}` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = smoke ? 4 : 3; return mesh;
}
function sky(U) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}', fragmentShader: `varying vec3 d;uniform float uCrack;${FOG}${NOISE}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec2 q=n.xz/(y+.22);float c=fbm(q*1.5+vec2(uT*.012,uT*.006)),c2=fbm(q*3.6-vec2(uT*.02,0.)+c*2.);float cl=smoothstep(.50,.53,c*.6+c2*.4);
      vec3 day=mix(vec3(.93,.72,.55),vec3(.22,.42,.82),smoothstep(0.,.5,y));day=mix(day,vec3(1.,.93,.86),cl*smoothstep(.02,.2,y)*.85);
      vec3 doom=mix(vec3(1.15,.30,.07),vec3(.07,.018,.050),pow(smoothstep(0.,.5,y),.6));doom=mix(doom,doom*.35,smoothstep(.46,.50,fbm(q*2.+uT*.05+c)));
      vec3 col=mix(day,doom,uDark);float r=abs(fbm(q*2.3+vec2(4.2,1.7))-.5);float tear=smoothstep(.030*uCrack,.002,r)*uCrack*smoothstep(.04,.3,y)*smoothstep(.35,.65,fbm(q*.8+7.));col+=tear*vec3(2.4,.55,.10)*(.7+.3*sin(uT*7.+q.x*3.));
      col=mix(col,uFog,exp(-y*14.));gl_FragColor=vec4(col,1.);}` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 24), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}

// ---- building pieces ----
const paintGeo = (g, color, burn, glow = 0) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, c = C(color), a = new Float32Array(n * 3), b = new Float32Array(n), e = new Float32Array(n).fill(glow), P = g.attributes.position; for (let i = 0; i < n; i++) { a.set([c.r, c.g, c.b], i * 3); b[i] = burn ?? arrive(P.getX(i), P.getZ(i)); } for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); g.setAttribute('aColor', new THREE.BufferAttribute(a, 3)); g.setAttribute('aBurn', new THREE.BufferAttribute(b, 1)); g.setAttribute('aGlow', new THREE.BufferAttribute(e, 1)); return g; };
const box = (w, h, d, x, y, z, col, ry = 0, glow = 0) => paintGeo(new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y + h / 2, z), col, undefined, glow);
const cyl = (r0, r1, h, x, y, z, col, n = 8, glow = 0) => paintGeo(new THREE.CylinderGeometry(r1, r0, h, n).translate(x, y + h / 2, z), col, undefined, glow);
const cone = (r, h, x, y, z, col, n = 6, glow = 0) => paintGeo(new THREE.ConeGeometry(r, h, n).translate(x, y + h / 2, z), col, undefined, glow);
const gem = (r, x, y, z, col, sy = 2) => paintGeo(new THREE.OctahedronGeometry(r).scale(1, sy, 1).translate(x, y, z), col, undefined, 1);
const at = (u, v) => { const p = px(u, v); p.y = heightAt(p.x, p.z); return p; };
/** ruins: broken towers, walls and a hall in a ring */
function ruin(out, R, u, v, k = 1) { const p = at(u, v), stone = ['#8c8270', '#a39a84', '#706757'];
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R(), r = (1.6 + R() * 1.6) * k, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, h = (.7 + R() * 1.6) * k; if (i % 2) out.push(cyl(.34 * k, .28 * k, h, x, p.y - .2, z, stone[i % 3]), cone(.42 * k, .8 * k, x, p.y - .2 + h, z, '#5a4030')); else out.push(box(1.1 * k, h * .6, .28 * k, x, p.y - .2, z, stone[i % 3], a)); }
  out.push(box(1.5 * k, 1.0 * k, 1.1 * k, p.x, p.y - .2, p.z, stone[0]), cone(1.15 * k, .9 * k, p.x, p.y + .8 * k, p.z, '#6a4634', 4)); }
function standing(out, R, u, v, r, n, h) { for (let i = 0; i < n; i++) { const a = i / n * TAU, x = (u - 724) * S + Math.cos(a) * r, z = (v - 543) * S + Math.sin(a) * r * .7, y = heightAt(x, z); out.push(box(.55, h * (.6 + R() * .8), .4, x, y - .3, z, i % 3 ? '#57606a' : '#3f4650', -a)); } }

export function buildWorld({ lite = false } = {}) {
  const R = rng(1448), U = { uT: { value: 0 }, uDark: { value: 0 }, uFog: { value: new THREE.Color('#d9c2a0') }, uCrack: { value: 0 } }, scene = new THREE.Scene(), mat = landMat(U), add = m => { m.frustumCulled = false; scene.add(m); return m; };
  scene.add(sky(U));
  queueMicrotask(() => enrich(scene)); // the photographs on the sky, the sea and the land, once all of it is there
  // ---- the land ----
  { const nu = lite ? 300 : 430, nv = lite ? 226 : 322, P = new Float32Array((nu + 1) * (nv + 1) * 3), Cc = new Float32Array(P.length), B = new Float32Array(P.length / 3), I = [], c = new THREE.Color();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i, u = i / nu * 1448, v = j / nv * 1086, g = ground(u, v), x = (u - 724) * S, z = (v - 543) * S, rim = Math.min(u, 1448 - u, v, 1086 - v); P.set([x, rim < 6 ? -14 : g.h, z], k * 3); paint(u, v, g, c); Cc.set([c.r, c.g, c.b], k * 3); B[k] = arrive(x, z); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aColor', new THREE.BufferAttribute(Cc, 3)); g.setAttribute('aBurn', new THREE.BufferAttribute(B, 1)); g.setAttribute('aGlow', new THREE.BufferAttribute(new Float32Array(B.length), 1)); g.setIndex(I); add(new THREE.Mesh(g, mat)); }
  // ---- water ----
  { const wm = waterMat(U), parts = []; const tag = g => { g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position, b = new Float32Array(P.count); for (let i = 0; i < P.count; i++) b[i] = arrive(P.getX(i), P.getZ(i)); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); g.setAttribute('aBurn', new THREE.BufferAttribute(b, 1)); return g; };
    const ribbon = (L, ys, wk) => { const P = []; for (let i = 1; i < L.length; i++) { const [ax, ay, aw] = L[i - 1], [bx, by, bw] = L[i], d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / d, ny = (bx - ax) / d, q = (u, v, w, s) => [(u + nx * w * s - 724) * S, typeof ys === 'number' ? ys : ys(u, v), (v + ny * w * s - 543) * S]; const n = Math.ceil(d / 8); for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1.15) / n, u0 = lerp(ax, bx, t0), v0 = lerp(ay, by, t0), u1 = lerp(ax, bx, t1), v1 = lerp(ay, by, t1), w0 = lerp(aw, bw, t0) * wk, w1 = lerp(aw, bw, t1) * wk; P.push(...q(u0, v0, w0, 1), ...q(u0, v0, w0, -1), ...q(u1, v1, w1, 1), ...q(u0, v0, w0, -1), ...q(u1, v1, w1, -1), ...q(u1, v1, w1, 1)); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return g; };
    for (const L of RIVERS) parts.push(tag(ribbon(L, -.22, .95))); for (const [u, v, a, b] of LAKES) parts.push(tag(new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2).scale(a * S * 1.02, 1, b * S * 1.02).translate((u - 724) * S, -.2, (v - 543) * S))); parts.push(tag(ribbon(CANYON.map(([u, v]) => [u, v, 9]), -8.2, 1.2)));
    const m = new THREE.Mesh(mergeGeometries(parts), wm); m.material.side = THREE.DoubleSide; add(m);
    // falls down the canyon walls, and the old bridge across it
    const g = []; for (const [u, v, s] of [[1100, 120, -1], [1085, 240, 1], [1012, 372, -1]]) { const p = px(u + s * 17, v); g.push(tag(new THREE.PlaneGeometry(1.2, 9).rotateY(Math.PI / 2.6).translate(p.x, -3.8, p.z))); } const falls = new THREE.Mesh(mergeGeometries(g), wm); add(falls); }
  const solid = [];
  solid.push(box(13, .5, 1.6, px(1022, 385).x, 1.4, px(1022, 385).z, '#8c7a58', -.35), ...[-3, 0, 3].map(k => box(.6, 9, .9, px(1022, 385).x + k, -8, px(1022, 385).z + k * .36, '#6a5a44', -.35)));
  // ---- the tower of the wood ----
  const T = at(548, 248), tower = new THREE.Group(), topG = new THREE.Group();
  { const low = [cyl(3.4, 3.0, 1.0, T.x, T.y - .4, T.z, '#7d7461', 10), cyl(1.9, 1.5, 7.5, T.x, T.y + .6, T.z, '#a89c80', 8), cyl(2.0, 2.0, .5, T.x, T.y + 3.6, T.z, '#6f6754', 8), cyl(1.8, 1.8, .5, T.x, T.y + 8.1, T.z, '#6f6754', 8)];
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; low.push(box(.5, 2.4, .7, T.x + Math.cos(a) * 2.3, T.y + .4, T.z + Math.sin(a) * 2.3, '#8e846c', -a), box(.3, .9, .14, T.x + Math.cos(a) * 1.72, T.y + 4.8, T.z + Math.sin(a) * 1.72, '#b88cff', -a + Math.PI / 2, 1)); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; low.push(gem(.22, T.x + Math.cos(a) * 6.2, T.y + .7, T.z + Math.sin(a) * 4.6, '#6ee8d0', 1.6)); }
    tower.add(new THREE.Mesh(mergeGeometries(low), mat));
    const y = T.y + 8.6, top = [cyl(1.35, 1.2, 4.2, T.x, y, T.z, '#b2a688', 8), cyl(1.9, 1.9, .5, T.x, y + 4.2, T.z, '#6f6754', 8), cone(1.3, 3.2, T.x, y + 4.7, T.z, '#4a3a5c', 8), gem(.75, T.x, y + 9.4, T.z, '#c89cff', 1.8)];
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .8; top.push(cone(.28, 2.0, T.x + Math.cos(a) * 1.7, y + 4.5, T.z + Math.sin(a) * 1.7, '#8a7f9a', 4)); } const tm = new THREE.Mesh(mergeGeometries(top), mat); tm.position.set(-T.x, -y, -T.z); topG.position.set(T.x, y, T.z); topG.add(tm); tower.add(topG); tower.traverse(o => { o.frustumCulled = false; }); scene.add(tower); }
  // ---- the monument, the ruins, the stones, the mill ----
  { const m = at(672, 600); solid.push(cyl(8.6, 8.2, .5, m.x, m.y - .1, m.z, '#8d8676', 20), cyl(6.0, 5.8, .5, m.x, m.y + .4, m.z, '#a59d8a', 20), cyl(3.4, 3.2, .5, m.x, m.y + .9, m.z, '#7d7668', 16), cyl(.8, .25, 5.6, m.x, m.y + 1.4, m.z, '#9a93a8', 6), gem(.7, m.x, m.y + 4.2, m.z + .9, '#7fd8ff', 1.7)); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; solid.push(box(1.0, 1.2 + R() * 2.6, .9, m.x + Math.cos(a) * 7.4, m.y, m.z + Math.sin(a) * 7.4, i % 2 ? '#6c665a' : '#857e70', -a)); } }
  for (const [u, v, k] of [[630, 765, 1.3], [380, 800, .9], [470, 725, .7], [1000, 622, .9], [1035, 698, .6], [1165, 665, .7], [750, 515, .8], [520, 590, .6], [400, 700, .9], [1270, 495, .7], [850, 535, .5], [760, 905, .5], [1330, 830, .6], [1000, 845, .9]]) ruin(solid, R, u, v, k);
  standing(solid, R, 1108, 790, 4.6, 14, 1.3); standing(solid, R, 1150, 995, 9.4, 16, 3.2); standing(solid, R, 1032, 713, 5.6, 9, .9); standing(solid, R, 1288, 930, 4.2, 18, 3.6);
  { const m = at(872, 935); solid.push(cyl(1.0, .62, 3.6, m.x, m.y - .1, m.z, '#b09a70', 8), cone(1.0, 1.3, m.x, m.y + 3.5, m.z, '#8a4a2c', 8)); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .5; solid.push(paintGeo(new THREE.BoxGeometry(.34, 3.0, .08).translate(0, 1.6, 0).rotateZ(a).translate(m.x, m.y + 3.2, m.z + .85), '#e0d2a8')); } }
  add(new THREE.Mesh(mergeGeometries(solid), mat));
  // ---- trees ----
  { const stem = (g, col, glow) => paintGeo(g, col, 0, glow);
    const kinds = [mergeGeometries([stem(new THREE.CylinderGeometry(.09, .14, .7, 5).translate(0, .35, 0), '#4a3624', 1), stem(new THREE.ConeGeometry(.62, 1.5, 6).translate(0, 1.25, 0), '#2e5a24', 0), stem(new THREE.ConeGeometry(.45, 1.1, 6).translate(0, 1.95, 0), '#3b6a2a', 0)]),
      mergeGeometries([stem(new THREE.CylinderGeometry(.10, .15, .8, 5).translate(0, .4, 0), '#54402c', 1), stem(new THREE.IcosahedronGeometry(.68, 0).translate(0, 1.25, 0), '#417a2a', 0), stem(new THREE.IcosahedronGeometry(.45, 0).translate(.28, 1.75, .1), '#55882e', 0)])];
    const spots = [[], []], keep = (u, v) => { const g = ground(u, v); if (g.wet < 1.25 || g.canyon || g.kind === 3 || g.h > 5.5 || Math.hypot(u - 548, v - 250) < 44 || Math.hypot(u - 672, v - 600) < 62 || Math.hypot(u - 870, (v - 942) * 1.4) < 84) return 0; return g; };
    const plant = (u, v, s) => { const g = keep(u, v); if (g) spots[fbm(u * .03, v * .03) > .5 ? 1 : 0].push([(u - 724) * S, g.h - .12, (v - 543) * S, s]); };
    for (let i = 0; i < (lite ? 4200 : 8200); i++) { const u = 380 + R() * 680, v = R() * 440, e = Math.hypot((u - 700) / 330, (v - 130) / 290) + (fbm(u * .02, v * .02) - .5) * .7; if (e < 1) plant(u, v, .8 + R() * .9); }
    for (let i = 0; i < (lite ? 260 : 520); i++) { const u = 20 + R() * 1400, v = 280 + R() * 790, n = 1 + Math.floor(R() * R() * 9); for (let k = 0; k < n; k++) plant(u + (R() - .5) * 40, v + (R() - .5) * 30, .55 + R() * .6); }
    const dummy = new THREE.Object3D(), tm = landMat(U, { tree: 1 });
    kinds.forEach((geo, k) => { const list = spots[k], P = geo.attributes.position, gl = geo.attributes.aGlow; for (let i = 0; i < P.count; i++) gl.setX(i, gl.getX(i) > .5 ? 1 : 0); const im = new THREE.InstancedMesh(geo, tm, list.length), burn = new Float32Array(list.length); list.forEach(([x, y, z, s], i) => { dummy.position.set(x, y, z); dummy.rotation.set(0, R() * TAU, (R() - .5) * .12); dummy.scale.set(s, s * (.85 + R() * .4), s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); burn[i] = arrive(x, z); }); geo.setAttribute('aBurn', new THREE.InstancedBufferAttribute(burn, 1)); add(im); });
    // fire and smoke, more of both where there is wood
    const fire = [], smoke = []; for (const list of spots) for (const [x, y, z, s] of list) { if (R() < (lite ? .10 : .17)) fire.push([V(x, y + .5, z), s * (1.3 + R() * 1.6), arrive(x, z) + R() * .8, R()]); if (R() < .034) smoke.push([V(x, y + 1.5, z), 1.8 + R() * 2.2, arrive(x, z) + R() * 2, R()]); }
    for (let i = 0; i < (lite ? 500 : 1100); i++) { const x = (R() - .5) * 284, z = (R() - .5) * 212, g = ground(toU(x), toV(z)); if (g.wet < 1.2 || g.canyon) continue; fire.push([V(x, g.h - .1, z), .5 + R() * R() * 2.4, arrive(x, z) + R(), R()]); if (i % 7 === 0) smoke.push([V(x, g.h + .5, z), 2.0 + R() * 3, arrive(x, z) + 1 + R() * 3, R()]); }
    scene.add(puffs(U, fire, 0), puffs(U, smoke, 1)); }
  // ---- the violet lightning along the western edge ----
  const bolts = [];
  { const bm = new THREE.MeshBasicMaterial({ color: '#d9a8ff', transparent: true, ...LIT_ADD, depthWrite: false });
    for (let i = 0; i < 14; i++) { const k = i % (PURPLE.length - 1), [ax, ay] = PURPLE[k], [bx, by] = PURPLE[k + 1], pts = []; for (let j = 0; j <= 9; j++) { const u = lerp(ax, bx, j / 9) + (R() - .5) * 34 + 14, v = lerp(ay, by, j / 9) + (R() - .5) * 34, p = px(u, v); p.y = heightAt(p.x, p.z) + .5 + R() * 1.6; pts.push(p); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .05), 40, i % 3 ? .12 : .26, 4), bm.clone()); m.frustumCulled = false; scene.add(m); bolts.push(m); } }
  // ---- clouds round the rim of the chart ----
  { const cm = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec3 w,n;void main(){vec4 m=modelMatrix*instanceMatrix*vec4(position,1.);w=m.xyz;n=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*m;}', fragmentShader: `varying vec3 w,n;${FOG}void main(){vec3 col=mix(n.y>.25?vec3(.95,.90,.82):vec3(.72,.66,.66),n.y>.25?vec3(.22,.09,.08):vec3(.07,.03,.04),uDark);gl_FragColor=vec4(haze(col,w),.9);}` });
    const n = 300, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), cm, n), d = new THREE.Object3D(); for (let i = 0; i < n; i++) { const side = i % 4, t = R(), x = side < 2 ? (t - .5) * 310 : (side === 2 ? -152 : 152) + (R() - .5) * 12, z = side < 2 ? (side ? 113 : -113) + (R() - .5) * 12 : (t - .5) * 228; d.position.set(x, -5 + R() * 2, z); d.scale.set(5 + R() * 11, 2 + R() * 3.5, 4 + R() * 8); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } add(im);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2).translate(0, -13, 0), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w;void main(){vec4 m=modelMatrix*vec4(position,1.);w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}', fragmentShader: `varying vec3 w;${FOG}${NOISE}void main(){float a=fbm(w.xz*.02+uT*.01);vec3 col=mix(mix(vec3(.55,.50,.52),vec3(.86,.78,.68),step(.52,a)),mix(vec3(.10,.025,.03),vec3(.55,.13,.05),step(.55,a)),uDark);gl_FragColor=vec4(haze(col,w),1.);}` })); add(sea); }
  // ---- what comes down ----
  const falls = [];
  { const head = new THREE.MeshBasicMaterial({ color: '#fff0c0' }), tail = () => new THREE.MeshBasicMaterial({ color: '#ff6a1a', transparent: true, ...LIT_ADD, depthWrite: false, opacity: .9 });
    const rock = (x, z, t0, k, fall) => { const g = new THREE.Group(), from = V(x - 34 - R() * 26, 110 + R() * 40, z - 60 - R() * 30), to = V(x, heightAt(x, z), z), d = from.clone().sub(to).normalize(), a = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 * k, 1), head), b = new THREE.Mesh(new THREE.ConeGeometry(1.5 * k, 22 * k, 7, 1, true).translate(0, 11 * k, 0), tail()), c = new THREE.Mesh(new THREE.ConeGeometry(.7 * k, 34 * k, 6, 1, true).translate(0, 17 * k, 0), tail()); b.quaternion.setFromUnitVectors(V(0, 1, 0), d); c.quaternion.copy(b.quaternion); g.add(a, b, c); g.visible = false; g.traverse(o => { o.frustumCulled = false; }); scene.add(g);
      const flash = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), tail()); flash.position.copy(to); flash.visible = false; flash.frustumCulled = false; scene.add(flash); const ring = new THREE.Mesh(new THREE.RingGeometry(.955, 1, 72).rotateX(-Math.PI / 2), tail()); ring.position.copy(to).y += .8; ring.visible = false; ring.frustumCulled = false; ring.material.side = THREE.DoubleSide; scene.add(ring); falls.push({ g, flash, ring, from, to, t0, k, fall }); };
    for (const [u, v, t0] of HITS) rock((u - 724) * S, (v - 543) * S, t0, 1.6, 2.6);
    for (let i = 0; i < 90; i++) { const t0 = 15 + R() * 46, x = (R() - .5) * 270, z = (R() - .5) * 200; rock(x, z, Math.max(t0, arrive(x, z) - 3), .35 + R() * .4, 1.6); } }
  // ---- and what comes after: the shapes on the horizon ----
  const giants = [];
  { const skin = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w,n;void main(){vec4 m=modelMatrix*vec4(position,1.);w=m.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*m;}', fragmentShader: `varying vec3 w,n;${FOG}void main(){float rim=pow(1.-abs(dot(normalize(cameraPosition-w),n)),5.);vec3 col=vec3(.010,.003,.013)+vec3(.95,.13,.30)*rim;col=mix(col,uFog,clamp(.40-w.y*.012,.0,.55));gl_FragColor=vec4(col,1.);}` }), eye = new THREE.MeshBasicMaterial({ color: '#ff2a55' });
    const limb = (g, a, b, r0, r1) => { const d = b.clone().sub(a), l = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, l, 7), skin); m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); };
    const lathe = (g, pts, seg, rag, r) => { const m = new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), P = m.attributes.position, seen = {}; for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(1) + P.getY(i).toFixed(1) + P.getZ(i).toFixed(1), q = seen[k] ||= [1 + (r() - .5) * rag, (r() - .5) * rag * 9]; P.setXYZ(i, P.getX(i) * q[0], P.getY(i) + q[1], P.getZ(i) * q[0]); } m.computeVertexNormals(); const o = new THREE.Mesh(m, skin); o.scale.z = .55; g.add(o); };
    for (const [x, z, s, seed] of [[-178, -20, 1.4, 1], [-168, 68, 1.0, 2], [-112, -136, 1.2, 3], [-14, -150, 1.8, 4], [92, -140, 1.1, 5]]) { const g = new THREE.Group(), r = rng(seed * 77), tall = 1 + (r() - .5) * .18;
      // a cloak that widens into nothing, a humped back and a hood sunk between the shoulders
      lathe(g, [[19, -24], [14, -6], [8.5, 10], [7.5, 18], [11, 28], [15, 35], [12, 41], [6, 45], [0, 46]], 18, .26, r);
      lathe(g, [[0, 40], [6.5, 42], [7.4, 48], [6, 54], [3, 58], [0, 61]], 12, .14, r);
      for (const side of [-1, 1]) { const sh = V(side * 14, 36, 0), el = V(side * (24 + r() * 7), 15 + r() * 6, 4), ha = V(side * (20 + r() * 9), -6 + r() * 8, 15);
        limb(g, sh, el, 4.6, 2.4); limb(g, el, ha, 2.6, 1.2); for (let k = 0; k < 4; k++) { const tip = ha.clone().add(V(side * (k - 1.5) * 2.2, -6 - r() * 4 + Math.abs(k - 1.5), 2 + r() * 3)); limb(g, ha, ha.clone().lerp(tip, .55).add(V(0, 1.4, 1.4)), .9, .55); limb(g, ha.clone().lerp(tip, .55).add(V(0, 1.4, 1.4)), tip, .55, .03); }
        for (let k = 0; k < 4; k++) limb(g, V(side * (7 + k * 3), 39 - k * .8, -1), V(side * (10 + k * 4.6 + r() * 3), (50 - k * 2.4 + r() * 7) * tall, -3 - r() * 3), 1.5 - k * .18, .03);
        limb(g, V(side * 4, 56, 1), V(side * (10 + r() * 4), 63 + r() * 5, -2), 1.8, .9); limb(g, V(side * (10 + r() * 3), 63 + r() * 4, -2), V(side * (8 + r() * 6), 74 + r() * 8, 2), .9, .03);
        const e = new THREE.Mesh(new THREE.SphereGeometry(.85, 8, 6), eye); e.position.set(side * 2.3, 49.5, 4.6); e.scale.set(1.5, .42, .6); e.rotation.z = side * .32; g.add(e); }
      g.position.set(x, -90, z); g.scale.set(s, s * tall, s); g.lookAt(0, -90, 20); g.traverse(o => { o.frustumCulled = false; }); g.visible = false; scene.add(g); giants.push({ g, s, at: 43 + seed * 1.1, y: -2 }); } }
  // ---- ash and embers round the lens ----
  const ash = (() => { const n = lite ? 500 : 1100, p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([R(), R(), R()], i * 3); s[i] = R(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'attribute float s;uniform float uT,uDark;varying float k,a;void main(){vec3 p=fract(position+vec3(uT*.02,uT*(s>.6?.06:-.02),uT*.008));vec3 w=cameraPosition+(p-.5)*vec3(60.,40.,60.);vec4 q=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp((30.+40.*s)/-q.z,1.,6.);k=step(.6,s);a=smoothstep(.15,.6,uDark);}', fragmentShader: 'varying float k,a;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(mix(vec3(.35,.30,.30),vec3(1.4,.55,.08),k),a*.9);}' })); m.frustumCulled = false; m.renderOrder = 6; scene.add(m); return m; })();

  /** where the lens is at each second: [second, u, v, height, look u, look v, look height] */
  const FLIGHT = [[0, 1215, 1085, 13, 1110, 960, 1], [6, 1085, 920, 9.5, 990, 760, 1], [13, 965, 735, 12, 870, 585, 0], [20, 790, 715, 17, 672, 600, 4], [27, 575, 650, 19, 670, 470, 3], [33, 640, 455, 21, 565, 260, 8], [40, 665, 330, 19, 548, 236, 13], [47, 800, 640, 58, 500, 300, 4], [55, 800, 1150, 76, 560, 360, 12], [LENGTH, 775, 1225, 86, 545, 260, 20]].map(([t, u, v, y, a, b, c]) => ({ t, p: px(u, v, y), l: px(a, b, c) }));
  const spline = (key, t) => { let i = 0; while (i < FLIGHT.length - 2 && t > FLIGHT[i + 1].t) i++; const k0 = FLIGHT[Math.max(0, i - 1)], k1 = FLIGHT[i], k2 = FLIGHT[i + 1], k3 = FLIGHT[Math.min(FLIGHT.length - 1, i + 2)], h = k2.t - k1.t, u = clamp((t - k1.t) / h), u2 = u * u, u3 = u2 * u, out = V(); for (const a of ['x', 'y', 'z']) { const m1 = (k2[key][a] - k0[key][a]) / (k2.t - k0.t) * h, m2 = (k3[key][a] - k1[key][a]) / (k3.t - k1.t) * h; out[a] = (2 * u3 - 3 * u2 + 1) * k1[key][a] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * k2[key][a] + (u3 - u2) * m2; } return out; };
  const look = V(), fogDay = C('#d9c2a0'), fogEnd = C('#8a2a18');

  return {
    scene,
    /** everything as it stands at second t, and the lens with it */
    update(t, cam) {
      U.uT.value = t; const dark = smooth(6, 40, t); U.uDark.value = dark; U.uCrack.value = smooth(3, 10, t); U.uFog.value.copy(fogDay).lerp(fogEnd, dark);
      for (const [i, m] of bolts.entries()) { const k = Math.sin(t * (7 + i % 5) + i * 3); m.material.opacity = (k > .2 ? .95 : .25) * (1 - .4 * smooth(40, 55, t)); }
      for (const F of falls) { const u = (t - (F.t0 - F.fall)) / F.fall, on = u > 0 && u < 1; F.g.visible = on; if (on) F.g.position.lerpVectors(F.from, F.to, u * u * .35 + u * .65); const a = t - F.t0, hit = a >= 0 && a < 1.6; F.flash.visible = hit; F.ring.visible = hit; if (hit) { const q = 1 - a / 1.6; F.flash.scale.set(F.k * (1.2 + a * 2.4), F.k * (2.5 + a * 6) * q, F.k * (1.2 + a * 2.4)); F.flash.material.opacity = .8 * q * q; F.ring.scale.setScalar(F.k * (2 + a * 20)); F.ring.material.opacity = .7 * q; } }
      // the tower is struck at the fortieth second, and its head goes over
      const fall = clamp((t - 40.1) / 3.2); topG.rotation.set(fall * fall * .6, 0, -fall * fall * 2.1); topG.position.set(T.x + fall * fall * 6, T.y + 8.6 - fall * fall * fall * 9, T.z + fall * fall * 2);
      for (const G of giants) { const u = smooth(G.at, G.at + 9, t); G.g.visible = u > 0; G.g.position.y = lerp(-110, G.y, u) + Math.sin(t * .6 + G.at) * .8; }
      cam.position.copy(spline('p', t)); look.copy(spline('l', t)); const floor = heightAt(cam.position.x, cam.position.z) + 4.5; if (cam.position.y < floor) cam.position.y = floor;
      // a bird banks into its turns, and the ground strikes make it shudder
      let shake = 0; for (const [u, v, t0] of HITS) if (t > t0 && t < t0 + 1.2) shake = Math.max(shake, (1 - (t - t0) / 1.2) * clamp(1 - cam.position.distanceTo(px(u, v)) / 160));
      cam.position.x += Math.sin(t * 61) * shake * .7; cam.position.y += Math.cos(t * 47) * shake * .5 + Math.sin(t * 1.7) * .18; cam.lookAt(look);
      const a = spline('l', t + .8).sub(spline('p', t + .8)), b = spline('l', t).sub(spline('p', t)), turn = Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z); cam.rotateZ(clamp(turn * 1.6, -.22, .22) * (1 - smooth(46, 52, t)));
    },
    dispose() { scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); },
  };
}
