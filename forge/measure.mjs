import { readFileSync } from 'fs';
// realistic targets: heads 6.8-7.2 young, 7.3-8 adult | span/height .98-1.04 | joint-shoulders/height .19-.24 | crotch .45-.50
for (const id of ['mikhail','shinkai','thomas','cronos','omega','trovao']) { const D=JSON.parse(readFileSync(`forge/.work/${id}/cut.json`)),B=readFileSync(`forge/.work/${id}/cut.bin`),g=r=>new Float32Array(Uint8Array.from(B.subarray(r.o,r.o+r.n*4)).buffer);
 const P=g(D.body.P),F=g(D.face.P); let top=0,span=0,floor=9,fmin=9; for(let i=0;i<P.length;i+=3){top=Math.max(top,P[i+1]);floor=Math.min(floor,P[i+1]);span=Math.max(span,Math.abs(P[i]));} for(let i=0;i<F.length;i+=3){fmin=Math.min(fmin,F[i+1]);top=Math.max(top,F[i+1])}
 const H=top-floor,w=(y,z=.012)=>{let m=0;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i+1]-y)<z&&Math.abs(P[i])<.3)m=Math.max(m,Math.abs(P[i]));return m*2/H};
 let crotch=9;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i])<.006&&P[i+1]>.6)crotch=Math.min(crotch,P[i+1]);
 let wa=9;for(let y=D.J.hips[1];y<D.J.chest[1]-.03;y+=.02)wa=Math.min(wa,w(y)); 
 console.log(id.padEnd(8),'H(m)',(H*D.scale).toFixed(2),'heads',(H/(top-fmin)).toFixed(2),'span',(2*span/H).toFixed(3),'shoulders',(2*D.J.upL[0]/H).toFixed(3),'waist',wa.toFixed(3),'crotch',((crotch-floor)/H).toFixed(3)); }
