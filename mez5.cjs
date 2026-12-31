const fs=require('fs');const SR=48000,R=f=>{const b=fs.readFileSync(f);return new Float32Array(b.buffer,b.byteOffset,b.length>>2)};
const D=47.5,GOLPE=-1;
const S=[[+(process.argv[2]||0),47.5,0]];
const V=[[.05,1.62,-.06],[2.2,3.2,-.40],[3.95,5.85,-1.04],[6.02,7.62,-1.24],[8.18,11.4,-1.66],[11.78,13.95,-1.76],[14.42,16.56,-1.9],[17.02,20.98,-2.0],[21.45,22.45,-1.92],[22.62,25.75,-1.92],[26.64,28.9,-1.72],[29.32,31.9,-1.8],[32.42,34.72,-1.9],[34.99,36.1,-1.98],[36.24,37.3,-1.94],[37.46,38.72,-1.92],[39.44,42.95,-1.92],[43.36,44.7,-1.82],[44.84,46.95,-1.92]];
const n=Math.round(D*SR),mu=R('mus.raw'),vz=R('voz.raw'),fx=R('fx.raw');const o=new Float32Array(n*2),X=Math.round(.012*SR);
S.forEach(([s,d,p],k)=>{const s0=Math.round(s*SR),N=Math.round(d*SR),p0=Math.round(p*SR);for(let i=k?-X:0;i<N;i++){let g=1;if(k&&i<0)g=Math.sin((i+X)/X*Math.PI/2);if(k<S.length-1&&i>=N-X)g*=Math.cos((i-(N-X))/X*Math.PI/2);for(let c=0;c<2;c++){const q=(p0+i)*2+c;if(q>=0&&q<o.length)o[q]+=g*(mu[(s0+i)*2+c]||0)}}});
const cl=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
let qm=0;for(let i=0;i<Math.round(44*SR)*2;i++)qm+=o[i]*o[i];const nm=.1/Math.sqrt(qm/(Math.round(44*SR)*2)+1e-12);console.log('musica x',nm.toFixed(2));
// volumen parejo: nivelador lento de 3 s
const pas=Math.round(.25*SR),lv=[];for(let i=0;i<n;i+=pas){let e=0,m=0;for(let j=Math.max(0,i-Math.round(1.5*SR));j<Math.min(n,i+Math.round(1.5*SR));j+=3){e+=(o[j*2]*nm)**2;m++}lv.push(Math.max(.6,Math.min(1.8,Math.pow(.1/Math.sqrt(e/m+1e-9),.55))))}
for(let i=0;i<n;i++){const t=i/SR,q=i/pas,a=Math.floor(q),L=lv[a]+(q-a)*((lv[Math.min(lv.length-1,a+1)])-lv[a]);let g=nm*(t>44?lv[Math.floor(44*4)]:L)*cl(t,0,.25);g*=1-cl(t,46.5,47.48);o[i*2]*=g;o[i*2+1]*=g}
const v=new Float32Array(n),ult=V.length-1;V.forEach(([a,b,d],k)=>{const A=Math.round(a*SR),N=Math.round((b-a)*SR);let q=0,m=0;for(let i=0;i<N;i+=480){let e=0;for(let j=0;j<480;j++)e+=(vz[A+i+j]||0)**2;e/=480;if(e>1e-4*1){q+=e;m++}}const r=Math.sqrt(q/Math.max(1,m)),g=false?1:Math.min(3.2,Math.pow(.155/r,.88)),f=.008*SR,p=Math.round((a+d)*SR);console.log('frase',k+1,(20*Math.log10(r)).toFixed(1),'x',g.toFixed(2));for(let i=0;i<N;i++){const h=Math.min(1,i/f,(N-i)/(f*3));if(p+i>=0&&p+i<n)v[p+i]+=g*h*(vz[A+i]||0)}});
let e=0;const out=new Float32Array(n*2),G=Math.round(.02*SR),ea=1-Math.exp(-1/(.012*SR)),er=1-Math.exp(-1/(.6*SR)),d1=Math.round(.031*SR),d2=Math.round(.047*SR);
for(let i=0;i<n;i++){const a=Math.abs(v[Math.min(n-1,i+G)]);e+=(a>e?ea:er)*(a-e);const k=Math.min(1,e/.05),t=i/SR,gm=.62*(1-.38*k),gf=.40*(1-.35*k);out[i*2]=v[i]*1.14+.06*(v[i-d1]||0)+gm*o[i*2]+gf*(fx[i*2]||0);out[i*2+1]=v[i]*1.14+.06*(v[i-d2]||0)+gm*o[i*2+1]+gf*(fx[i*2+1]||0)}
for(let i=0;i<n*2;i++)out[i]=Math.tanh(out[i]*.95)/.95;
fs.writeFileSync('mez.raw',Buffer.from(out.buffer));const db=(f,s,N,c)=>{let q=0;for(let i=s;i<s+N;i++)q+=(f[i*c]||0)**2;return String(Math.round(10*Math.log10(q/N+1e-9))).padStart(5)};console.log('t   voz mus fx mezcla');for(let t=0;t<47.5;t+=1){const s=Math.round(t*SR);console.log(t.toFixed(1).padStart(5),db(v,s,48000,1),db(o,s,48000,2),db(fx,s,48000,2),db(out,s,48000,2))}
