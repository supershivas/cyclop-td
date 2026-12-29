'use strict';
// Fabrique les sons du jeu, échantillon par échantillon, une fois au chargement. Aucun fichier, aucun contexte audio : Node peut les mesurer.
// Principes : pas de bruit blanc brut, une attaque d'au moins 2 ms, une fin à zéro, presque rien au-dessus de 6 kHz.
const FE=32000;                         // fréquence d'échantillonnage
let MAT_SON;                           // les matières, prêtées à js/generique.js
const SONS=(()=>{
  const TP=2*Math.PI,al=()=>Math.random()*2-1,neuf=d=>new Float32Array(Math.ceil(d*FE));
  const pb=(x,f)=>{let y=0,z=0,k=0;const m=typeof f==='function';for(let i=0;i<x.length;i++){if(!(i&15)&&(m||!i))k=1-Math.exp(-TP*(m?f(i/FE):f)/FE);y+=k*(x[i]-y);z+=k*(y-z);x[i]=z}return x};   // passe-bas doux, 12 dB par octave
  const ph=(x,f)=>{let y=0;const k=1-Math.exp(-TP*f/FE);for(let i=0;i<x.length;i++){y+=k*(x[i]-y);x[i]-=y}return x};
  const bruit_=d=>{const x=neuf(d);let a=0,b=0,c=0;for(let i=0;i<x.length;i++){const w=al();a=.997*a+w*.099;b=.963*b+w*.2965;c=.57*c+w*1.0526;x[i]=(a+b+c+w*.1848)*.16}return x};   // bruit rose
  const env=(x,att,tau)=>{const n=x.length,q=Math.min(n,.04*FE|0);for(let i=0;i<n;i++){const t=i/FE;x[i]*=(t<att?.5-.5*Math.cos(Math.PI*t/att):Math.exp(-(t-att)/tau))*(i>n-q?(n-i)/q:1)}return x};
  const onde=(d,f0,f1,tau)=>{const x=neuf(d);let p=0;for(let i=0;i<x.length;i++){const t=i/FE;p+=TP*(f1+(f0-f1)*Math.exp(-t/tau))/FE;x[i]=Math.sin(p)}return x};
  const mix=(...l)=>{const o=new Float32Array(Math.max(...l.map(([x,,d=0])=>x.length+(d*FE|0))));for(const[x,g,d=0]of l){const s=d*FE|0;for(let i=0;i<x.length;i++)o[i+s]+=x[i]*g}return o};
  const niveau=(x,c)=>{let m=1e-9;for(const v of x)m=Math.max(m,Math.abs(v));for(let i=0;i<x.length;i++)x[i]=Math.tanh(x[i]/m*1.4)/Math.tanh(1.4)*c;return x};
  // Trois matières naturelles (demande de Jérôme : organique, abstrait, plus de sifflet) : l'air, le bois, la peau. Accordées au ré de la musique.
  const air=(d,f,larg)=>{const p=pb(neuf(d).map(al),larg),q=pb(neuf(d).map(al),larg),x=neuf(d);let a=0;for(let i=0;i<x.length;i++){a+=TP*(typeof f==='function'?f(i/FE):f)/FE;x[i]=p[i]*Math.cos(a)+q[i]*Math.sin(a)}let m=1e-9;for(const v of x)m=Math.max(m,Math.abs(v));for(let i=0;i<x.length;i++)x[i]/=m;return x};
  const vague_=(x,mont,desc)=>{const d=x.length/FE;for(let i=0;i<x.length;i++){const t=i/FE,u=Math.min(1,t/mont),v=Math.min(1,(d-t)/desc);x[i]*=(u*u*(3-2*u))*(v*v*(3-2*v))}return x};
  const bois=(f,tau)=>mix([env(onde(tau*7,f*1.01,f,.02),.004,tau),1],[env(onde(tau*3,f*3.93,f*3.9,.02),.003,tau*.28),.22],[env(pb(ph(bruit_(.06),300),1500),.003,.01),.5]);
  const peau=(f,tau)=>mix([env(onde(tau*6,f*1.7,f,.035),.006,tau),1],[env(onde(tau*3,f*2.6,f*1.58,.03),.005,tau*.4),.3],[env(pb(bruit_(.2),700),.006,.035),.6]);
  const boucle=(x,f)=>{const n=f*FE|0,o=x.slice(0,x.length-n);for(let i=0;i<n;i++){const k=i/n;o[i]=x[i]*Math.sqrt(k)+x[x.length-n+i]*Math.sqrt(1-k)}return o};   // fondu : la boucle ne s'entend pas
  const r=(a,b)=>a+Math.random()*(b-a);
  const explosion=(d,f,g,tau)=>niveau(mix([env(pb(bruit_(d),t=>90+f*Math.exp(-t/.11)),.004,tau),1.5],[env(onde(d,g*2.3,g,.07),.003,tau*.6),.5],[env(pb(ph(bruit_(d),180),t=>260+700*Math.exp(-t/.5)),.09,tau*1.3),.55],[env(pb(ph(ph(bruit_(d),380),380),1400),.006,tau*.75),2.2]),.9);
  MAT_SON={TP,r,neuf,pb,ph,bruit_,env,onde,vague_,air,bois,peau,explosion,mix};
  return{
    fusil:[4,()=>{const k=r(.88,1.14);return niveau(mix([env(pb(ph(bruit_(.5),260),t=>500*k+3600*k*Math.exp(-t/.022)),.002,.045),1.5],[env(onde(.2,300*k,120,.02),.002,.04),.55],[env(pb(ph(bruit_(.5),260),1100*k),.02,.12),1.3]),.7)}],
    rafale:[4,()=>{const k=r(.9,1.12);return niveau(mix([env(pb(ph(bruit_(.2),220),t=>450*k+2300*k*Math.exp(-t/.014)),.002,.026),1.4],[env(onde(.14,330*k,190,.014),.002,.03),.45]),.6)}],
    // la salve de la tireuse : un coup sec, une note de bois qui monte de balle en balle ; et le petit cran du viseur qui se pose
    salve:[2,()=>niveau(mix([explosion(1.3,3400,88,.13),1],[bois(146.8,.2),.5,.01],[bois(293.7,.24),.35,.02]),.85)],
    mire:[2,()=>niveau(mix([bois(440,.022),1],[bois(220,.03),.6,.012]),.4)],
    // la mèche du dynamiteur : elle grésille et se rapproche, sans note tenue
    meche:[2,()=>{const d=2.6,x=ph(bruit_(d),900);let e=0;for(let i=0;i<x.length;i++){const t=i/FE;if(Math.random()<.0016)e=r(.5,1);e*=.9988;x[i]*=(.16+e)*(.35+.65*Math.min(1,t/1.8))*Math.min(1,t/.08)*Math.min(1,(d-t)/.25)}return niveau(mix([pb(x,2600),1],[bois(146.8,.12),.35]),.5)}],
    canon:[3,()=>explosion(1.1,3000*r(.9,1.1),74,.2)],
    mortier:[2,()=>niveau(mix([env(onde(.4,240*r(.95,1.05),105,.045),.004,.09),1],[env(pb(bruit_(.4),900),.004,.06),.9]),.6)],
    petit:[3,()=>explosion(1,1900*r(.85,1.15),82,.17)],gros:[3,()=>explosion(1.9,2500*r(.85,1.15),54,.36)],
    siffle:[3,()=>{const d=r(1,1.4),k=r(.85,1.15);return niveau(vague_(mix([air(d,t=>(640-330*t/d)*k,70),1],[pb(ph(bruit_(d),160),t=>620-300*t/d),1.1]),d*.62,d*.36),.36)}],   // un obus passe : de l'air qu'on froisse, aucune note tenue
    lointain:[4,()=>niveau(env(pb(bruit_(2.6),t=>170+330*Math.exp(-t/.3)),.05,r(.45,.7)),.8)],
    tonnerre:[2,()=>{const d=3.6,x=pb(bruit_(d),t=>110+620*Math.exp(-t/.5));let e=0,b=1;for(let i=0;i<x.length;i++){if(i%3200===0)b=r(.25,1);e+=(b-e)*.0006;const t=i/FE;x[i]*=e*Math.min(1,t/.05)*Math.exp(-t/1.1)*Math.min(1,(d-t)/.3)}return niveau(x,.9)}],
    avion:[1,()=>{const d=4.6,x=neuf(d);let p=0,q=0;for(let i=0;i<x.length;i++){const t=i/FE,f=88-16*t/d;p+=f/FE;q+=f*1.011/FE;x[i]=((p%1)+(q%1)-1)*(.75+.25*Math.sin(TP*13*t))*Math.sin(Math.PI*t/d)**1.5}return niveau(pb(x,620),.6)}],
    pelle:[3,()=>niveau(mix([env(pb(ph(bruit_(.22),300),1500*r(.8,1.2)),.03,.045),1],[env(pb(ph(bruit_(.22),200),850),.012,.05),.9,.13]),.5)],
    prend:[2,()=>niveau(mix([bois(293.7,.11),1],[bois(440,.13),.85,.085]),.42)],
    // un son par événement (0.38.0, demande de Jérôme) : la caisse s'ouvre et tinte, l'amélioration monte, l'ordre fait deux pas, l'assaut s'annonce par une corne grave
    caisse:[3,()=>{const k=r(.98,1.02);return niveau(mix([peau(130,.05),.8],[env(pb(ph(bruit_(.2),400),1800),.004,.03),.9,.02],[bois(587.3*k,.1),.8,.1],[bois(880*k,.12),.7,.17],[bois(1174.7*k,.14),.4,.24]),.42)}],
    niveau:[2,()=>niveau(mix([peau(110,.1),.8],[vague_(air(.8,440,60),.3,.45),.3],...[220,293.7,349.2,440].map((f,i)=>[bois(f,.16+i*.03),.8,.05+i*.075])),.46)],
    ordre:[2,()=>niveau(mix([env(pb(ph(bruit_(.2),180),900),.008,.04),1],[bois(196,.05),.5],[env(pb(ph(bruit_(.2),180),1100),.008,.045),.9,.16],[bois(220,.06),.5,.16]),.4)],
    // les événements de carte : l'acier qui monte et se cale, la neige qui craque puis roule, l'eau qui se rue
    tourelle:[1,()=>{const l=[];for(let i=0;i<9;i++)l.push([bois(98+i*4,.03),.4,i*.09]);return niveau(mix(...l,[vague_(pb(ph(bruit_(1),90),420),.3,.3),.8],[peau(62,.2),1.3,.86],[bois(146.8,.12),.7,.87]),.6)}],
    avalanche:[1,()=>niveau(mix([bois(210,.03),.8],[bois(160,.05),.9,.25],[vague_(pb(ph(bruit_(3.6),50),260),1.5,1.3),1.6,.3],[vague_(pb(ph(bruit_(3),300),1300),1.4,1),.4,.7],[peau(55,.4),1.2,1.1]),.7)],
    ecluse:[1,()=>niveau(mix([bois(130,.09),.7],[bois(98,.12),.7,.3],[vague_(pb(ph(bruit_(3.6),160),900),1.1,1.6),1.2,.4],[vague_(air(3,147,40),1.2,1.2),.4,.5]),.62)],
    // 0.41.0 : le foin qui prend, la mèche sous la terre, les étais qui cèdent, le moteur qui s'emballe, la mèche puis le sol qui gonfle, la bourrasque
    meules:[1,()=>{const l=[];for(let i=0;i<16;i++)l.push([bois(r(240,520),r(.006,.016)),r(.15,.4),.25+i*.13+r(0,.08)]);return niveau(mix(...l,[vague_(pb(ph(bruit_(2.8),120),t=>300+620*Math.min(1,t/.7)),.6,1.3),1.3]),.62)}],
    tunnel:[1,()=>{const l=[];for(let i=0;i<6;i++)l.push([peau(74-i*3,.13),.6+i*.12,.3+i*.17]);return niveau(mix([vague_(pb(ph(bruit_(.6),500),1700),.1,.3),.35],...l),.62)}],
    rochers:[1,()=>{const l=[[bois(196,.03),.9],[bois(147,.05),1,.22],[bois(110,.07),1,.48]];for(let i=0;i<9;i++)l.push([peau(r(52,92),r(.1,.2)),r(.5,1),.75+i*.26+r(0,.1)]);return niveau(mix(...l,[vague_(pb(ph(bruit_(3),60),340),1.2,1.3),.9,.6]),.7)}],
    camion:[1,()=>{const d=3.4,x=neuf(d);let p=0;for(let i=0;i<x.length;i++){const t=i/FE,f=34+58*Math.min(1,t/2.4);p+=f/FE;x[i]=(Math.sin(TP*p)+.5*Math.sin(TP*2*p+.6)+.3*Math.sin(TP*3*p))*(.7+.3*Math.sin(TP*p*.5))*Math.min(1,t/.2)*Math.min(1,(d-t)/.5)}return niveau(mix([pb(x,420),1],[vague_(pb(ph(bruit_(d),90),520),1.6,1.2),.5]),.55)}],
    mine:[1,()=>niveau(mix([bois(130,.07),.9],[env(pb(ph(bruit_(1),700),2200),.08,.35),.35,.08],[vague_(pb(ph(bruit_(1.4),28),130),1.1,.2),1.8,.55]),.6)],
    rafales:[1,()=>niveau(mix([vague_(air(4,t=>220+90*Math.sin(t*1.7),50),1.1,2),.7],[vague_(pb(ph(bruit_(4),160),t=>420+380*Math.sin(Math.PI*Math.min(1,t/4))),1,2.2),1]),.62)],
    // 0.44.0 : trois fusées qui montent en froissant l'air ; la corde et la vase qui suce ; la mer qui se retire puis s'abat ; l'air qui se charge ; les grelots de bois ; la chaîne puis le métal qui coule
    fusees:[1,()=>{const l=[];for(let i=0;i<3;i++)l.push([peau(120,.05),.7,i*.45],[vague_(air(1.1,t=>260+300*t,60),.15,.7),.8,i*.45],[env(pb(ph(bruit_(.5),200),1300),.01,.12),.5,1.1+i*.45]);return niveau(mix(...l),.5)}],
    boue:[1,()=>{const l=[];for(let i=0;i<7;i++)l.push([env(pb(bruit_(.2),t=>240+900*t),.03,.04),.8,.1+i*.17+r(0,.06)],[peau(r(70,95),.06),.5,.12+i*.17]);return niveau(mix(...l,[bois(130,.05),.6,1.3]),.55)}],
    maree:[1,()=>niveau(mix([vague_(pb(ph(bruit_(1.4),300),1500),.9,.4),.4],[vague_(pb(ph(bruit_(4.4),50),320),2,2),1.5,.3],[vague_(pb(ph(bruit_(3.4),260),1300),1.6,1.5),.6,1],[peau(52,.4),1,2.4]),.68)],
    foudre:[1,()=>{const l=[];for(let i=0;i<14;i++)l.push([env(pb(ph(bruit_(.05),700),2400),.001,.008),.15+i*.03,i*.045+r(0,.03)]);return niveau(mix(...l,[vague_(pb(bruit_(2.2),150),.5,1.4),1.6]),.6)}],
    traineau:[1,()=>{const l=[],n=[587.3,880,1174.7,880];for(let i=0;i<20;i++)l.push([bois(n[i&3]*r(.995,1.005),.05),(i&1?.45:.8)*(1-i/30),i*.16+(i&1?.02:0)]);return niveau(mix(...l,[vague_(air(3.2,440,50),1,1.8),.25]),.42)}],
    coulee:[1,()=>{const l=[];for(let i=0;i<12;i++)l.push([bois(150+(i&1)*22,.02),.4,i*.13]);return niveau(mix(...l,[peau(58,.25),1.2,1.75],[vague_(pb(ph(bruit_(3.2),90),t=>300+260*Math.min(1,t)),.4,1.8),1.2,2.2]),.64)}],
    // l'infirmière (0.47.0) : un cœur qui bat, puis un accord qui s'ouvre ; le costaud : le sol qui se fend
    secours:[1,()=>{const l=[];[0,.36,.66,.9].forEach((t,i)=>l.push([peau(73+i*6,.16),.8+i*.12,t],[peau(98+i*8,.1),.5,t+.11]));return niveau(mix(...l,[vague_(air(1.9,293.7,24),1.4,.4),.35]),.6)}],
    eclot:[1,()=>{const d=2.4,c=(f,g,t)=>[vague_(mix([air(d-t,f,20),.8],[onde(d-t,f*.985,f,.1),.6]),.1,1.5),g,t];return niveau(mix([peau(73,.3),1.1],c(146.8,1,0),c(220,.8,.06),c(293.7,.6,.12),c(370,.4,.2),[bois(587.3,.14),.3,.05]),.6)}],
    coup:[2,()=>{const l=[];for(let i=0;i<13;i++)l.push([bois(r(110,300),.02),r(.1,.3),.06+r(0,.7)]);return niveau(mix([explosion(2,1500,38,.36),1.3],[env(onde(1.2,120,34,.09),.004,.3),1],[peau(55,.35),1],...l),.95)}],
    // un bouton (0.44.1, demande de Jérôme : minimaliste) : un petit coup de bois, sec et doux
    touche:[3,()=>niveau(bois(293.7*r(.98,1.02),.016),.5)],
    // l'illustration d'une mission arrive (0.44.1, demande de Jérôme) : l'image file, frappe, une corne grave s'ouvre, puis un tambour de marche s'éloigne
    affiche:[1,()=>{const c=(f,g)=>[vague_(mix([air(2.5,f,14),.8],[onde(2.5,f*.985,f,.12),.55]),.12,2),g,.24];return niveau(mix([vague_(pb(ph(bruit_(.34),260),t=>500+3800*t),.26,.06),.7],[peau(62,.3),1.7,.23],[env(pb(bruit_(.5),1500),.003,.09),.8,.23],c(73.4,.62),c(110,.5),c(146.8,.34),...[.95,1.25,1.4,1.55,1.95].map((d,i)=>[peau(i===1||i===2?98:78,.13),.55-i*.07,d])),.62)}],
    // l'obus qui troue l'illustration : le coup, le souffle qui s'ouvre avec l'image, la terre qui retombe
    percee:[1,()=>{const l=[];for(let i=0;i<16;i++)l.push([bois(r(120,340),.018),r(.05,.16),.55+r(0,1.25)]);return niveau(mix([explosion(2.5,3000,46,.42),1.2],[env(onde(1.4,96,37,.12),.012,.28),.8],[vague_(pb(ph(bruit_(1.7),160),t=>2600*Math.exp(-t*1.5)+260),.14,1.3),.75,.12],...l),.92)}],
    // à la trêve : une boule de neige qui s'écrase
    flocon:[1,()=>niveau(mix([peau(120,.07),.9],[env(pb(ph(bruit_(.9),420),t=>2600*Math.exp(-t*5)+500),.004,.13),1.6],[vague_(pb(ph(bruit_(1.1),900),2300),.12,.9),.3,.08]),.55)],
    annonce:[2,()=>{const d=1.3,c=(f,g,s_)=>[vague_(mix([air(d-s_,f,16),.8],[onde(d-s_,f*.98,f,.1),.6]),.18,.7),g,s_];return niveau(mix(c(146.8,1,0),c(110,.9,.3),[peau(65,.22),.6,.3]),.5)}],
    flamme:[3,()=>{const d=2,x=pb(ph(bruit_(d),140),t=>380+520*Math.min(1,t/.25)+140*Math.sin(t*31)+90*Math.sin(t*47));for(let i=0;i<x.length;i++)x[i]*=.8+.2*Math.sin(TP*13*i/FE);return niveau(vague_(x,.12,.5),.6)}],
    arbre:[3,()=>{const l=[];let t=0;for(let i=0;t<1;i++){l.push([bois(r(170,420),r(.008,.022)),.35+.65*t,t]);t+=r(.05,.2)*(1.15-t)}return niveau(mix(...l,[vague_(pb(ph(bruit_(1),500),1900),.75,.2),.5,.35],[peau(58,.2),1.5,1.27],[env(pb(ph(bruit_(.7),350),1500),.02,.16),1.3,1.27]),.62)}],
    vide:[2,()=>niveau(mix([bois(147*r(.97,1.03),.05),1],[bois(131,.04),.6,.07]),.4)],
    alerte:[2,()=>niveau(mix([peau(98,.13),1],[peau(82,.17),.9,.19],[vague_(air(.8,196,26),.12,.6),.16]),.55)],     // un cœur qui bat
    // la vague part : un long souffle de corne de bois, puis une peau, loin. L'assaut suivant : deux peaux seulement. Le héros : trois souffles qui montent
    sifflet:[2,()=>{const d=1.9,h=r(.99,1.01),c=(f,g,m)=>[vague_(mix([air(d,f*h,14),.9],[onde(d,f*.985*h,f*h,.16),.42]),m,d*.6),g];return niveau(mix(c(146.8,1,.35),c(220,.6,.5),c(293.7,.26,.62),[vague_(pb(ph(bruit_(d),240),900),.25,1.2),.5],[peau(73,.24),.7,.5]),.5)}],
    peaux:[3,()=>niveau(mix([peau(92*r(.97,1.03),.14),1],[peau(73,.2),.95,.24]),.55)],
    elan:[2,()=>{const d=1.5,c=(f,g,s_)=>[vague_(mix([air(d-s_,f,20),.8],[onde(d-s_,f*.98,f,.1),.5]),.16,.9),g,s_];return niveau(mix(c(146.8,1,0),c(220,.85,.13),c(349.2,.5,.27),[bois(293.7,.16),.5,.27],[peau(73,.22),.8]),.55)}],
    // boucles d'ambiance : deux longueurs qui ne tombent jamais ensemble
    front:[1,()=>{const x=pb(bruit_(11),420);for(let i=0;i<x.length;i++){const t=i/FE;x[i]*=.6+.25*Math.sin(TP*t/9.7)+.15*Math.sin(TP*t/3.1)}return niveau(boucle(ph(ph(x,130),130),1.5),.42)}],
    pluie:[2,()=>{const n=7,x=pb(ph(bruit_(n),320),1700);for(let k=0;k<n*55;k++){const s=Math.random()*(x.length-900)|0,f=r(500,1500),v=r(.01,.05)*r(.3,1);for(let i=0;i<800;i++){const t=i/FE;x[s+i]+=Math.sin(TP*f*(1+t*4)*t)*v*Math.min(1,i/60)*Math.exp(-t/.006)}}return niveau(boucle(x,1.2),.5)}]
  }})();
