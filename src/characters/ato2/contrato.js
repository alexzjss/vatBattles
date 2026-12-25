// I05, the contract of San Venganza: six million souls. Rolled and darkened, a black ribbon, a seal of red wax with the pentagram, a list of names that moves,
// and the pen that shows up in the hand to sign it. Signed, it closes by itself. Origin at its middle, the sheet faces +z, rolls along x.
import * as THREE from 'three'; import { build, Peca, T, cyl, box, ball, torus, bar } from './kit.js'; import { G } from '../../render/cel.js'; import { V, clamp, damp } from '../../core/math.js';

const P = '#8d7650', P2 = '#5d4a30', K = '#17141a', R = '#8e1620', R2 = '#5c0d14', W = .220, H = .320;
const SHEET = new THREE.PlaneGeometry(W, 1, 1, 24);
const sheetMat = () => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: G.uTime, uKey: G.uKey, len: { value: H }, sign: { value: 0 } }, vertexShader: `varying vec2 v;varying vec3 n;uniform float len;void main(){v=vec2(uv.x,uv.y*len);vec3 p=position;p.y*=len;p.z+=sin(uv.x*3.14159)*.006+sin(uv.y*9.)*.002;n=normalize(mat3(modelMatrix)*vec3(-cos(uv.x*3.14159)*.09,-cos(uv.y*9.)*.05,1.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader: `varying vec2 v;varying vec3 n;uniform vec3 uKey;uniform float uTime,len,sign;
float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 m=vec2(v.x,v.y/.320);float grain=vn(v*260.)*.5+vn(v*60.)*.5,stain=smoothstep(.45,.8,vn(v*22.+3.));
vec3 c=mix(vec3(.34,.25,.13),vec3(.19,.12,.06),stain*.7)*(.85+grain*.3);float edge=min(min(v.x,1.-v.x)*.22,min(v.y,len-v.y));c*=mix(.28,1.,smoothstep(0.,.030,edge+(vn(v*90.)-.5)*.012));
// the names: rows of a hurried hand, running slowly upward
float y=v.y-uTime*.012,row=floor(y/.0135),fy=fract(y/.0135),x=(v.x-.10)/.80;
float word=step(.22,vn(vec2(v.x*42.+h(vec2(row,3.))*40.,row*7.)))*step(0.,x)*step(x,.45+.55*h(vec2(row,9.)));
float stroke=smoothstep(.20,.05,abs(fy-.5-.22*(vn(vec2(v.x*520.,row*3.))-.5)-.10*sin(v.x*900.+row)))*word;
float room=step(.070,v.y)*step(v.y,len-.040);c=mix(c,vec3(.035,.015,.012),stroke*room*.92);
// the line to sign on, and the signature that writes itself
float ln=step(abs(v.y-.034),.0008)*step(.3,v.x)*step(v.x,.9);c=mix(c,vec3(.05,.02,.02),ln);
float s=(v.x-.36)/.48,sy=.046+.009*sin(s*23.)*(1.-s*.5)+.006*sin(s*51.+1.);float ink=smoothstep(.0026,.0011,abs(v.y-sy))*step(0.,s)*step(s,min(1.,sign));c=mix(c,vec3(.30,.006,.012),ink);
float d=.55+.45*max(0.,dot(normalize(gl_FrontFacing?n:-n),uKey));gl_FragColor=vec4(c*d*1.35,1.);}` });

/** wax seal: a blot with a ring and the five-pointed star cut in it */
const seal = z => { const star = Array.from({ length: 5 }, (_, i) => { const a = i * 4 * Math.PI / 5; return [Math.sin(a) * .0185, Math.cos(a) * .0185]; }); return [
  [cyl(.026, .028, .008, 11), R, 5, T(0, 0, z, Math.PI / 2)], ...Array.from({ length: 7 }, (_, i) => [ball(.006 + (i % 3) * .0015, 8, 6), R, 5, T(Math.sin(i * .9) * .024, Math.cos(i * .9) * .024, z - .001, 0, 0, 0, [1, 1, .5])]),
  [torus(.0215, .0016, 5, 24), R2, 5, T(0, 0, z + .0045)], ...star.map(([x, y], i) => { const [X, Y] = star[(i + 1) % 5]; return [box(Math.hypot(X - x, Y - y), .0022, .002), '#d96a52', 5, T((x + X) / 2, (y + Y) / 2, z + .0048, 0, 0, Math.atan2(Y - y, X - x))]; }),
]; };
const rod = () => build([[cyl(.017, .017, W + .006, 12), P, 0, T(0, 0, 0, 0, 0, Math.PI / 2)], ...[-1, 1].flatMap(s => [[cyl(.0085, .0085, .016, 10), K, 4, T(s * (W / 2 + .010), 0, 0, 0, 0, Math.PI / 2)], [ball(.0085), K, 4, T(s * (W / 2 + .022), 0, 0)], [torus(.0125, .0022, 5, 14), P2, 0, T(s * (W / 2 + .0035), 0, 0, 0, Math.PI / 2)], [torus(.0062, .0016, 4, 12), P2, 0, T(s * (W / 2 + .0036), 0, 0, 0, Math.PI / 2)]])]);

export function contrato() {
  const p = new Peca(null, { w: { y0: -H / 2, y1: H / 2 }, k: 0, want: 0, signing: 0 });
  const top = p.add(rod()), bot = p.add(rod()), mat = sheetMat(), sheet = new THREE.Mesh(SHEET, mat); sheet.frustumCulled = false; p.body.add(sheet);
  // ribbon and seal, only while rolled
  const tie = p.add(build([[torus(.026, .0055, 5, 20), K, 0, T(0, 0, 0, 0, Math.PI / 2)], [box(.012, .060, .0022), K, 0, T(-.014, -.046, .024, 0, 0, -.28)], [box(.012, .048, .0022), K, 0, T(.013, -.042, .025, 0, 0, .32)], ...seal(.029)]));
  p.abrir = (k = 1) => { p.want = clamp(k); return p; };
  /** the line writes itself (1.4 s), a beat, and it rolls shut. done() when closed */
  p.assinar = done => { p.abrir(1); p.signing = .0001; p.done = done; return p; };
  p.tick = dt => {
    if (p.signing) { if (p.k > .93) p.signing += dt; mat.uniforms.sign.value = clamp(p.signing / 1.4); if (p.signing > 2) { p.want = 0; if (p.k < .03) { p.signing = 0; mat.uniforms.sign.value = 0; p.done?.(); p.done = null; } } }
    p.k = damp(p.k, p.want, 5, dt); const k = p.k, len = Math.max(.001, H * k); mat.uniforms.len.value = len; sheet.visible = k > .02;
    top.position.y = len / 2; bot.position.y = -len / 2; top.position.z = bot.position.z = -.006 * clamp(k * 4); tie.visible = k < .03;
  };
  p.tick(0); return p;
}

/** the pen that appears in the hand: black holder, silver collar, a nib wet with red. Weapon space: it leaves the fist along +y */
export function caneta() {
  return new Peca(build([
    [cyl(.0062, .0042, .120, 8), K, 4, T(0, .010, 0)], [ball(.0062, 8, 6), K, 4, T(0, -.050, 0)], [cyl(.0070, .0070, .016, 10), '#b7bdc8', 4, T(0, .072, 0)], [torus(.0066, .0014, 5, 12), '#b7bdc8', 4, T(0, -.030, 0, Math.PI / 2)],
    [new THREE.ConeGeometry(.0058, .036, 4), '#b7bdc8', 4, T(0, .098, 0, 0, Math.PI / 4, 0, [1, 1, .45])], [new THREE.OctahedronGeometry(.0028), '#c01420', 7, T(0, .117, 0, 0, 0, 0, [.8, 1.6, .8])],
  ]), { w: { y0: .08, y1: .12 }, hold: { lo: -.05, hi: .12, r: .006, handle: .007 } });
}
