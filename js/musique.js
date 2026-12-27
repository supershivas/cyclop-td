'use strict';
// La musique : ambient électronique, profonde et minimale (demande de Jérôme). Aucun fichier : des oscillateurs, un écho et une réverbération, joués au fil de l'eau, jamais deux fois pareil.
// Quatre humeurs, le même tempo et les mêmes accords : on passe de l'une à l'autre en ouvrant des pistes, sans coupure.
//   calme (menus, carte) : nappe et perles. attente (préparation) : une basse qui respire. vague : pulsation sourde, accords en écho. alerte (dernière vague, ou presque plus de cœurs) : le filtre s'ouvre. neige : boîte à musique.
// Hasard : Math.random, comme tout le son. La simulation n'en sait rien.
const HUMEURS={calme:{nappe:.9,perles:.8,basse:0,pouls:0,echo_:.25,tic:0,f:620},attente:{nappe:.8,perles:.6,basse:.55,pouls:0,echo_:.4,tic:.3,f:760},vague:{nappe:.55,perles:.3,basse:.85,pouls:.85,echo_:.8,tic:.7,f:900},alerte:{nappe:.6,perles:.2,basse:1,pouls:1,echo_:1,tic:1,f:1500},neige:{nappe:.7,perles:1.2,basse:.2,pouls:0,echo_:0,tic:0,f:900}};
const Musique=(()=>{
  const BPM=96,D16=60/BPM/4,MESURES=4;                                 // un accord dure quatre mesures, soit dix secondes
  // demi-tons au-dessus du ré grave : basse, puis les notes de la nappe. Rien ne se résout vraiment : la tension reste douce
  const ACCORDS=[[0,[12,19,22,26,29]],[-5,[12,19,24,26,31]],[-4,[15,20,24,27,31]],[-7,[14,17,21,24,29]]],GAMME=[0,3,5,7,10,12,15,17,19,22];
  const hz=n=>73.416*2**(n/12),al=(x,y)=>x+(y-x)*Math.random();
  let a=null,sortie,pistes={},filtre,echo,salle,pas=0,quand=0,humeur='calme',motif=[],minuterie=0;
  const gain=(v,vers)=>{const g=a.createGain();g.gain.value=v;if(vers)g.connect(vers);return g};
  const osc=(type,f,t,fin,vers,desac=0)=>{const o=a.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=desac;o.connect(vers);o.start(t);o.stop(fin);return o};
  const enveloppe=(vers,t,v,att,tenue,chute)=>{const g=gain(0,vers);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setValueAtTime(v,t+att+tenue);g.gain.exponentialRampToValueAtTime(.0001,t+att+tenue+chute);return g};
  const cote=(p,vers)=>{if(!a.createStereoPanner)return vers;const n=a.createStereoPanner();n.pan.value=p;n.connect(vers);return n};
  function piece(){const n=a.sampleRate*2.6|0,b=a.createBuffer(2,n,a.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const q=i/n;l+=(Math.random()*2-1-l)*(.32*(1-q)**2+.03);d[i]=l*(1-q)**2.6}}return b}   // une grande pièce sourde
  function nappe(t,acc){const d=MESURES*16*D16;acc[1].forEach((n,i)=>{const e=enveloppe(cote((i%2?1:-1)*(.15+i*.13),pistes.nappe),t,.05-i*.005,d*.34,d*.4,d*.62);for(const k of[-6,5])osc(i<2?'triangle':'sawtooth',hz(n),t,t+d*1.4,e,k+al(-2,2))})}
  function basse(t,n,v,l){const e=enveloppe(pistes.basse,t,.24*v,.02,l*.4,l);osc('sine',hz(n-12),t,t+l*1.5+.1,e);const h=enveloppe(pistes.basse,t,.085*v,.01,l*.15,l*.7);osc('triangle',hz(n),t,t+l+.1,h)}   // l'octave du dessus : un téléphone ne rend pas le grave
  function pouls(t,v){const e=enveloppe(pistes.pouls,t,.42*v,.003,.02,.24),o=osc('sine',125,t,t+.4,e);o.frequency.setValueAtTime(125,t);o.frequency.exponentialRampToValueAtTime(46,t+.075)}
  function tic(t,v,p){const e=enveloppe(cote(p,pistes.tic),t,.022*v,.001,.002,.035);osc('triangle',al(3800,4600),t,t+.06,e)}
  function coup(t,acc,v){const f=a.createBiquadFilter();f.type='lowpass';f.Q.value=3;f.frequency.setValueAtTime(1300,t);f.frequency.exponentialRampToValueAtTime(260,t+.22);f.connect(pistes.echo_);const e=enveloppe(f,t,.06*v,.004,.03,.2);for(const n of acc[1].slice(1,4))osc('sawtooth',hz(n),t,t+.32,e,al(-5,5))}
  function perle(t,n,v){const l=al(1.2,2.6),e=enveloppe(cote(al(-.7,.7),pistes.perles),t,.055*v,.006,.02,l),o=osc('sine',hz(n),t,t+l+.1,e),m=enveloppe(o.frequency,t,hz(n)*.8,.002,0,.16);osc('sine',hz(n)*3.01,t,t+.3,m);if(Math.random()<.35)osc('sine',hz(n+12),t,t+l+.1,gain(.18,e))}
  const semer=()=>{motif=Array.from({length:16},(_,i)=>Math.random()<(i%4===2?.34:.1)?GAMME[Math.random()*GAMME.length|0]:null)};
  function jouer(n,t){const m=n/16|0,k=n%16,acc=ACCORDS[(m/MESURES|0)%ACCORDS.length],H=HUMEURS[humeur];
    if(n%(16*MESURES)===0)nappe(t,acc);if(n%(16*8)===0||!motif.length)semer();else if(k===0&&Math.random()<.3)motif[Math.random()*16|0]=Math.random()<.4?GAMME[Math.random()*GAMME.length|0]:null;   // le motif change une note à la fois
    if(H.basse&&(k===0||k===6&&m%2||k===10&&m%4!==3||humeur==='alerte'&&k%4===2))basse(t,acc[0],k?.7:1,k?.34:.8);
    if(H.pouls&&k%4===0)pouls(t,k?.86:1);if(H.tic&&(k%4===2||Math.random()<.09))tic(t+al(0,.012),k%4===2?1:.5,k%8===2?-.35:.35);
    if(H.echo_&&(k===3&&m%2===0||k===11&&m%4===3))coup(t,acc,1);
    if(motif[k]!==null&&(m%4<3||Math.random()<.5))perle(t+al(0,.02),motif[k]+24+(humeur==='neige'?12:0),al(.5,1))}
  return{
    brancher(ctx,vers){if(a)return;a=ctx;sortie=gain(0,vers);salle=a.createConvolver();salle.buffer=piece();salle.connect(gain(.9,sortie));
      echo=a.createDelay(2);echo.delayTime.value=D16*3;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;const retour=gain(.52,echo);echo.connect(f);f.connect(retour);f.connect(gain(.55,sortie));f.connect(gain(.25,salle));
      filtre=a.createBiquadFilter();filtre.type='lowpass';filtre.Q.value=.8;filtre.frequency.value=600;filtre.connect(sortie);filtre.connect(gain(.5,salle));const lent=a.createOscillator();lent.frequency.value=.043;lent.connect(gain(170,filtre.frequency));lent.start();
      for(const k of['nappe','perles','basse','pouls','echo_','tic'])pistes[k]=gain(HUMEURS[humeur][k]);pistes.nappe.connect(filtre);pistes.basse.connect(sortie);pistes.pouls.connect(sortie);pistes.tic.connect(sortie);pistes.tic.connect(gain(.3,salle));pistes.echo_.connect(gain(.5,sortie));pistes.echo_.connect(echo);pistes.perles.connect(gain(.5,sortie));pistes.perles.connect(gain(.6,echo));pistes.perles.connect(gain(.5,salle));
      quand=a.currentTime+.15;this.humeur(humeur,1);if(typeof setInterval==='function')minuterie=setInterval(()=>{if(!document.hidden&&a.state==='running')this.avancer(a.currentTime+.7)},180)},
    // prépare les notes jusqu'à l'instant donné ; après une absence, on reprend au présent sans rattraper
    avancer(jusque){if(!a)return;if(quand<a.currentTime){const n=Math.ceil((a.currentTime+.05-quand)/D16);quand+=n*D16;pas+=n}while(quand<jusque){jouer(pas++,quand);quand+=D16}},
    humeur(h,sec_){if(!HUMEURS[h]||h===humeur&&!sec_)return;humeur=h;if(!a)return;const t=a.currentTime,H=HUMEURS[h];for(const k in pistes)pistes[k].gain.setTargetAtTime(H[k],t,sec_?.01:1.6);filtre.frequency.setTargetAtTime(H.f,t,2.5)},
    volume(v){if(a)sortie.gain.setTargetAtTime(v*.62,a.currentTime,.4)}}})();
