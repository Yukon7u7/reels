const fs=require('fs');const SR=48000,R=f=>{const b=fs.readFileSync(f);return new Float32Array(b.buffer,b.byteOffset,b.length>>2)};
const D=30.5,n=Math.round(D*SR),mu=R('mus.raw'),fx=R('fx.raw'),o=new Float32Array(n*2),X=Math.round(.012*SR);
// la cancion explota en 16.05 -> en el video, 17.0; desde ahi es un solo tramo sin cortes
const S=[[2.05,1,0],[.05,29.5,1]];
S.forEach(([s,d,p],k)=>{const s0=Math.round(s*SR),N=Math.round(d*SR),p0=Math.round(p*SR);for(let i=k?-X:0;i<N;i++){let g=1;if(k&&i<0)g=Math.sin((i+X)/X*Math.PI/2);if(k<S.length-1&&i>=N-X)g*=Math.cos((i-(N-X))/X*Math.PI/2);for(let c=0;c<2;c++){const q=(p0+i)*2+c,j=(s0+i)*2+c;if(q>=0&&q<o.length&&j>=0)o[q]+=g*(mu[j]||0)}}});
const cl=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));const out=new Float32Array(n*2);
for(let i=0;i<n;i++){const t=i/SR;let g=t<17?1.25:.92;if(t>=25.1)g*=1-.16*cl(t,25.1,25.6);if(t>D-.35)g*=cl(D-t,0,.35);for(let c=0;c<2;c++)out[i*2+c]=Math.tanh((g*o[i*2+c]+(t<17?.62:.55)*(fx[i*2+c]||0))*.9)/.9}
fs.writeFileSync('mez.raw',Buffer.from(out.buffer));const db=(f,s,N)=>{let q=0;for(let i=s;i<s+N;i++)q+=(f[i*2]||0)**2;return String(Math.round(10*Math.log10(q/N+1e-9))).padStart(5)};for(let t=0;t<D;t+=1){const s=Math.round(t*SR);console.log(t.toFixed(0).padStart(3),db(o,s,48000),db(fx,s,48000),db(out,s,48000))}
