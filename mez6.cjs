// solo voz y efectos, sin musica
const fs=require('fs');const SR=48000,R=f=>{const b=fs.readFileSync(f);return new Float32Array(b.buffer,b.byteOffset,b.length>>2)};
const D=43.94,n=Math.round(D*SR),vz=R('voz.raw'),fx=R('fx.raw');
const V=[[.04,1.46,-.02],[1.55,6.5,-.02],[6.5,9.68,-.02],[9.72,12.56,-.02],[12.66,14.695,-.02],[15.45,19.22,-.52],[19.36,23.75,-.5],[23.98,28.38,-.22],[28.46,34.64,-.2],[34.76,41.87,-.2]];
const v=new Float32Array(n);V.forEach(([a,b,d],k)=>{const A=Math.round(a*SR),N=Math.round((b-a)*SR);let q=0,m=0;for(let i=0;i<N;i+=480){let e=0;for(let j=0;j<480;j++)e+=(vz[A+i+j]||0)**2;e/=480;if(e>1e-4){q+=e;m++}}const r=Math.sqrt(q/Math.max(1,m)),g=Math.min(3,Math.pow(.155/r,.8)),f=.006*SR,p=Math.round((a+d)*SR);console.log('frase',k+1,(20*Math.log10(r)).toFixed(1),'x',g.toFixed(2));for(let i=0;i<N;i++){const h=Math.min(1,i/f,(N-i)/(f*3));if(p+i>=0&&p+i<n)v[p+i]+=g*h*(vz[A+i]||0)}});
let e=0;const out=new Float32Array(n*2),G=Math.round(.02*SR),ea=1-Math.exp(-1/(.012*SR)),er=1-Math.exp(-1/(.16*SR)),d1=Math.round(.031*SR),d2=Math.round(.047*SR);
for(let i=0;i<n;i++){const a=Math.abs(v[Math.min(n-1,i+G)]);e+=(a>e?ea:er)*(a-e);const k=Math.min(1,e/.05),gf=.60*(1-.5*k);out[i*2]=v[i]*1.14+.06*(v[i-d1]||0)+gf*(fx[i*2]||0);out[i*2+1]=v[i]*1.14+.06*(v[i-d2]||0)+gf*(fx[i*2+1]||0)}
for(let i=0;i<n*2;i++)out[i]=Math.tanh(out[i]*.95)/.95;
fs.writeFileSync('mez.raw',Buffer.from(out.buffer));const db=(f,s,N,c)=>{let q=0;for(let i=s;i<s+N;i++)q+=(f[i*c]||0)**2;return String(Math.round(10*Math.log10(q/N+1e-9))).padStart(5)};for(let t=0;t<43;t+=1){const s=t*SR;console.log(String(t).padStart(3),db(v,s,SR,1),db(fx,s,SR,2),db(out,s,SR,2))}
