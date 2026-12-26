// films the Nation of Nature from above, the real world and not the map: frames FROM..TO of the flight, one every STRIDE, into OUT (vite on 5199)
// FROM=0 TO=2000 OUT=dir/f W=1280 H=720 node tools/play.mjs tools/flight.mjs ; then: ffmpeg -framerate 20 -pattern_type glob -i 'dir/f*.jpg' flight.mp4
export default async ({p,step})=>{const O=process.env.OUT,FROM=+process.env.FROM,TO=+process.env.TO,STRIDE=+(process.env.STRIDE||1);
await p.evaluate(async()=>{const V=await import('/src/combat/wild/save.js');V.wipe();V.load().begun=1;const J=await import('/src/combat/wild/jump.js');await J.jump(__game,'1','shinkai')});await step(900);
const N=await p.evaluate(async()=>{const L=await import('/src/world/wild/land.js'),THREE=await import('/node_modules/three/build/three.module.js');
 const W=[[4700,1700],[3900,1400],[2900,600],[2700,-900],[1830,-2120],[900,-2900],[-115,-3550],[-1300,-3450],[-2515,-3265],[-3050,-2000],[-2860,-635],[-1700,960],[-700,500],[0,-140],[0,420],[-300,1300],[-1300,2560],[-1200,3600],[-1145,4510],[0,4300],[970,3940],[1950,2200],[2900,1700],[3500,1500],[3950,1420]];
 const C=new THREE.CatmullRomCurve3(W.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),len=C.getLength(),S=[];for(let s=0;s<=len;s+=4){const v=C.getPointAt(s/len);S.push([v.x,v.z])}
 const near=S.map(([x,z])=>Math.min(...W.slice(2,-2).map(([a,b])=>Math.hypot(a-x,b-z))));
 // speed: slower over the places
 const path=[];let s=0;while(s<S.length-1){const i=Math.floor(s);path.push(i);const k=Math.min(1,Math.max(0,(near[i]-120)/600));s+=3.7+4.9*k}
 const top=S.map(([x,z])=>{let h=12.6;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)h=Math.max(h,L.ground(x+a*45,z+b*45));return h});
 const R=110,alt=S.map((_,i)=>{let m=0;for(let j=Math.max(0,i-R);j<Math.min(S.length,i+R);j+=5)m=Math.max(m,top[j]);return m});
 const sm=alt.map((_,i)=>{let a=0,n=0;for(let j=Math.max(0,i-90);j<Math.min(S.length,i+90);j+=6){a+=alt[j];n++}return a/n});
 const O_=await import('/src/world/wild/outer.js'),{G}=await import('/src/render/cel.js');O_.VIEW.near=700;O_.VIEW.far=2900;O_.VIEW.place=1700;L.KEEP.pieces=900;window.F={path,S,sm,L,G};const st=document.createElement('style');st.textContent='body>*:not(canvas):not(#app){display:none!important} .hud,#hud,#ui,#title,.overlay,#sub,#hint,#call,#voice,#task,#lock{display:none!important}';document.head.append(st);
 for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden';return path.length});
console.log('frames',N);
for(let f=FROM;f<Math.min(TO,N);f+=STRIDE){const t=Date.now();await p.evaluate(([f,N,warm])=>{const g=__game,{path,S,sm,G}=F,i=path[f],A=g.arena,[x,z]=S[i];
  const look=S[Math.min(S.length-1,i+55)],back=S[Math.max(0,i-12)];
  const set=()=>{A.time=.38+.30*f/N;g.task.sky='fair';g.task.skyT=200;g.player.pos.set(x,0,z);g.player.rig.pos?.set(x,0,z);g.player.hp=g.player.maxHp||100};
  const d=g.draw;g.draw=()=>{};for(let k=0;k<(warm?30:1);k++){set();A.snap=warm||A.snap;g.frame(1/30)}g.draw=d;set();
  g.scene.traverse(o=>{if(o.isSkinnedMesh)o.visible=false});for(const q of [g.player,g.boss])if(q?.rig){const r=q.rig.root||q.rig.group;if(r)r.visible=false}
  let tries=0;do{A.outer.update(x,z,true)}while(A.outer.pending&&++tries<(warm?120:12));F.stat=[A.outer.live.size,A.outer.stuff.size,tries];
  const h=sm[i]-A.tr.h,ah=sm[Math.min(S.length-1,i+55)]-A.tr.h;g.cam.far=9000;g.cam.fov=62;g.cam.updateProjectionMatrix();
  g.cam.position.set(back[0],h+62,back[1]);g.cam.lookAt(look[0],ah-22,look[1]);g.cam.updateMatrixWorld();G.uFog.value.set(700,2750,1);g.draw(0)},[f,N,f===FROM]);
 await p.screenshot({path:O+String(f).padStart(5,'0')+'.jpg',type:'jpeg',quality:88});if(process.env.STAT)console.log(JSON.stringify(await p.evaluate(()=>F.stat)));if(f===FROM||(f-FROM)/STRIDE<6)console.log(f,Date.now()-t,'ms')}}
