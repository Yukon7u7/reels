// Se ejecuta en Creative Claw (video_box_exec). Antes, en la misma carpeta:
//   voz.raw  = voz, mono, 48 kHz, f32le (con highpass=85 y acompressor)
//   mus.raw  = musica, estereo, 48 kHz, f32le      fx.raw = efectos, estereo, 48 kHz, f32le
// Despues: ffmpeg -f f32le -ar 48000 -ac 2 -i mez.raw -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k ../assets/mezcla.m4a
const fs=require('fs');const SR=48000,R=f=>{const b=fs.readFileSync(f);return new Float32Array(b.buffer,b.byteOffset,b.length>>2)};
// ===== CAMBIAR EN CADA VIDEO =====
const D=28.5,GOLPE=9,FINAL=25;                       // duracion, segundo del cambio, segundo en que vuelve a sonar tapada
const S=[[9.03,1,0],[8.03,8,1],[8.03,19.5,9]];       // musica: [inicio en la cancion, duracion, lugar en el video]
const V=[[0,1.95,.08],[2.44,3.86,-.4],[4.06,5.05,-.76],[5.44,6.95,-.96],[7.16,9.15,-1.18],[9.86,11.8,-1.9],[12.08,13.25,-2.06],[13.44,15.3,-1.94],[15.36,17.45,-1.88],[17.56,18.72,-2.1],[18.72,20.15,-1.82],[20.2,23.1,-1.74],[23.5,24.8,-.5],[25.2,27.2,-.2]]; // voz: [inicio, fin, corrimiento]
// =================================
const n=Math.round(D*SR),mu=R('mus.raw'),vz=R('voz.raw'),fx=fs.existsSync('fx.raw')?R('fx.raw'):new Float32Array(n*2);
const o=new Float32Array(n*2),X=Math.round(.012*SR);
S.forEach(([s,d,p],k)=>{const s0=Math.round(s*SR),N=Math.round(d*SR),p0=Math.round(p*SR);for(let i=k?-X:0;i<N;i++){let g=1;if(k&&i<0)g=Math.sin((i+X)/X*Math.PI/2);if(k<S.length-1&&i>=N-X)g*=Math.cos((i-(N-X))/X*Math.PI/2);for(let c=0;c<2;c++){const q=(p0+i)*2+c;if(q>=0&&q<o.length)o[q]+=g*(mu[(s0+i)*2+c]||0)}}});
const cl=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
const tap=t=>t<GOLPE-.02?1-.25*cl(t,GOLPE-1,GOLPE-.1):(t<GOLPE?1-(t-GOLPE+.02)/.02:(t>FINAL-.1?cl(t,FINAL-.1,FINAL+.05):0));
const biq=(f,q)=>{const w=2*Math.PI*f/SR,al=Math.sin(w)/(2*q),c=Math.cos(w),A=1+al;return [(1-c)/2/A,(1-c)/A,(1-c)/2/A,-2*c/A,(1-al)/A]};
const F=biq(430,.8),F2=biq(900,.7);for(let c=0;c<2;c++){const z=[0,0,0,0],y=[0,0,0,0];const P=(F,x,s)=>{const r=F[0]*x+F[1]*s[0]+F[2]*s[1]-F[3]*s[2]-F[4]*s[3];s[1]=s[0];s[0]=x;s[3]=s[2];s[2]=r;return r};for(let i=0;i<n;i++){const k=i*2+c,x=o[k],f=P(F2,P(F,x,z),y),t=i/SR,u=tap(t);let g=t<GOLPE?.8:1;if(t>D-1.5)g*=1-.94*cl(t,D-1.45,D-.05);o[k]=g*((1-u)*x+u*(f*.95+x*.05))}}
const v=new Float32Array(n),ult=V.length-1;V.forEach(([a,b,d],k)=>{const A=Math.round(a*SR),N=Math.round((b-a)*SR);let q=0,m=0;for(let i=0;i<N;i+=480){let e=0;for(let j=0;j<480;j++)e+=(vz[A+i+j]||0)**2;e/=480;if(e>1e-4*(k===ult?.1:1)){q+=e;m++}}const r=Math.sqrt(q/Math.max(1,m)),g=k===ult?Math.min(9,.105/r):Math.min(3,Math.pow(.15/r,.85)),f=.008*SR,p=Math.round((a+d)*SR);for(let i=0;i<N;i++){const h=Math.min(1,i/f,(N-i)/(f*3));if(p+i>=0&&p+i<n)v[p+i]+=g*h*(vz[A+i]||0)}});
let e=0;const out=new Float32Array(n*2),G=Math.round(.02*SR),ea=1-Math.exp(-1/(.012*SR)),er=1-Math.exp(-1/(.22*SR)),d1=Math.round(.031*SR),d2=Math.round(.047*SR);
for(let i=0;i<n;i++){const a=Math.abs(v[Math.min(n-1,i+G)]);e+=(a>e?ea:er)*(a-e);const k=Math.min(1,e/.05),t=i/SR,gm=(t<GOLPE?.62:.56)*(1-.58*k),gf=.62*(1-.4*k);out[i*2]=v[i]*1.12+.05*(v[i-d1]||0)+gm*o[i*2]+gf*(fx[i*2]||0);out[i*2+1]=v[i]*1.12+.05*(v[i-d2]||0)+gm*o[i*2+1]+gf*(fx[i*2+1]||0)}
for(let i=0;i<n*2;i++)out[i]=Math.tanh(out[i]*.95)/.95;
fs.writeFileSync('mez.raw',Buffer.from(out.buffer));fs.writeFileSync('v2.raw',Buffer.from(v.buffer));fs.writeFileSync('o2.raw',Buffer.from(o.buffer));
