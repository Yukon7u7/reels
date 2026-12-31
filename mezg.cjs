const fs=require('fs'),{execSync}=require('child_process');const SR=48000,D=38,n=D*SR,o=new Float32Array(n*2),F={};
const L=(f,af)=>{const k=f+(af||'');if(!F[k]){const b=execSync(`ffmpeg -loglevel error -i ${f}.mp3 ${af?`-af "${af}"`:''} -ac 2 -ar ${SR} -f f32le -`,{maxBuffer:1e9});F[k]=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}return F[k]};
// pon: archivo, desde, hasta, en, ganancia, entrada, salida, velocidad, pan
const P=(f,a,b,at,g,fi=.01,fo=.02,r=1,pan=0,af)=>{const s=L(f,af),N=Math.round((b-a)/r*SR),p0=Math.round(at*SR),gl=g*Math.min(1,1-pan),gr=g*Math.min(1,1+pan);for(let i=0;i<N;i++){const q=p0+i;if(q<0||q>=n)continue;const x=(a*SR+i*r),j=Math.floor(x),k=x-j,t=i/SR,T=N/SR,h=Math.min(1,t/fi,(T-t)/fo);if(h<=0)continue;for(let c=0;c<2;c++)o[q*2+c]+=h*(c?gr:gl)*((s[j*2+c]||0)*(1-k)+(s[j*2+2+c]||0)*k)}};
const M=.80;
P('mus',.34,6.36,0,M*1.25,.02,.02);P('mus',6.34,14.5,5.98,M,.02,.16);P('mus',16.36,20.0,14.55,M*1.5,.5,.06);P('mus',24.34,30.36,17.98,M*.95,.02,.03);P('mus',18.36,24.36,24,M*1.35,.06,.02);P('mus',36.34,39.9,29.98,M*.85,.02,.55);P('mus',42.9,46.05,34.2,M*1.5,.9,.5);
const T=[9,10.5,12,19,20,21,22,23];T.forEach((t,i)=>P('tiro',0,1.95,t-.012,1.35,.002,.3,[1,.96,1.03,.98,1.02,.95,1.04,1][i],[0,-.1,.1][i%3]));P('tiro',0,1.95,13.988,1.7,.002,.5,.90);
P('carga',0,4.3,7.9,.34,.9,.9);P('carga',1,4.2,12.0,.15,.7,.5,1,0,'lowpass=f=900');P('carga',0,5.4,18.5,.40,.5,.25);
P('mg',0,3.9,8.3,.30,.3,.5,1,-.35);P('mg',.1,3.9,19.1,.28,.4,.5,1.04,.4);P('mg',.2,3.5,20.9,.22,.5,.6,.94,-.5);
P('amb',0,8,6.05,.42,.05,.4);P('amb',3,4.7,16.4,.38,.3,.1);P('amb',0,5.8,18.3,.36,.3,.4);P('amb',12,16,26,.25,.4,.3);
P('gran',0,.45,16.93,1.5);P('gran',1.0,2.0,17.27,1.15,.03,.2);
P('exp',0,2.9,17.99,1.0,.003,.9);[[29.99,1.05,1,0],[30.74,.85,1.12,-.35],[31.49,1.0,.92,.3],[32.09,.85,1.06,-.2],[32.59,1.15,.84,0]].forEach(([t,g,r,p])=>P('exp',0,t>32.5?1.25:2.6,t,g,.003,t>32.5?.9:1.4,r,p));
P('camp',0,3.9,24.0,1.55,.005,1.2);P('avion',.25,4.65,25.65,.62,1.6,.12);
P('hosp',0,5.9,0,9,.05,.3);P('hosp',0,4.0,34.0,9,.5,.05);P('desp',.92,3.95,33.72,1.5,.01,.3);
const fx=L('fx');for(let i=0;i<n*2;i++)o[i]+=.62*(fx[i]||0);
// todo apagado bajo el pitido
let a=[0,0];for(let i=Math.round(32.9*SR);i<Math.round(34.3*SR);i++){const t=i/SR,k=Math.max(0,Math.min(1,(t-32.9)/.3,(34.3-t)/.3)),c=.03;for(let q=0;q<2;q++){a[q]+=c*(o[i*2+q]-a[q]);o[i*2+q]=(o[i*2+q]*(1-.85*k)+a[q]*.85*k)*(1-.45*k)}}
let e=0;for(let i=0;i<n;i++){const p=Math.max(Math.abs(o[i*2]),Math.abs(o[i*2+1]));e=p>e?e+(p-e)*.25:e*.99988;const g=e>.8?.8/e:1;o[i*2]=Math.tanh(o[i*2]*g*1.05);o[i*2+1]=Math.tanh(o[i*2+1]*g*1.05)}
fs.writeFileSync('mez.raw',Buffer.from(o.buffer));let r='';for(let t=0;t<D;t++){let q=0;for(let i=t*SR;i<(t+1)*SR;i++)q+=o[i*2]**2;r+=t+':'+Math.round(10*Math.log10(q/SR+1e-9))+' '}console.log(r);
