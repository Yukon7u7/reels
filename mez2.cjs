const fs=require('fs');const SR=48000,R=f=>{const b=fs.readFileSync(f);return new Float32Array(b.buffer,b.byteOffset,b.length>>2)};
const D=28.5,GOLPE=9;const B0=16.05;
// musica: suspenso -> golpe en 9.0 -> sin parar hasta 25 -> pulso misterioso -> golpe grave final en 27.0
const S=[[B0-9,9,0],[B0,14,9],[32.05,2,23],[52.05,2,25],[64.05,1.5,27]];
const V=[[0,2.0,.04],[2.46,3.72,-.42],[4.2,5.16,-.72],[5.38,6.6,-1.03],[6.9,8.6,-1.38],[9.12,10.05,-1.58],[10.28,11.6,-1.41],[11.78,13.2,-1.28],[13.6,14.95,-1.34],[15.15,16.12,-1.14],[16.24,17.2,-1.40],[17.38,18.72,-1.38],[18.86,20.42,-1.42],[20.57,21.44,-1.54],[21.5,22.8,-1.62],[23.55,25.2,-.5],[26.15,27.79,-1.04]];
const n=Math.round(D*SR),mu=R('mus.raw'),vz=R('voz.raw'),fx=R('fx.raw');const o=new Float32Array(n*2),X=Math.round(.012*SR);
S.forEach(([s,d,p],k)=>{const s0=Math.round(s*SR),N=Math.round(d*SR),p0=Math.round(p*SR);for(let i=k?-X:0;i<N;i++){let g=1;if(k&&i<0)g=Math.sin((i+X)/X*Math.PI/2);if(k<S.length-1&&i>=N-X)g*=Math.cos((i-(N-X))/X*Math.PI/2);for(let c=0;c<2;c++){const q=(p0+i)*2+c;if(q>=0&&q<o.length)o[q]+=g*(mu[(s0+i)*2+c]||0)}}});
const cl=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
for(let i=0;i<n;i++){const t=i/SR;let g=t<GOLPE?1.25+.25*cl(t,6,8.9):(t>=25?1.35:1);if(t>27)g=1.5*(1-.97*cl(t,27.5,28.47));o[i*2]*=g;o[i*2+1]*=g}
const v=new Float32Array(n),ult=V.length-1;V.forEach(([a,b,d],k)=>{const A=Math.round(a*SR),N=Math.round((b-a)*SR);let q=0,m=0;for(let i=0;i<N;i+=480){let e=0;for(let j=0;j<480;j++)e+=(vz[A+i+j]||0)**2;e/=480;if(e>1e-4*(k===ult?.1:1)){q+=e;m++}}const r=Math.sqrt(q/Math.max(1,m)),g=k===ult?Math.min(9,.11/r):Math.min(3.2,Math.pow(.155/r,.88)),f=.008*SR,p=Math.round((a+d)*SR);console.log('frase',k+1,(20*Math.log10(r)).toFixed(1),'x',g.toFixed(2));for(let i=0;i<N;i++){const h=Math.min(1,i/f,(N-i)/(f*3));if(p+i>=0&&p+i<n)v[p+i]+=g*h*(vz[A+i]||0)}});
let e=0;const out=new Float32Array(n*2),G=Math.round(.02*SR),ea=1-Math.exp(-1/(.012*SR)),er=1-Math.exp(-1/(.2*SR)),d1=Math.round(.031*SR),d2=Math.round(.047*SR);
for(let i=0;i<n;i++){const a=Math.abs(v[Math.min(n-1,i+G)]);e+=(a>e?ea:er)*(a-e);const k=Math.min(1,e/.05),t=i/SR,gm=(t<GOLPE?.82:.70)*(1-.60*k),gf=.58*(1-.45*k);out[i*2]=v[i]*1.14+.06*(v[i-d1]||0)+gm*o[i*2]+gf*(fx[i*2]||0);out[i*2+1]=v[i]*1.14+.06*(v[i-d2]||0)+gm*o[i*2+1]+gf*(fx[i*2+1]||0)}
for(let i=0;i<n*2;i++)out[i]=Math.tanh(out[i]*.95)/.95;
fs.writeFileSync('mez.raw',Buffer.from(out.buffer));const db=(f,s,N,c)=>{let q=0;for(let i=s;i<s+N;i++)q+=(f[i*c]||0)**2;return String(Math.round(10*Math.log10(q/N+1e-9))).padStart(5)};console.log('t   voz mus fx mezcla');for(let t=0;t<28.5;t+=.5){const s=Math.round(t*SR);console.log(t.toFixed(1).padStart(5),db(v,s,24000,1),db(o,s,24000,2),db(fx,s,24000,2),db(out,s,24000,2))}
