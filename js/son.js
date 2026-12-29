'use strict';
// Joue les sons de synthese.js : panoramique, éloignement, nombre de voix limité, puis un limiteur. Déverrouillé au premier geste.
const volumes={effets:.8,ambiance:.6,musique:.5};let son=true;
const S=(()=>{
  let a,eff,amb,pl,plG,voix=0,faits=0,tLoin=0,pluieV=-1;const pistes={},buf={},der={};
  // la bande-son de l'intro (js/generique.js) : gen est celle qui joue, muette la musique pendant ce temps
  let bande=null,fab=null,gen=null,intro_=0;
  const fabriquer=ms=>{if(bande||typeof bandeSon==='undefined')return true;fab||=bandeSon();const t0=Date.now();do{const q=fab.next();if(q.done){bande=q.value;fab=null;return true}}while(Date.now()-t0<ms);return false};
  const taire=(d=.05)=>{if(!gen)return;const{s,g}=gen;gen=null;try{g.gain.setTargetAtTime(0,a.currentTime,d/3);s.stop(a.currentTime+d*2)}catch(e){}};
  // volume, délai mini entre deux départs (s), variation de hauteur
  const REGLES={fusil:[.34,.05,.1],rafale:[.26,.075,.07],canon:[.62,.06,.08],mortier:[.42,.08,.08],petit:[.6,.05,.12],gros:[.85,.06,.12],siffle:[.11,2.6,.14],tonnerre:[.7,2,.1],avion:[.32,1,.03],pelle:[.32,.06,.1],fil:[.24,.05,.1],prend:[.3,.05,0],caisse:[.36,.08,.02],niveau:[.36,.08,0],ordre:[.32,.08,.05],annonce:[.4,2,.01],tourelle:[.55,1,.02],avalanche:[.85,1,.04],ecluse:[.75,1,.04],meules:[.62,1,.04],tunnel:[.7,1,.04],rochers:[.8,1,.04],camion:[.62,1,.03],mine:[.6,1,.02],rafales:[.7,1,.04],fusees:[.6,1,.04],boue:[.6,1,.02],maree:[.8,1,.04],foudre:[.7,1,.04],traineau:[.55,1,.04],coulee:[.7,1,.03],salve:[.8,.03,.01],mire:[.34,.03,.02],meche:[.5,.5,.02],secours:[.5,.5,.02],eclot:[.6,.5,.02],coup:[.95,.5,.02],touche:[.2,.04,.03],affiche:[.62,.5,0],percee:[.95,.5,.02],flocon:[.6,.5,.02],flamme:[.42,.9,.08],arbre:[.44,.35,.08],vide:[.35,.05,0],alerte:[.34,.25,0],sifflet:[.3,6,.03],peaux:[.36,3,.05],elan:[.36,1,.02]};
  const VOIX=16;
  // On prépare un son par tranche de temps libre, dès le chargement, pour ne rien figer au premier toucher
  const reste=typeof SONS==='undefined'?[]:Object.keys(SONS);
  const preparer=()=>{if(!fabriquer(8))return void setTimeout(preparer,4);if(gen&&intro_)return void setTimeout(preparer,400);const n=reste.shift();if(!n)return;const[k,f]=SONS[n];pistes[n]=Array.from({length:k},f);if(a)charger(n);setTimeout(preparer,12)};
  const charger=n=>{buf[n]=pistes[n].map(x=>{const b=a.createBuffer(1,x.length,FE);b.getChannelData(0).set(x);return b});if(n==='front')boucler(buf.front[0],0,amb,.55);if(n==='pluie'){plG=a.createGain();plG.gain.value=0;plG.connect(amb);boucler(buf.pluie[0],-.6,plG,1);boucler(buf.pluie[1],.6,plG,1);pluieV=-1}};
  const cote=p=>{if(!a.createStereoPanner)return null;const n=a.createStereoPanner();n.pan.value=p;return n};
  const boucler=(b,p,vers,v)=>{const s=a.createBufferSource(),g=a.createGain(),n=cote(p);s.buffer=b;s.loop=true;g.gain.value=v;s.connect(g);n?g.connect(n).connect(vers):g.connect(vers);s.start(0,Math.random()*b.duration)};
  // où est le son par rapport à l'écran : à gauche, à droite, ou hors champ (plus sourd)
  const lieu=(x,y)=>{if(x===undefined||typeof cam==='undefined')return[0,1];const X=(HT-1-y-cam.x)/vw*2-1,Y=(x-cam.y)/vh*2-1,h=Math.max(0,Math.abs(X)-1,Math.abs(Y)-1);return[clamp(X,-1,1)*.65,1/(1+h*1.8)]};
  const joue=(n,x,y,v=1,bus,taux=1)=>{if(!a||!son||!buf[n]||voix>=VOIX)return;const[g0,d,h]=REGLES[n]||[1,0,0],t=a.currentTime;if(t-(der[n]??-9)<d)return;der[n]=t;faits++;
    const[p,l]=lieu(x,y),s=a.createBufferSource(),g=a.createGain(),c=cote(p),b=buf[n];s.buffer=b[Math.random()*b.length|0];s.playbackRate.value=taux*(1+(Math.random()*2-1)*h);g.gain.value=g0*v*l*(1-voix/VOIX*.45);s.connect(g);c?g.connect(c).connect(bus||eff):g.connect(bus||eff);voix++;s.onended=()=>{voix--};s.start()};
  const mou=()=>{try{return !!mission.neige}catch(e){return false}};   // boules de neige : tout est feutré
  const matiereNeuve=()=>{fabriquer(1e9);if(!bande)return true;if(!buf.generique){const b=buf.generique=a.createBuffer(2,bande[0].length,FE);bande.forEach((x,i)=>b.getChannelData(i).set(x))}return false};   // la bande prête à jouer, finie d'urgence si on touche trop tôt
  setTimeout(preparer,60);
  return{
    // l'intro : la bande part à l'instant voulu, et l'image se cale sur elle par heureG(), jamais l'inverse
    generique(t0=0,v=1){taire();if(!a||!son||matiereNeuve())return false;const s=a.createBufferSource(),g=a.createGain();s.buffer=buf.generique;faits++;g.gain.setValueAtTime(0,a.currentTime);g.gain.linearRampToValueAtTime(v,a.currentTime+(t0?.02:.002));s.connect(g).connect(eff);const m=gen={s,g,t:a.currentTime-t0,des:performance.now()};s.onended=()=>{if(gen===m)gen=null};s.start(0,t0);intro_=1;this.vol();return true},
    // null : pas de bande, ou un contexte qui ne démarre pas ; l'image avance alors à sa propre horloge
    heureG(){if(!gen)return null;if(a.state!=='running'){if(performance.now()-gen.des>500){taire();this.finG()}return gen?a.currentTime-gen.t:null}return a.currentTime-gen.t-(a.outputLatency||a.baseLatency||0)},
    finG(){if(!intro_)return;intro_=0;this.vol()},taireG(){taire(.2);this.finG()},
    init(){if(a){if(a.state!=='running')a.resume().catch(()=>{});return}try{a=new(window.AudioContext||webkitAudioContext)()}catch(e){return}
      const lim=a.createDynamicsCompressor(),doux=a.createBiquadFilter(),sortie=a.createGain();lim.threshold.value=-16;lim.knee.value=14;lim.ratio.value=9;lim.attack.value=.004;lim.release.value=.22;doux.type='lowpass';doux.frequency.value=6500;doux.Q.value=.4;sortie.gain.value=.62;
      eff=a.createGain();amb=a.createGain();eff.gain.value=amb.gain.value=0;eff.connect(doux);doux.connect(lim).connect(sortie).connect(a.destination);amb.connect(sortie);for(const n in pistes)charger(n);if(typeof Musique!=='undefined')Musique.brancher(a,a.destination);this.vol()},
    vol(){if(!a)return;const v=son&&!document.hidden?1:0,t=a.currentTime;eff.gain.setTargetAtTime(v*volumes.effets*1.1,t,.04);amb.gain.setTargetAtTime(v*volumes.ambiance*.42,t,.15);if(typeof Musique!=='undefined')Musique.volume(intro_?0:v*volumes.musique)},
    // appelé à chaque pas : la pluie monte et descend sans à-coup, et la canonnade lointaine tonne de temps en temps
    pluie(k){if(!a)return;if(plG&&Math.abs(k-pluieV)>.02){pluieV=k;plG.gain.setTargetAtTime(k<.02?0:.3+k*.4,a.currentTime,.5)}if(a.currentTime>tLoin){if(tLoin)joue('lointain',undefined,0,.35+Math.random()*.6,amb,.75+Math.random()*.5);tLoin=a.currentTime+2+Math.random()*6}},
    boum(R,x,y){if(mou())return joue('pelle',x,y,.9,undefined,.7);joue(R<10.5?'petit':'gros',x,y,clamp(.45+R/26,.5,1))},fusil:(x,y)=>joue(mou()?'pelle':'fusil',x,y,mou()?.4:1),balle:(x,y)=>joue(mou()?'pelle':'rafale',x,y,mou()?.3:1),canon:(x,y)=>joue(mou()?'pelle':'canon',x,y),fusee:(x,y)=>joue(mou()?'pelle':'mortier',x,y),siffle:(x,y)=>{if(!mou())joue('siffle',x,y)},
    tonnerre:()=>joue('tonnerre'),avion:()=>joue('avion'),pelle:()=>joue('pelle'),prend:()=>joue('prend'),vide:()=>joue('vide'),alerte:()=>joue('alerte'),sifflet:()=>joue('sifflet'),caisse:()=>joue('caisse'),niveau:()=>joue('niveau'),ordre:()=>joue('ordre'),salve:(x,y,i)=>joue(mou()?'pelle':'salve',x,y,1,undefined,[1,1.06,1.122,1.189,1.26,1.335,1.414,1.498,1.587][(i-1)%9]),mire:(x,y,i)=>joue('mire',x,y,1,undefined,1+i*.05),meche:(x,y)=>joue(mou()?'pelle':'meche',x,y),secours:(x,y)=>joue('secours'),eclot:(x,y)=>joue('eclot'),coup:(x,y)=>joue('coup',x,y),touche:()=>joue('touche'),faits:()=>faits,annonce:()=>joue('annonce'),affiche:v=>joue('affiche',undefined,0,v),percee:neige=>joue(neige?'flocon':'percee'),evenement:(n,x,y)=>joue(n,x,y),flamme:(x,y)=>joue(mou()?'pelle':'flamme',x,y),arbre:(x,y)=>joue('arbre',x,y),peaux:()=>joue('peaux'),elan:()=>joue('elan')}})();
