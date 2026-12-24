// Demonstração: simulação em WebGPU (partículas e fumaça). O resultado é lido de volta e desenhado no WebGL do jogo.
const PART = /* wgsl */`
struct P{p:vec4f,v:vec4f}; struct U{dt:f32,t:f32,pad:vec2f,c:vec4f};
@group(0)@binding(0)var<storage,read_write>a:array<P>; @group(0)@binding(1)var<uniform>u:U;
fn fld(q:vec3f)->vec3f{return vec3f(sin(q.y*1.7+u.t*2.1)+cos(q.z*2.3), sin(q.z*1.9-u.t*1.7)+cos(q.x*2.1), sin(q.x*1.6+u.t*2.4)+cos(q.y*2.6));}
@compute @workgroup_size(256) fn main(@builtin(global_invocation_id)i:vec3u){ if(i.x>=arrayLength(&a)){return;} var s=a[i.x]; if(s.p.w<=0.){return;}
 let dt=u.dt; s.p.w-=dt; var v=s.v.xyz; v+=fld(s.p.xyz*1.3)*dt*5.; let d=s.p.xyz-u.c.xyz; let r=length(d.xz)+.2; v+=vec3f(-d.z,0.,d.x)/r*u.c.w*dt/(r*r*.4+1.);
 v*=exp(-1.7*dt); v.y-=5.5*dt; var p=s.p.xyz+v*dt; if(p.y<.03){p.y=.03; v.y=abs(v.y)*.35; v.x*=.75; v.z*=.75;} a[i.x]=P(vec4f(p,s.p.w),vec4f(v,s.v.w)); }`;
const FLUID = /* wgsl */`
const N=vec3i(56,32,56);
struct S{p:vec4f,v:vec4f}; struct U{dt:f32,n:u32,h:f32,pad:f32,o:vec4f,s:array<S,24>};
@group(0)@binding(0)var<uniform>u:U; @group(0)@binding(1)var<storage,read_write>A:array<vec4f>; @group(0)@binding(2)var<storage,read_write>B:array<vec4f>;
@group(0)@binding(3)var<storage,read_write>pr:array<f32>; @group(0)@binding(4)var<storage,read_write>pr2:array<f32>; @group(0)@binding(5)var<storage,read_write>dv:array<f32>;
fn id(c:vec3i)->u32{let q=clamp(c,vec3i(0),N-1);return u32(q.x+N.x*(q.y+N.y*q.z));}
fn cell(i:u32)->vec3i{let k=i32(i);return vec3i(k%N.x,(k/N.x)%N.y,k/(N.x*N.y));}
fn smp(q:vec3f)->vec4f{let c=vec3i(floor(q));let f=fract(q);var r=vec4f(0.);for(var k=0;k<8;k++){let o=vec3i(k&1,(k>>1)&1,(k>>2)&1);let w=mix(1.-f,f,vec3f(o));r+=A[id(c+o)]*w.x*w.y*w.z;}return r;}
fn curl(c:vec3i)->vec3f{let x=A[id(c+vec3i(1,0,0))].xyz-A[id(c-vec3i(1,0,0))].xyz;let y=A[id(c+vec3i(0,1,0))].xyz-A[id(c-vec3i(0,1,0))].xyz;let z=A[id(c+vec3i(0,0,1))].xyz-A[id(c-vec3i(0,0,1))].xyz;return .5*vec3f(y.z-z.y,z.x-x.z,x.y-y.x);}
@compute @workgroup_size(64) fn advect(@builtin(global_invocation_id)g:vec3u){let i=g.x;if(i>=u32(N.x*N.y*N.z)){return;}let c=cell(i);let q=vec3f(c)-A[i].xyz*u.dt/u.h;var s=smp(q);
 let w=curl(c);let gw=vec3f(length(curl(c+vec3i(1,0,0)))-length(curl(c-vec3i(1,0,0))),length(curl(c+vec3i(0,1,0)))-length(curl(c-vec3i(0,1,0))),length(curl(c+vec3i(0,0,1)))-length(curl(c-vec3i(0,0,1))));let l=length(gw);
 var v=s.xyz; if(l>1e-4){v+=cross(gw/l,w)*u.dt*3.2;} var d=s.w*exp(-.75*u.dt); v.y+=d*u.dt*2.6; v*=exp(-.5*u.dt);
 let p=u.o.xyz+(vec3f(c)+.5)*u.h; for(var k=0u;k<u.n;k++){let e=u.s[k];let x=length(p-e.p.xyz)/e.p.w;if(x<1.){let f=(1.-x*x);v=mix(v,e.v.xyz+normalize(p-e.p.xyz+vec3f(0.,1e-4,0.))*e.v.w,f);d=min(1.6,d+f*u.dt*14.);}}
 if(c.y==0){v.y=max(v.y,0.);} B[i]=vec4f(v,d);}
@compute @workgroup_size(64) fn div(@builtin(global_invocation_id)g:vec3u){let i=g.x;if(i>=u32(N.x*N.y*N.z)){return;}let c=cell(i);A[i]=B[i];
 dv[i]=.5*(B[id(c+vec3i(1,0,0))].x-B[id(c-vec3i(1,0,0))].x+B[id(c+vec3i(0,1,0))].y-B[id(c-vec3i(0,1,0))].y+B[id(c+vec3i(0,0,1))].z-B[id(c-vec3i(0,0,1))].z);pr[i]=0.;}
fn jac(c:vec3i,odd:bool)->f32{var s=0.;let o=array<vec3i,6>(vec3i(1,0,0),vec3i(-1,0,0),vec3i(0,1,0),vec3i(0,-1,0),vec3i(0,0,1),vec3i(0,0,-1));for(var k=0;k<6;k++){if(odd){s+=pr2[id(c+o[k])];}else{s+=pr[id(c+o[k])];}}return (s-dv[id(c)])/6.;}
@compute @workgroup_size(64) fn j0(@builtin(global_invocation_id)g:vec3u){let i=g.x;if(i>=u32(N.x*N.y*N.z)){return;}pr2[i]=jac(cell(i),false);}
@compute @workgroup_size(64) fn j1(@builtin(global_invocation_id)g:vec3u){let i=g.x;if(i>=u32(N.x*N.y*N.z)){return;}pr[i]=jac(cell(i),true);}
@compute @workgroup_size(64) fn grad(@builtin(global_invocation_id)g:vec3u){let i=g.x;if(i>=u32(N.x*N.y*N.z)){return;}let c=cell(i);
 let q=.5*vec3f(pr[id(c+vec3i(1,0,0))]-pr[id(c-vec3i(1,0,0))],pr[id(c+vec3i(0,1,0))]-pr[id(c-vec3i(0,1,0))],pr[id(c+vec3i(0,0,1))]-pr[id(c-vec3i(0,0,1))]);A[i]=vec4f(A[i].xyz-q,A[i].w);}`;
export const GRID = [56, 32, 56], CELL = .15, MAX = 60000;
export async function gpu() {
  const adapter = await navigator.gpu?.requestAdapter(); if (!adapter) throw Error('sem WebGPU');
  const d = await adapter.requestDevice(); d.onuncapturederror = e => console.error(e.error.message);
  const U = GPUBufferUsage, buf = (size, usage) => d.createBuffer({ size, usage }), st = n => buf(n, U.STORAGE | U.COPY_DST | U.COPY_SRC);
  const cells = GRID[0] * GRID[1] * GRID[2];
  const pa = st(MAX * 32), pu = buf(32, U.UNIFORM | U.COPY_DST), pr = buf(MAX * 32, U.MAP_READ | U.COPY_DST);
  const A = st(cells * 16), B = st(cells * 16), p1 = st(cells * 4), p2 = st(cells * 4), dv = st(cells * 4), fu = buf(32 + 24 * 32, U.UNIFORM | U.COPY_DST), fr = buf(cells * 16, U.MAP_READ | U.COPY_DST);
  const pm = d.createShaderModule({ code: PART }), pp = d.createComputePipeline({ layout: 'auto', compute: { module: pm, entryPoint: 'main' } });
  const pg = d.createBindGroup({ layout: pp.getBindGroupLayout(0), entries: [pa, pu].map((buffer, binding) => ({ binding, resource: { buffer } })) });
  const fm = d.createShaderModule({ code: FLUID });
  const bl = d.createBindGroupLayout({ entries: [0, 1, 2, 3, 4, 5].map(binding => ({ binding, visibility: GPUShaderStage.COMPUTE, buffer: { type: binding ? 'storage' : 'uniform' } })) });
  const layout = d.createPipelineLayout({ bindGroupLayouts: [bl] }), F = {}; for (const k of ['advect', 'div', 'j0', 'j1', 'grad']) F[k] = d.createComputePipeline({ layout, compute: { module: fm, entryPoint: k } });
  const fg = d.createBindGroup({ layout: bl, entries: [fu, A, B, p1, p2, dv].map((buffer, binding) => ({ binding, resource: { buffer } })) });
  let head = 0;
  return {
    info: adapter.info?.architecture || '',
    emit(list) { for (const s of list) { d.queue.writeBuffer(pa, head * 32, new Float32Array(s)); head = (head + 1) % MAX; } },
    /** as list: escrita em bloco */
    burst(f32) { let n = f32.length / 8, at = 0; while (n) { const m = Math.min(n, MAX - head); d.queue.writeBuffer(pa, head * 32, f32, at * 8, m * 8); head = (head + m) % MAX; at += m; n -= m; } },
    async step(dt, t, vortex, origin, sources) {
      d.queue.writeBuffer(pu, 0, new Float32Array([dt, t, 0, 0, ...vortex]));
      const u = new ArrayBuffer(32 + 24 * 32), f = new Float32Array(u), n = Math.min(24, sources.length); f.set([dt, 0, CELL, 0, ...origin, 0]); new Uint32Array(u)[1] = n; for (let i = 0; i < n; i++) f.set(sources[i], 8 + i * 8); d.queue.writeBuffer(fu, 0, u);
      const e = d.createCommandEncoder(), c = e.beginComputePass(); c.setPipeline(pp); c.setBindGroup(0, pg); c.dispatchWorkgroups(Math.ceil(MAX / 256));
      const W = Math.ceil(cells / 64), run = k => { c.setPipeline(F[k]); c.setBindGroup(0, fg); c.dispatchWorkgroups(W); }; run('advect'); run('div'); for (let i = 0; i < 9; i++) { run('j0'); run('j1'); } run('grad'); c.end();
      e.copyBufferToBuffer(pa, 0, pr, 0, MAX * 32); e.copyBufferToBuffer(A, 0, fr, 0, cells * 16); d.queue.submit([e.finish()]);
      await Promise.all([pr.mapAsync(GPUMapMode.READ), fr.mapAsync(GPUMapMode.READ)]);
      const parts = new Float32Array(pr.getMappedRange()).slice(), fl = new Float32Array(fr.getMappedRange()), dens = new Uint8Array(cells); for (let i = 0; i < cells; i++) dens[i] = Math.min(255, fl[i * 4 + 3] * 170); pr.unmap(); fr.unmap(); return { parts, dens };
    },
  };
}
