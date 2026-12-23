'use strict';
// Fabrique les sons du jeu, échantillon par échantillon, une fois au chargement. Aucun fichier, aucun contexte audio : Node peut les mesurer.
// Principes : pas de bruit blanc brut, une attaque d'au moins 2 ms, une fin à zéro, presque rien au-dessus de 6 kHz.
const FE=32000;                         // fréquence d'échantillonnage
const SONS=(()=>{
  const TP=2*Math.PI,al=()=>Math.random()*2-1,neuf=d=>new Float32Array(Math.ceil(d*FE));
  const pb=(x,f)=>{let y=0,z=0;for(let i=0;i<x.length;i++){const c=typeof f==='function'?f(i/FE):f,k=1-Math.exp(-TP*c/FE);y+=k*(x[i]-y);z+=k*(y-z);x[i]=z}return x};   // passe-bas doux, 12 dB par octave
  const ph=(x,f)=>{let y=0;const k=1-Math.exp(-TP*f/FE);for(let i=0;i<x.length;i++){y+=k*(x[i]-y);x[i]-=y}return x};
  const bruit_=d=>{const x=neuf(d);let a=0,b=0,c=0;for(let i=0;i<x.length;i++){const w=al();a=.997*a+w*.099;b=.963*b+w*.2965;c=.57*c+w*1.0526;x[i]=(a+b+c+w*.1848)*.16}return x};   // bruit rose
  const env=(x,att,tau)=>{const n=x.length,q=Math.min(n,.04*FE|0);for(let i=0;i<n;i++){const t=i/FE;x[i]*=(t<att?.5-.5*Math.cos(Math.PI*t/att):Math.exp(-(t-att)/tau))*(i>n-q?(n-i)/q:1)}return x};
  const onde=(d,f0,f1,tau)=>{const x=neuf(d);let p=0;for(let i=0;i<x.length;i++){const t=i/FE;p+=TP*(f1+(f0-f1)*Math.exp(-t/tau))/FE;x[i]=Math.sin(p)}return x};
  const mix=(...l)=>{const o=new Float32Array(Math.max(...l.map(([x,,d=0])=>x.length+(d*FE|0))));for(const[x,g,d=0]of l){const s=d*FE|0;for(let i=0;i<x.length;i++)o[i+s]+=x[i]*g}return o};
  const niveau=(x,c)=>{let m=1e-9;for(const v of x)m=Math.max(m,Math.abs(v));for(let i=0;i<x.length;i++)x[i]=Math.tanh(x[i]/m*1.4)/Math.tanh(1.4)*c;return x};
  const boucle=(x,f)=>{const n=f*FE|0,o=x.slice(0,x.length-n);for(let i=0;i<n;i++){const k=i/n;o[i]=x[i]*Math.sqrt(k)+x[x.length-n+i]*Math.sqrt(1-k)}return o};   // fondu : la boucle ne s'entend pas
  const r=(a,b)=>a+Math.random()*(b-a);
  const explosion=(d,f,g,tau)=>niveau(mix([env(pb(bruit_(d),t=>90+f*Math.exp(-t/.11)),.004,tau),1.5],[env(onde(d,g*2.3,g,.07),.003,tau*.6),.5],[env(pb(ph(bruit_(d),180),t=>260+700*Math.exp(-t/.5)),.09,tau*1.3),.55],[env(pb(ph(ph(bruit_(d),380),380),1400),.006,tau*.75),2.2]),.9);
  return{
    fusil:[4,()=>{const k=r(.88,1.14);return niveau(mix([env(pb(ph(bruit_(.5),260),t=>500*k+3600*k*Math.exp(-t/.022)),.002,.045),1.5],[env(onde(.2,300*k,120,.02),.002,.04),.55],[env(pb(ph(bruit_(.5),260),1100*k),.02,.12),1.3]),.7)}],
    rafale:[4,()=>{const k=r(.9,1.12);return niveau(mix([env(pb(ph(bruit_(.2),220),t=>450*k+2300*k*Math.exp(-t/.014)),.002,.026),1.4],[env(onde(.14,330*k,190,.014),.002,.03),.45]),.6)}],
    canon:[3,()=>explosion(1.1,3000*r(.9,1.1),74,.2)],
    mortier:[2,()=>niveau(mix([env(onde(.4,240*r(.95,1.05),105,.045),.004,.09),1],[env(pb(bruit_(.4),900),.004,.06),.9]),.6)],
    petit:[3,()=>explosion(1,1900*r(.85,1.15),82,.17)],gros:[3,()=>explosion(1.9,2500*r(.85,1.15),54,.36)],
    siffle:[2,()=>{const d=1.2,x=pb(ph(bruit_(d),350),t=>1150-620*t/d),o=onde(d,1000*r(.92,1.08),520,.7);for(let i=0;i<x.length;i++){const t=i/x.length;x[i]=(x[i]*1.6+o[i]*.1)*Math.sin(Math.PI*t)**2}return niveau(x,.4)}],
    lointain:[4,()=>niveau(env(pb(bruit_(2.6),t=>170+330*Math.exp(-t/.3)),.05,r(.45,.7)),.8)],
    tonnerre:[2,()=>{const d=3.6,x=pb(bruit_(d),t=>110+620*Math.exp(-t/.5));let e=0,b=1;for(let i=0;i<x.length;i++){if(i%3200===0)b=r(.25,1);e+=(b-e)*.0006;const t=i/FE;x[i]*=e*Math.min(1,t/.05)*Math.exp(-t/1.1)*Math.min(1,(d-t)/.3)}return niveau(x,.9)}],
    avion:[1,()=>{const d=4.6,x=neuf(d);let p=0,q=0;for(let i=0;i<x.length;i++){const t=i/FE,f=88-16*t/d;p+=f/FE;q+=f*1.011/FE;x[i]=((p%1)+(q%1)-1)*(.75+.25*Math.sin(TP*13*t))*Math.sin(Math.PI*t/d)**1.5}return niveau(pb(x,620),.6)}],
    pelle:[3,()=>niveau(mix([env(pb(ph(bruit_(.22),300),1500*r(.8,1.2)),.03,.045),1],[env(pb(ph(bruit_(.22),200),850),.012,.05),.9,.13]),.5)],
    fil:[3,()=>{const k=r(.9,1.15);return niveau(mix([env(onde(.3,940*k,930*k,.1),.003,.05),.5],[env(onde(.3,1490*k,1480*k,.1),.003,.03),.25],[env(pb(bruit_(.1),1800),.004,.02),.6]),.35)}],
    prend:[1,()=>niveau(mix([env(onde(.35,523,523,1),.008,.09),1],[env(onde(.45,784,784,1),.008,.12),.8,.09]),.4)],
    vide:[1,()=>niveau(env(onde(.16,210,150,.05),.005,.035),.4)],
    alerte:[1,()=>{const n=f=>{const x=neuf(.42);for(let i=0;i<x.length;i++){const t=i/FE;x[i]=Math.sin(TP*f*t)+.35*Math.sin(TP*2*f*t)+.12*Math.sin(TP*3*f*t)}return env(x,.02,.13)};return niveau(mix([n(330),1],[n(262),1,.17]),.5)}],
    sifflet:[1,()=>{const d=.75,x=neuf(d);let p=0;for(let i=0;i<x.length;i++){const t=i/FE;p+=TP*(1480+34*Math.sin(TP*24*t))/FE;x[i]=Math.sin(p)*(.8+.2*Math.sin(TP*24*t))*Math.min(1,t/.05)*Math.min(1,(d-t)/.3)}return niveau(mix([x,1],[env(pb(ph(bruit_(d),700),1900),.05,.4),.12]),.35)}],
    // boucles d'ambiance : deux longueurs qui ne tombent jamais ensemble
    front:[1,()=>{const x=pb(bruit_(11),420);for(let i=0;i<x.length;i++){const t=i/FE;x[i]*=.6+.25*Math.sin(TP*t/9.7)+.15*Math.sin(TP*t/3.1)}return niveau(boucle(ph(ph(x,130),130),1.5),.42)}],
    pluie:[2,()=>{const n=7,x=pb(ph(bruit_(n),320),1700);for(let k=0;k<n*55;k++){const s=Math.random()*(x.length-900)|0,f=r(500,1500),v=r(.01,.05)*r(.3,1);for(let i=0;i<800;i++){const t=i/FE;x[s+i]+=Math.sin(TP*f*(1+t*4)*t)*v*Math.min(1,i/60)*Math.exp(-t/.006)}}return niveau(boucle(x,1.2),.5)}]
  }})();
