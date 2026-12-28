'use strict';
// La musique : ambient électronique, profonde et minimale (demande de Jérôme). Aucun fichier : des oscillateurs, un écho et une réverbération, joués au fil de l'eau, jamais deux fois pareil.
// Quatre humeurs, le même tempo et les mêmes accords : on passe de l'une à l'autre en ouvrant des pistes, sans coupure.
//   calme (menus, carte) : nappe et perles. attente (préparation) : une basse qui respire. vague : pulsation sourde, accords en écho. alerte (dernière vague, ou presque plus de cœurs) : le filtre s'ouvre. neige : boîte à musique.
// Cinq morceaux (0.38.0, demande de Jérôme : du changement) : même instrument, même ton de ré, un caractère chacun. Ils se relaient tous les MOR.dure mesures, et chaque bataille commence par le suivant.
// Hasard : Math.random, comme tout le son. La simulation n'en sait rien.
const HUMEURS={calme:{nappe:.9,perles:.8,chant:.9,basse:0,pouls:0,echo_:.25,tic:0,f:620},attente:{nappe:.8,perles:.6,chant:.85,basse:.55,pouls:0,echo_:.4,tic:.3,f:760},vague:{nappe:.55,perles:.3,chant:.7,basse:.85,pouls:.85,echo_:.8,tic:.7,f:900},alerte:{nappe:.6,perles:.2,chant:.55,basse:1,pouls:1,echo_:1,tic:1,f:1500},neige:{nappe:.7,perles:1.2,chant:.8,basse:.2,pouls:0,echo_:0,tic:0,f:900}};
// Un morceau : bpm, pas par mesure, mesures par accord, accords (basse, notes de la nappe en demi-tons au-dessus du ré grave), gamme et densité des perles, puis les pas où jouent basse, pouls, tic et accords en écho.
// chant : des phrases [pas, note, durée en pas] ; arpege : les pas d'un accord égrené ; cloches : trois notes qui descendent
const MORCEAUX={
 veille:{nom:'Veille',bpm:96,pas:16,tenue:4,acc:[[0,[12,19,22,26,29]],[-5,[12,19,24,26,31]],[-4,[15,20,24,27,31]],[-7,[14,17,21,24,29]]],gamme:[0,3,5,7,10,12,15,17,19,22],perles:[.34,.1],basse:(k,m)=>k===0||k===6&&m%2||k===10&&m%4!==3,pouls:k=>k%4===0,tic:k=>k%4===2,coup:(k,m)=>k===3&&m%2===0||k===11&&m%4===3},
 lettre:{nom:'La lettre',bpm:84,pas:16,tenue:2,acc:[[0,[12,19,22,27]],[-4,[8,15,20,24]],[3,[10,15,19,26]],[-2,[10,17,22,26]]],gamme:[0,3,7,10,12,15,19],perles:[.12,.03],basse:(k,m)=>k===0||k===10&&m%2,pouls:k=>k===0||k===8,tic:k=>k%8===4,coup:(k,m)=>k===6&&m%4===1,
  chant:[[[0,31,7],[8,29,4],[12,27,4],[16,26,6],[22,24,10],[32,27,6],[38,29,2],[40,31,8],[48,32,8],[56,31,8],[64,34,7],[72,31,4],[76,27,4],[80,29,14],[96,29,6],[102,26,4],[106,22,6],[112,26,14]],[[0,24,4],[4,27,4],[8,31,10],[20,29,4],[24,27,6],[32,32,8],[40,31,4],[44,27,4],[48,24,12],[64,27,4],[68,31,4],[72,34,8],[80,36,6],[86,34,10],[96,29,4],[100,31,4],[104,29,8],[112,24,16]],[[0,31,14],[24,29,6],[32,27,14],[64,34,14],[88,31,6],[96,29,14],[120,26,8]]]},
 brouillard:{nom:'Brouillard',bpm:76,pas:16,tenue:8,acc:[[0,[12,19,24]],[-2,[10,17,24]]],gamme:[0,7,12,19],perles:[.13,.02],doux:1,fort:2,basse:(k,m)=>k===0&&m%2===0,pouls:(k,m)=>k===0&&m%2===0||k===14&&m%4===3,tic:(k,m)=>k===8&&m%2===1,coup:()=>false},
 convoi:{nom:'Le convoi',bpm:104,pas:16,tenue:4,acc:[[0,[12,15,19,22]],[-7,[17,20,24,27]],[-4,[15,20,24,27]],[-5,[19,24,26,29]]],gamme:[0,3,5,7,10,12],perles:[.1,.02],basse:k=>k===0||k===6||k===12,pouls:k=>k===0||k===6||k===12,tic:k=>k%4===2,coup:(k,m)=>k===8&&m%4===2,arpege:[0,3,6,8,11,14]},
 neige:{nom:'Première neige',bpm:66,pas:12,tenue:4,acc:[[3,[15,19,22,26]],[-4,[8,15,19,24]],[0,[12,15,19,26]],[-7,[17,22,24,27]]],gamme:[0,3,7,10,14],perles:[.14,.04],doux:1,fort:1.15,basse:k=>k===0||k===7,pouls:k=>k===0||k===6,tic:k=>k===3||k===9,coup:(k,m)=>k===10&&m%4===3,cloches:1}};
const MOR={dure:40,ordre:['veille','lettre','convoi','brouillard','neige']};
const Musique=(()=>{
  let M_=MORCEAUX.veille,D16=60/M_.bpm/4,suivant_=null;
  const hz=n=>73.416*2**(n/12),al=(x,y)=>x+(y-x)*Math.random();
  let a=null,sortie,pistes={},filtre,echo,salle,pas=0,quand=0,humeur='calme',motif=[],minuterie=0;
  const gain=(v,vers)=>{const g=a.createGain();g.gain.value=v;if(vers)g.connect(vers);return g};
  const osc=(type,f,t,fin,vers,desac=0)=>{const o=a.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=desac;o.connect(vers);o.start(t);o.stop(fin);return o};
  const enveloppe=(vers,t,v,att,tenue,chute)=>{const g=gain(0,vers);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setValueAtTime(v,t+att+tenue);g.gain.exponentialRampToValueAtTime(.0001,t+att+tenue+chute);return g};
  const cote=(p,vers)=>{if(!a.createStereoPanner)return vers;const n=a.createStereoPanner();n.pan.value=p;n.connect(vers);return n};
  function piece(){const n=a.sampleRate*2.6|0,b=a.createBuffer(2,n,a.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const q=i/n;l+=(Math.random()*2-1-l)*(.32*(1-q)**2+.03);d[i]=l*(1-q)**2.6}}return b}   // une grande pièce sourde
  function nappe(t,acc){const d=M_.tenue*M_.pas*D16;acc[1].forEach((n,i)=>{const e=enveloppe(cote((i%2?1:-1)*(.15+i*.13),pistes.nappe),t,(.05-i*.005)*(M_.fort||1),d*.34,d*.4,d*.62);for(const k of[-6,5])osc(i<2||M_.doux?'triangle':'sawtooth',hz(n),t,t+d*1.4,e,k+al(-2,2))})}
  function basse(t,n,v,l){const e=enveloppe(pistes.basse,t,.24*v,.02,l*.4,l);osc('sine',hz(n-12),t,t+l*1.5+.1,e);const h=enveloppe(pistes.basse,t,.085*v,.01,l*.15,l*.7);osc('triangle',hz(n),t,t+l+.1,h)}   // l'octave du dessus : un téléphone ne rend pas le grave
  function pouls(t,v){const e=enveloppe(pistes.pouls,t,.42*v,.003,.02,.24),o=osc('sine',125,t,t+.4,e);o.frequency.setValueAtTime(125,t);o.frequency.exponentialRampToValueAtTime(46,t+.075)}
  function tic(t,v,p){const e=enveloppe(cote(p,pistes.tic),t,.022*v,.001,.002,.035);osc('triangle',al(3800,4600),t,t+.06,e)}
  function coup(t,acc,v){const f=a.createBiquadFilter();f.type='lowpass';f.Q.value=3;f.frequency.setValueAtTime(1300,t);f.frequency.exponentialRampToValueAtTime(260,t+.22);f.connect(pistes.echo_);const e=enveloppe(f,t,.06*v,.004,.03,.2);for(const n of acc[1].slice(1,4))osc('sawtooth',hz(n),t,t+.32,e,al(-5,5))}
  function perle(t,n,v){const l=al(1.2,2.6),e=enveloppe(cote(al(-.7,.7),pistes.perles),t,.055*v*(M_.fort||1)**.6,.006,.02,l),o=osc('sine',hz(n),t,t+l+.1,e),m=enveloppe(o.frequency,t,hz(n)*.8,.002,0,.16);osc('sine',hz(n)*3.01,t,t+.3,m);if(Math.random()<.35)osc('sine',hz(n+12),t,t+l+.1,gain(.18,e))}
  // la voix du morceau mélodique : une flûte de verre, qui tremble à peine et glisse dans la note
  function chanter(t,n,v,l){const e=enveloppe(cote(al(-.15,.15),pistes.chant),t,.062*v,.07,l*.55,l*.9+.5),a_=osc('sine',hz(n)*.985,t,t+l*1.5+.8,e),b=osc('triangle',hz(n),t,t+l*1.5+.8,gain(.22,e)),w=gain(0);a_.frequency.setValueAtTime(hz(n)*.985,t);a_.frequency.linearRampToValueAtTime(hz(n),t+.09);w.gain.setValueAtTime(0,t);w.gain.linearRampToValueAtTime(hz(n)*.006,t+Math.max(.3,l*.7));osc('sine',4.6,t,t+l*1.5+.8,w);w.connect(a_.frequency);w.connect(b.frequency)}
  function goutte(t,n,v,p){const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=1100;f.connect(cote(p,pistes.chant));const e=enveloppe(f,t,.05*v,.005,.02,.26);osc('triangle',hz(n),t,t+.36,e);osc('sine',hz(n+12),t,t+.3,gain(.25,e))}
  let phrase=null;
  const semer=()=>{motif=Array.from({length:16},(_,i)=>Math.random()<(i%4===2?M_.perles[0]:M_.perles[1])?M_.gamme[Math.random()*M_.gamme.length|0]:null)};
  function changer(){const l=MOR.ordre;M_=MORCEAUX[suivant_||l[(l.findIndex(k=>MORCEAUX[k]===M_)+1)%l.length]];suivant_=null;D16=60/M_.bpm/4;pas=0;motif=[];phrase=null;echo.delayTime.setTargetAtTime(D16*3,quand,.3)}
  function jouer(t){const P=M_.pas,H=HUMEURS[humeur],vite=humeur==='alerte';let n=pas,m=n/P|0,k=n%P;
    if(k===0&&m&&(suivant_&&m%4===0||m>=MOR.dure&&m%M_.tenue===0)){changer();return jouer(t)}
    const acc=M_.acc[(m/M_.tenue|0)%M_.acc.length];pas++;
    if(k===0&&m%M_.tenue===0)nappe(t,acc);if(k===0&&m%8===0||!motif.length)semer();else if(k===0&&Math.random()<.3)motif[Math.random()*P|0]=Math.random()<M_.perles[0]*1.2?M_.gamme[Math.random()*M_.gamme.length|0]:null;   // le motif change une note à la fois
    if(H.basse&&(M_.basse(k,m)||vite&&k%4===2))basse(t,acc[0],k?.7:1,k?.34:.8);
    if(H.pouls&&(M_.pouls(k,m)||vite&&P===16&&k%8===0))pouls(t,k?.86:1);if(H.tic&&(M_.tic(k,m)||!M_.doux&&Math.random()<.09))tic(t+al(0,.012),M_.tic(k,m)?1:.5,k%8===2?-.35:.35);
    if(H.echo_&&M_.coup(k,m))coup(t,acc,1);
    if(motif[k]!=null&&(m%4<3||Math.random()<.5))perle(t+al(0,.02),motif[k]+24+(humeur==='neige'?12:0),al(.5,1));
    if(M_.chant){if(n%128===0||!phrase){const v=(n/128|0)%4;phrase=v===3?M_.chant[2]:M_.chant[v%2]}for(const[p,note,l]of phrase)if(p===n%128)chanter(t+al(0,.015),note,al(.8,1),l*D16)}   // couplet, réponse, couplet, puis une phrase qui respire
    if(M_.arpege){const i=M_.arpege.indexOf(k);if(i>=0&&m%8<7)goutte(t,acc[1][[0,2,1,3,2,1][i]]+12+(m%4===3&&i>3?12:0),i%3?.7:1,i%2?.4:-.4)}
    if(M_.cloches&&m%2===0){const i=[0,2,4,9].indexOf(k);if(i>=0)perle(t,acc[1][[3,2,1,2][i]]+24,i?.85:1.1)}}
  return{
    brancher(ctx,vers){if(a)return;a=ctx;sortie=gain(0,vers);salle=a.createConvolver();salle.buffer=piece();salle.connect(gain(.9,sortie));
      echo=a.createDelay(2);echo.delayTime.value=D16*3;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;const retour=gain(.52,echo);echo.connect(f);f.connect(retour);f.connect(gain(.55,sortie));f.connect(gain(.25,salle));
      filtre=a.createBiquadFilter();filtre.type='lowpass';filtre.Q.value=.8;filtre.frequency.value=600;filtre.connect(sortie);filtre.connect(gain(.5,salle));const lent=a.createOscillator();lent.frequency.value=.043;lent.connect(gain(170,filtre.frequency));lent.start();
      for(const k of['nappe','perles','chant','basse','pouls','echo_','tic'])pistes[k]=gain(HUMEURS[humeur][k]);pistes.nappe.connect(filtre);pistes.basse.connect(sortie);pistes.pouls.connect(sortie);pistes.tic.connect(sortie);pistes.tic.connect(gain(.3,salle));pistes.echo_.connect(gain(.5,sortie));pistes.echo_.connect(echo);pistes.chant.connect(gain(.62,sortie));pistes.chant.connect(gain(.3,echo));pistes.chant.connect(gain(.5,salle));pistes.perles.connect(gain(.5,sortie));pistes.perles.connect(gain(.6,echo));pistes.perles.connect(gain(.5,salle));
      quand=a.currentTime+.15;this.humeur(humeur,1);if(typeof setInterval==='function')minuterie=setInterval(()=>{if(!document.hidden&&a.state==='running')this.avancer(a.currentTime+.7)},180)},
    // prépare les notes jusqu'à l'instant donné ; après une absence, on reprend au présent sans rattraper
    avancer(jusque){if(!a)return;if(quand<a.currentTime){const n=Math.ceil((a.currentTime+.05-quand)/D16);quand+=n*D16;pas+=n}while(quand<jusque){jouer(quand);quand+=D16}},
    // le morceau suivant commence au prochain accord ; sans nom, c'est celui d'après dans la ronde
    morceau(k){const l=MOR.ordre;suivant_=MORCEAUX[k]?k:l[(l.findIndex(q=>MORCEAUX[q]===M_)+1)%l.length];if(!a){M_=MORCEAUX[suivant_];D16=60/M_.bpm/4;suivant_=null}},
    humeur(h,sec_){if(!HUMEURS[h]||h===humeur&&!sec_)return;humeur=h;if(!a)return;const t=a.currentTime,H=HUMEURS[h];for(const k in pistes)pistes[k].gain.setTargetAtTime(H[k],t,sec_?.01:1.6);filtre.frequency.setTargetAtTime(H.f,t,2.5)},
    volume(v){if(a)sortie.gain.setTargetAtTime(v*.62,a.currentTime,.4)}}})();
