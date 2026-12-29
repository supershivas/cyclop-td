import { readdirSync, readFileSync } from 'node:fs';
import { creerMonde } from '../outils/monde-node.mjs';
const m = creerMonde(), f = c => m.faire(c), json = c => JSON.parse(f(`JSON.stringify(${c})`));
group('règles pures');
test('l’armure ne rend jamais invulnérable', () => assert.ok(f('degatsRecus(2.3,2.6)') > 0));
test('démonter ne rapporte jamais plus que le prix payé', () => assert.ok(f("Object.keys(DEFENSES).every(id=>[0,1,2].every(n=>valeurReprise(id,n,1)<investi(id,n)))")));
test('chaque niveau tire plus fort et plus loin', () => assert.ok(f("['tirailleurs','mitrailleuse','canon','crapouillot'].every(id=>statsDef(id,1).deg>statsDef(id,0).deg&&statsDef(id,2).r>statsDef(id,1).r)")));
test('un ennemi éclairé se voit de plus loin la nuit', () => assert.ok(f('porteeVue(100,1,true)>porteeVue(100,1,false)')));
test('trois étoiles demandent presque tout le moral', () => { assert.equal(f('etoiles(MORAL)'), 3); assert.equal(f('etoiles(1)'), 1); assert.equal(f('etoiles(0)'), 0); });
test('le budget des vagues monte toujours', () => assert.ok(f('Array.from({length:NB_VAGUES-1},(_,i)=>budget(i+2,1)>budget(i+1,1)).every(Boolean)')));
group('données');
test('chaque front cite des défenses, des ennemis et des événements qui existent', () => assert.ok(f('Object.values(FRONTS).every(f=>f.troupe.every(t=>ENNEMIS[t[0]])&&f.ev.every(e=>EVS[e[1]]))')));
const ICO = readFileSync(new URL('../data/intro.js', import.meta.url), 'utf8'), icoOk = n => ICO.includes(`"${n}":[`) || f(`!!ATLAS.frames['${n}']`);
const DEB = new Function(readFileSync(new URL('../js/debout-atlas.js', import.meta.url), 'utf8').replace("'use strict';", '') + ';return DEBOUT')().frames;
test('chaque sprite cité existe', () => assert.ok(json('Object.values(ENNEMIS).map(e=>[e.sprite,!!ATLAS.frames[e.sprite]])').every(([n, a]) => a || DEB[n]) && f('Object.values(DEFENSES).every(d=>!d.arme||ATLAS.frames[d.arme])')));
group('champ de bataille');
for (const id of ['ardennes', 'ypres', 'vosges', 'somme', 'verdun', 'passchendaele']) test(`${id} : on peut toujours atteindre la tranchée`, () => { f(`nouvellePartie('${id}',5)`); assert.ok(f('Array.from({length:12},(_,i)=>trajet(20+i*34,40,fluxP)).every(t=>t[t.length-1]>YF-24)')); });
test('même graine, même bataille', () => { const jouer = () => { f("nouvellePartie('somme',42);poser('tirailleurs',344,700);lancerVague();for(let i=0;i<1500;i++)tick(1/60)"); return json('[moral,argent,ennemis.map(e=>[e.x,e.y,e.pv])]'); }; assert.deepEqual(jouer(), jouer()); });
test('un ordre impossible dit pourquoi', () => { f("nouvellePartie('somme',42)"); assert.match(f("refus('canon',344,90)"), /ligne ennemie/); assert.match(f(`refus('canon',344,YF+5)`), /tranchée/); assert.match(f("argent=0;refus('canon',344,700)"), /manque/); });
test('un mur cache la cible', () => { f("nouvellePartie('somme',9);H.fill(0);M.fill(0);feuil.fill(0)"); assert.equal(f('vue(344,700,1.8,344,600,1.5)'), true); f('mur(324,640,40,12,[])'); assert.equal(f('vue(344,700,1.8,344,600,1.5)'), false); });
group('sauvegarde');
test('reprendre redonne la même bataille', () => { f("nouvellePartie('verdun',3);poser('tirailleurs',344,700);argent=321;moral=12;vague=4;compte=20"); f('var copie=structuredClone_(etatPartie())'.replace('structuredClone_', '(o=>({...o,H:o.H.slice(),M:o.M.slice(),N:o.N.slice(),wat:o.wat.slice(),mud:o.mud.slice(),defs:o.defs}))')); f("nouvellePartie('somme',8)"); assert.equal(f('restaurer(copie)'), true); assert.deepEqual(json('[front,argent,moral,vague,defs.length,phase]'), ['verdun', 321, 12, 4, 1, 'prep']); });
test('caisses bonus : une de temps en temps, à toucher, et sauvées', () => {
  f("nouvellePartie('meuse',7,[],3)"); f("for(let i=0;i<colisTous()*4;i++)lacherColis({x:X0+60+i,y:400})"); assert.equal(f('colis.length'), 4); assert.equal(f('colis[3].c'), 1);
  const a0 = f('argent'); assert.ok(f('ramasser(colisSous(colis[0].x+5,colis[0].y))')); assert.equal(f('argent'), a0 + f('colis[0].v')); assert.equal(f('ramasser(colis[0])'), false);
  f('moral=moralMax-2;ramasser(colis[3])'); assert.equal(f('moral'), f('moralMax-1')); assert.equal(f('etatPartie().colis.length'), 2);
  f('for(let i=0;i<COLIS.duree*30+60;i++)tick(1/30)'); assert.equal(f('colis.length'), 0);
  f("nouvellePartie('lisiere',7,[],0);for(let i=0;i<40;i++)lacherColis({x:X0+60,y:400})"); assert.equal(f('colis.length'), 0, 'pas de caisse pendant le tuto');
});
test('une sauvegarde abîmée est refusée', () => assert.equal(f('restaurer({v:1,front:"lune"})'), false));
test('un trou d’obus grandit quand on retire dessus, de moins en moins, et se sauve', () => {
  f("nouvellePartie('somme',5);trous_=[]"); const L = []; for (let i = 0; i < 10; i++) { f('bombarder(X0+200,500,11)'); L.push(f('trous_[trous_.length-1].R')); }
  assert.equal(f('trous_.length'), 1); assert.ok(L[1] > L[0] * 1.2, 'le deuxième élargit'); assert.ok(L[9] - L[8] < L[1] - L[0], 'puis de moins en moins'); assert.ok(L[9] <= f('TROU.max'));
  f("nouvellePartie('somme',5);trous_=[];for(let k=0;k<H.length;k++)H[k]=.3;bombarder(X0+200,500,12);var cloison_=hAt(X0+212,500);bombarder(X0+224,500,12)"); assert.equal(f('trous_.length'), 2); assert.ok(f('hAt(X0+212,500)') < f('cloison_') - .15, 'la cloison entre deux trous voisins s’effondre');
  f("trous_.splice(0);bombarder(X0+200,500,11)");
  f('bombarder(X0+300,500,11)'); assert.equal(f('trous_.length'), 2, 'un tir éloigné creuse son propre trou'); assert.equal(f('etatPartie().trous_.length'), 2);
});
group('campagne');
test('toutes les missions se rejoignent depuis la première', () => assert.ok(f("(()=>{const v=new Set([PREMIERE]);let n=0;while(v.size>n){n=v.size;for(const m of[...v])MISSIONS[m].suites.forEach(s=>v.add(s))}return v.size===Object.keys(MISSIONS).length})()")));
test('front, type et icônes de chaque mission existent', () => assert.ok(f('Object.values(MISSIONS).every(m=>FRONTS[m.front]&&TYPES[m.type]&&ATLAS.frames[TYPES[m.type].ic])&&Object.values(COMPETENCES).every(c=>ARBRES[c.arbre]&&(c.apres||[]).every(a=>COMPETENCES[a]))')));
test('expérience : elle avance à chaque ennemi, le total d’une victoire ne change pas, et un niveau compte tout de suite', () => {
  f("nouvellePartie('meuse',5,[],99,'normal',{},{id:'capitaine',niv:1,xp:28})"); egal(f('partXp()').toFixed(2), '0.93');
  const total = f(`(()=>{for(let v=0;v<mission.vagues;v++){hero.reste=xpVague(mission.vagues,mission.av);hero.pas=hero.reste/7;for(let i=0;i<9;i++)gagnerXp(Math.min(hero.reste,hero.pas));gagnerXp(hero.reste)}return hero.gain})()`);
  egal(Math.round(total), f('12+mission.av')); egal(f('hero.niv'), 2); vrai(f('hero.monte>=0'));
  const p = json('etatPartie().hero'); egal(p.monte, -99); egal(Math.round(p.gain), Math.round(total));
  f("restaurer({...etatPartie(),hero:{id:'capitaine',niv:3,t:0,blesse:0}})"); egal(f('hero.gain'), 0); egal(f('hero.xp'), 90);
});
test('chaque nouveauté a sa grande carte : une scène, et une phrase courte qui dit comment s’en servir', () => {
  const js = readFileSync(new URL('../js/demos.js', import.meta.url), 'utf8'), scene = k => new RegExp(`^ ${k}:\\[`, 'm').test(js);
  for (const d of json('DEBLOCAGES.filter(d=>d.id!=="tirailleurs")')) { vrai(scene(d.id), d.id); vrai(d.geste && d.geste.split(' ').length <= 11, d.id + ' geste'); }
  for (const h of json('Object.keys(HEROS)')) vrai(scene(h), h);
  for (const d of json("Object.getOwnPropertyNames(MISSIONS).map(k=>MISSIONS[k].don).filter(Boolean)")) vrai(scene(d.demo), d.nom);
});
test('chaque amélioration a son icône', () => { for (const n of [...json('Object.values(COMPETENCES).map(c=>c.ic)'), ...json('Object.values(BONUS).map(c=>c.ic)'), ...json('DEBLOCAGES.filter(d=>d.ic).map(d=>d.ic)'), ...json("Object.keys(NIVEAU2).map(k=>'k_n_'+k)")]) assert.ok(icoOk(n) || DEB[n], n); });
test('toutes les étoiles suffisent juste à tout apprendre', () => assert.equal(f('depensees(Object.keys(COMPETENCES))'), f('Object.keys(MISSIONS).length*3')));
test('une mission s’ouvre quand une précédente est gagnée', () => { assert.equal(f("ouverte('meuse',{})"), false); assert.equal(f("ouverte('meuse',{lisiere:{e:0,v:4}})"), false); assert.equal(f("ouverte('meuse',{lisiere:{e:1,v:5}})"), true); });
test('une compétence demande ses étoiles et sa branche', () => { assert.match(f("refusComp('bandes',[],{lisiere:{e:3}})"), /Apprends/); assert.match(f("refusComp('bandes',['tireurs'],{lisiere:{e:2}})"), /manque/); assert.equal(f("refusComp('bandes',['tireurs'],{lisiere:{e:3}})"), ''); assert.equal(f("rendable('tireurs',['tireurs','bandes'])"), false); assert.equal(f("rendable('bandes',['tireurs','bandes'])"), true); });
test('les compétences changent la bataille', () => { f("nouvellePartie('lisiere',1,['depot','reglage','tireurs','volonte','veterans'])"); assert.equal(f('argent'), f('MISSIONS.lisiere.argent+60')); f('poser("tirailleurs",voies.places[5].x,voies.places[5].y)'); assert.equal(f('defs[0].niv'), 1); assert.ok(f('valeurReprise("tirailleurs",1,1,1)<=DEFENSES.tirailleurs.prix')); f("nouvellePartie('lisiere',1)"); });
test('au niveau 3, la spécialité compte', () => { f("nouvellePartie('somme',4);argent=9999;for(let i=0;i<40&&!defs.length;i++)poser('tirailleurs',204+i*7,700);ameliorer(defs[0]);ameliorer(defs[0],1)"); assert.equal(f('defs[0].spe'), 1); assert.ok(f("statsDef('tirailleurs',2,1).cad<statsDef('tirailleurs',2,0).cad")); });
group('missions');
for (const id of JSON.parse(f('JSON.stringify(Object.keys(MISSIONS))'))) test(`${id} : chaque groupe trouve son chemin`, () => { f(`nouvellePartie('${id}',7);prochaine=composerVague(5)`); assert.ok(f('prochaine.every(g=>{const o=depart(g),t=trajet(o.x,o.y,fluxP);return arrive(t[t.length-2],t[t.length-1],12)})')); });
test('un pont tombé détourne la vague, puis l’ennemi en bâtit un de bois', () => {
  f("nouvellePartie('canal',3);sauterPont(ponts[0]);chemins()"); assert.ok(f('trajet(ponts[0].x,300,fluxP).every((v,i,t)=>i%2||Math.abs(t[i+1]-520)>12||Math.abs(v-ponts[0].x)>20)'));
  f('pontsTick(99)'); assert.equal(f('ponts[0].vif'), 0, 'rien ne se bâtit entre deux vagues'); f("phase='vague';naitre({t:'fantassin',x:.5,d:0});for(let i=0;i<PONT.chantier*10-5;i++)pontsTick(.1)"); assert.equal(f('ponts[0].vif'), 0); f('for(let i=0;i<9;i++)pontsTick(.1)');
  assert.deepEqual(JSON.parse(f('JSON.stringify([ponts[0].vif,ponts[0].bois,ponts[0].pv===PONT.bois,H[(ponts[0].y|0)*W+(ponts[0].x|0)]>.3])')), [1, 1, true, true]);
  f('userPont(ponts[0].x,ponts[0].y,13,PONT.bois+1);pontsTick(.1)'); assert.equal(f('ponts[0].vif'), 0, 'il tombe à son tour');
  f('var pr_=JSON.stringify(ponts);restaurer({...etatPartie()})'); assert.equal(f('JSON.stringify(ponts)===pr_'), true); });
test('un camion perdu coûte du moral, un camion passé rapporte', () => { f("nouvellePartie('col',3);lancerVague();file=[];const a0=argent;for(let i=0;i<60*8;i++)tick(1/60);blesserDef(camions[0],999)".replace('const a0', 'var a0')); assert.equal(f('moral'), 17); f("nouvellePartie('col',3);lancerVague();file=[];a0=argent;for(let i=0;i<60*60;i++)tick(1/60)"); assert.ok(f('argent>a0&&stats.camions>=1')); });
test('une bataille de la version 0.1 se reprend', () => { f("nouvellePartie('somme',8);poser('tirailleurs',344,700);var v1=etatPartie();v1.v=1;delete v1.mission;delete v1.comps;delete v1.ponts;v1.H=H.slice()"); assert.equal(f('restaurer(v1)'), true); assert.equal(f('mission.type'), 'ligne'); });
group('sons');
test('aucun son ne claque, ne siffle dans l’aigu ni ne sature', () => { const l = json("Object.entries(SONS).map(([n,[,f]])=>{const x=f();let m=0,a=0,s=0;for(let i=1;i<x.length;i++){m=Math.max(m,Math.abs(x[i]));a+=(x[i]-x[i-1])**2;s+=x[i]**2}return{n,m,bords:Math.max(Math.abs(x[0]),Math.abs(x[x.length-1])),aigu:Math.sqrt(a/s)}})"); for (const q of l) { assert.ok(q.m > .1 && q.m <= .95, q.n + ' crête ' + q.m); assert.ok(q.aigu < .45, q.n + ' trop aigu ' + q.aigu); if (!['front', 'pluie'].includes(q.n)) assert.ok(q.bords < .01, q.n + ' claque'); } });
test('la bande-son de l’intro : un silence juste avant l’impact, qui frappe plus fort que tout ce qui précède, et une fin à zéro', () => {
  const q = json("(()=>{const g=bandeSon();let r;do r=g.next();while(!r.done);const[G,D]=r.value,e=(a,b)=>{let s=0,n=0;for(let i=a*FE|0;i<b*FE;i++){s+=G[i]**2+D[i]**2;n+=2}return Math.sqrt(s/n)},P=PLANS;let m=0,sain=true;for(const x of r.value)for(const v of x){m=Math.max(m,Math.abs(v));if(!Number.isFinite(v))sain=false}return{m,sain,avant:e(0,P.noir),noir:e(P.noir+.002,P.impact-.002),choc:e(P.impact,P.impact+.2),fin:Math.abs(G[G.length-1]),ordre:[P.capitaine,P.tireuse,...P.trois,P.charge,P.ombre,P.yeux,P.gueule,P.noir,P.impact,P.affiche,P.haut,P.bas,P.pas,P.sabre,P.fin]}})()");
  assert.ok(q.sain); assert.ok(q.m > .5 && q.m <= .95); assert.ok(q.noir < .001); assert.ok(q.choc > q.avant * 1.8); assert.ok(q.fin < .001); assert.ok(q.ordre.every((v, i, l) => !i || v > l[i - 1])); });
test('un seul chemin : gagner d’un côté ferme l’autre, perdre ne ferme rien, et chaque chemin mène au bout', () => {
  assert.equal(f("ouverte('col',{lisiere:{e:1},meuse:{e:0}})"), true); assert.equal(f("ouverte('col',{lisiere:{e:1},meuse:{e:1}})"), false); assert.equal(f("ouverte('saillant',{lisiere:{e:1},meuse:{e:1}})"), true); assert.equal(f("ouverte('meuse',{lisiere:{e:1},meuse:{e:1},saillant:{e:2}})"), true);
  const bouts = json("(()=>{const o=[],va=(r,l)=>{const s=Object.keys(MISSIONS).filter(m=>!r[m]&&ouverte(m,r));if(!s.length)return o.push([l.length,l[l.length-1],l.filter(m=>LANTERNES[m]).length]);for(const m of s)va({...r,[m]:{e:3}},[...l,m])};va({},[]);return o})()"); assert.ok(bouts.length > 5); for (const [n, der, lan] of bouts) { assert.equal(n, 9); assert.equal(der, 'crete'); assert.equal(lan, 5); } });
group('géants');
test('un géant change d’état à chaque tiers de vie, puis laisse une épave', () => { f("nouvellePartie('crete',3,[],99);lancerVague();file=[];ennemis=[];naitre({t:'colosse',x:FX,y:FY-200,r:0,a:0,f:0});var gg_=ennemis[0]"); const suite = json("[.9,.6,.5,.3,.1].map(k=>{gg_.pv=gg_.max*k+1;const n=fx.length;toucher(gg_,.1);return[gg_.phase||0,fx.length-n]})"); assert.deepEqual(suite, [[0, 0], [1, 3], [1, 0], [2, 3], [2, 0]]); f('toucher(gg_,1e6)'); assert.ok(f("decor.some(d=>d.n==='ep_colosse')")); });
group('déblocages');
test('la première mission commence avec une seule défense, puis en gagne', () => { f("nouvellePartie('lisiere',2,[],0)"); assert.deepEqual(json('arsenal()'), ['tirailleurs']); assert.equal(f("acces('artillerie')"), false); f('vague=2'); assert.equal(f("acces('artillerie')"), true); f("phase='vague';vague=2"); assert.equal(f("acces('artillerie')"), false); });
test('chaque victoire ajoute quelque chose, tout est ouvert avant la dernière mission', () => { for (let g = 1; g <= 7; g++) assert.ok(f(`DEBLOCAGES.some(d=>d.m===${g})`), 'victoire ' + g); assert.ok(f('DEBLOCAGES.every(d=>debloque(d.id,8))&&Object.keys(DEFENSES).every(d=>d==="robot"||DEBLOCAGES.some(q=>q.id===d))')); });
test('une défense, un niveau ou un tir pas encore donnés sont refusés', () => { f("nouvellePartie('lisiere',2,[],1);argent=999"); assert.match(f("refus('canon',344,700)"), /plus tard/); f("for(let i=0;i<40&&!defs.length;i++)poser('tirailleurs',204+i*7,700)"); assert.match(f('ameliorer(defs[0])'), /plus tard/); assert.equal(f('suite(defs[0])'), 0); f("nouvellePartie('lisiere',2,[],0)"); assert.match(f('artillerie(200,500)'), /plus tard/); });
test('la sauvegarde garde l’arsenal', () => { f("nouvellePartie('col',3,[],1);var q=etatPartie();q={...q,H:q.H.slice(),M:q.M.slice(),N:q.N.slice(),wat:q.wat.slice(),mud:q.mud.slice()};nouvellePartie('somme',3);restaurer(q)"); assert.equal(f('gagnees'), 1); });

group('unités mobiles');
const vrai = assert.ok, egal = assert.equal;
const MOB = `nouvellePartie('coquelicots',5);argent=5000;var avance_=n=>{for(let i=0;i<n*60;i++)tick(1/60)};`;
test('chaque unité mobile sort de la tranchée et rejoint son poste', () => {
  const r = JSON.parse(m.faire(MOB + `var e_=[poser('section',294,620),poser('auto',234,650),poser('schneider',434,640)];var y0=defs[0].y;avance_(30);JSON.stringify([e_,y0,defs.map(d=>[d.va,Math.hypot(d.x-d.ox,d.y-d.oy)])])`));
  egal(r[0].join(''), '');
  vrai(r[1] > 850, 'part de la tranchée');
  for (const [va, l] of r[2]) vrai(!va && l < 3, 'arrivée à ' + l);
});
test('un ordre déplace l’unité, un mauvais ordre est refusé avec sa raison', () => {
  const r = JSON.parse(m.faire(MOB + `poser('section',294,620);avance_(14);var a_=ordonner(defs[0],364,640);avance_(12);JSON.stringify([a_,Math.hypot(defs[0].x-364,defs[0].y-640),ordonner(defs[0],344,100),ordonner(defs[0],344,900)])`));
  egal(r[0], ''); vrai(r[1] < 3); vrai(r[2].length > 5); vrai(r[3].length > 5);
});
test('une section retient les fantassins, pas les cavaliers ni les chars', () => {
  const r = JSON.parse(m.faire(MOB + `poser('section',294,620);avance_(14);ennemis=[];for(const t of['fantassin','cavalier','char'])ennemis.push({t,x:294,y:612,a:PI/2,p:0,pv:9999,max:9999,c:0,k:.5,cd:9,nf:9,vu:0,f:null});tick(1/60);JSON.stringify(ennemis.map(e=>(e.tenu||0)>0))`));
  egal(JSON.stringify(r), '[true,false,false]');
});
test('le nombre d’unités mobiles est limité', () => {
  const r = m.faire(MOB + `for(let i=0;i<9;i++)poser('schneider',184+i*40,640);defs.length+' '+refus('schneider',184,560)`);
  vrai(r.startsWith('2 ') && r.includes('au plus'));
});
test('les unités mobiles ne détournent pas les vagues', () => {
  vrai(m.faire(MOB + `chemins();var f0=fluxP.slice();poser('schneider',344,600);avance_(20);var p_=peur.slice();couts();var c1=coutP.slice(),d_=defs;defs=[];couts();var c2=coutP.slice();defs=d_;c1.every((v,i)=>v===c2[i])`));
});
test('une unité en route survit à la sauvegarde', () => {
  const r = JSON.parse(m.faire(MOB + `poser('auto',294,600);avance_(1);var s_=(e=>({...e,defs:JSON.parse(JSON.stringify(e.defs)),H:H.slice(),M:M.slice(),N:N.slice(),wat:wat.slice(),mud:mud.slice()}))(etatPartie());restaurer(s_);avance_(20);JSON.stringify([s_.defs[0].flux===undefined,Math.hypot(defs[0].x-294,defs[0].y-600)])`));
  vrai(r[0]); vrai(r[1] < 3);
});
test('aucun nom global n’est déclaré deux fois', () => {
  const vus = {}, doubles = [];
  for (const f of [...readdirSync('js').filter(f => f.endsWith('.js')).map(f => 'js/' + f), ...readdirSync('data').filter(f => f.endsWith('.js')).map(f => 'data/' + f)]) for (const x of readFileSync(f, 'utf8').matchAll(/^(?:async )?(?:function|const|let) (\w+)/gm)) { if (vus[x[1]]) doubles.push(x[1]); vus[x[1]] = f; }
  egal(doubles.join(), '');
});

group('tuto');
test('la première mission donne toujours les mêmes vagues, sur un chemin, sans compte à rebours', () => {
  f("nouvellePartie('lisiere',11,[],0)"); const a = f('JSON.stringify(prochaine)'); f("nouvellePartie('lisiere',99,[],0)"); egal(f('JSON.stringify(prochaine)'), a);
  egal(f('LECON.length'), f('MISSIONS.lisiere.vagues')); vrai(f('LECON.flat().every(q=>ENNEMIS[q.t])'));
  f('vague=1;finVague()'); egal(f('compte'), -1);
});
test('rien ne part avant qu’on lance la première vague', () => { f("nouvellePartie('meuse',4,[],1);for(let i=0;i<60*120;i++)tick(1/60)"); egal(f("phase+vague+ennemis.length+balles.length"), 'prep000'); });
test('une fois la mission gagnée, ses vagues redeviennent libres', () => { f("nouvellePartie('lisiere',11,[],3)"); egal(f('lecon()'), false); });

group('difficulté et ennemis');
test('chaque ennemi a une fiche, un dessin et une teinte à lui', () => {
  const l = json("Object.entries(ENNEMIS).map(([k,c])=>[k,!!c.txt,!!c.conseil,c.teinte,!!ATLAS.frames[c.sprite]||c.sprite,c.lourd||0])");
  for (const [k, a, b, , d] of l) vrai(a && b && (d === true || DEB[d]), k);
  const t = l.filter(x => !x[5]).map(x => x[3]); egal(new Set(t).size, t.length);
});
test('la première vague est la même en durcissement, les suivantes montent', () => {
  f("nouvellePartie('fort',3);mission.dure=.2;vague=1"); const a = f("pvVague('fantassin')/pvEnnemi('fantassin',rang(1))"); f('vague=6'); const b = f("pvVague('fantassin')/pvEnnemi('fantassin',rang(6))");
  const DUREN = f('DIFFICULTES.normal.dure'); egal(a, 1); vrai(Math.abs(b - 1 - .2 * DUREN * f('cran(6)-1')) < 1e-9); egal(f("pvVague('colosse')"), f('ENNEMIS.colosse.pv'));
});
test('facile est plus facile que normal, dur plus dur', () => {
  const p = d => { f(`nouvellePartie('fort',3,[],99,'${d}');vague=5`); return f("pvVague('fantassin')") * f("composerVague(5).reduce((a,g)=>a+g.n*ENNEMIS[g.t].cout,0)"); };
  const [a, b, c] = ['facile', 'normal', 'dur'].map(p); vrai(a < b && b < c, [a, b, c].join());
});
test('les grandes missions finissent par un géant, annoncé dans la prévision', () => {
  for (const [id, m] of json("Object.entries(MISSIONS)")) { f(`nouvellePartie('${id}',5)`); const l = json('composerVague(mission.vagues)'); egal(l.filter(g => g.t === m.boss).length >= (m.boss ? 1 : 0), true); if (m.boss) vrai(!json('composerVague(1)').some(g => g.t === m.boss && g.t !== 'char')); }
});
test('un géant détruit laisse une épave et beaucoup de matériel', () => {
  f("nouvellePartie('oise',5);phase='vague';vague=1;naitre({t:'kwagen',x:W/2,y:40,c:0});ennemis[0].y=400;argent=0;toucher(ennemis[0],99999)"); egal(f('argent'), f('ENNEMIS.kwagen.prime')); vrai(f("decor.some(d=>d.n==='ep_kwagen')&&!!ATLAS.frames.ep_kwagen"));
});
test('la difficulté se sauve avec la bataille', () => { f("nouvellePartie('fort',3,[],99,'dur');var s2_=(e=>({...e,H:H.slice(),M:M.slice(),N:N.slice(),wat:wat.slice(),mud:mud.slice()}))(etatPartie());nouvellePartie('fort',3);restaurer(s2_)"); egal(f('dif'), 'dur'); });
test('on ne construit pas hors du champ de bataille', () => { f("nouvellePartie('somme',4);argent=9999"); vrai(f("refus('tirailleurs',X0-20,700)").length > 0); vrai(f("refus('tirailleurs',X1+20,700)").length > 0); });

group('assauts et ponts');
test('chaque assaut vise un autre secteur, le géant mène le dernier', () => {
  f("nouvellePartie('crete',5)"); egal(f('new Set(composerVague(1).map(g=>g.s)).size'), 1);
  for (const id of ['meuse', 'oise', 'coquelicots', 'fort', 'crete', 'voie']) for (let g = 1; g < 5; g++) for (const n of [2, 5, 'mission.vagues']) {
    f(`nouvellePartie('${id}',${g});prochaine=composerVague(${n})`); const l = json('prochaine'), k = Math.max(...l.map(q => q.s)); vrai(k >= 1, id + n);
    const lieux = [...Array(k + 1).keys()].map(s => f(`secteur(deLAssaut(${s}))`)); egal(new Set(lieux).size, Math.min(k + 1, f('voies.entrees.length')), id + ' ' + n + ' ' + lieux); vrai(lieux.every((q, i) => !i || q !== lieux[i - 1]), lieux + '');   // autant de côtés que la mission a d’arrivées, jamais deux fois de suite le même
   
    for (let s = 1; s <= k; s++) vrai(Math.min(...l.filter(q => q.s === s).map(q => q.d)) > Math.max(...l.filter(q => q.s === s - 1).map(q => q.d)));
    const b = l.find(q => ['beute', 'kwagen', 'colosse'].includes(q.t)); if (b) egal(b.s, k); }
});
test('les rôles se succèdent : ouvrir, harceler, percer', () => { f("nouvellePartie('casemates',2);prochaine=composerVague(8)"); const l = json('prochaine'); for (const q of l) { const r = f(`ROLES['${q.t}']`); if (r !== undefined && r !== null) egal(q.s, r, q.t); } });
test('un pont est solide, les balles l’usent aussi, celui du milieu tient toujours', () => {
  f("nouvellePartie('meuse',5);userPont(ponts[0].x,ponts[0].y,13,60);pontsTick(.1)"); egal(f('ponts[0].vif'), 1); vrai(f('ponts[0].pv<PONT.pv'));
  f("for(const p of ponts)for(let i=0;i<40;i++)userPont(p.x,p.y,0,60);for(let i=0;i<5;i++)tick(1/60)"); assert.deepEqual(json('ponts.map(p=>p.vif)'), [0, 1, 0]);
});
test('le canon est fait pour les blindés, pas pour les soldats', () => {
  f("nouvellePartie('fort',5,[],99)"); const coup = t => f(`(()=>{const s=statsDef('canon',0);ennemis=[];phase='vague';naitre({t:'${t}',x:.5,d:0});const e=ennemis[0];e.x=X0+200;e.y=300;e.c=0;e.pv=e.max=5000;boum(e.x,e.y,s.R||11,s.deg,true,0,s.pied);return 5000-e.pv})()`);
  vrai(coup('fantassin') < f("statsDef('canon',0).deg") * .35); vrai(coup('char') > f("statsDef('canon',0).deg") * 1.2); vrai(coup('mitrailleur') > coup('fantassin') * 2); vrai(f("statsDef('canon',2,1).pied>statsDef('canon',2,0).pied"));
});
test('en normal, chaque ennemi rapporte moins à mesure que la bataille avance', () => {
  f("nouvellePartie('voie',5,[],99,{},'normal')".replace(",{},'normal'", ",'normal'")); const b = v => f(`vague=${v};butin()`); egal(b(1), 1); vrai(b(3) < b(2)); vrai(b(6) >= .5); f("nouvellePartie('voie',5,[],99,'facile')"); egal(b(6), 1);
});
test('les uhlans : des deuxième et troisième missions jusqu’à la dernière crête', () => {
  for (const id of ['meuse', 'col', 'saillant', 'redoute']) vrai(f(`nouvellePartie('${id}',7,[],1);Array.from({length:mission.vagues},(_,i)=>composerVague(i+1).filter(g=>g.t==='cavalier').reduce((a,g)=>a+g.n,0)).reduce((a,b)=>a+b)>=5`), id);
  for (const id of ['col', 'saillant', 'redoute', 'cretes', 'coquelicots', 'crete']) vrai(f(`nouvellePartie('${id}',7,[],99);Object.entries(mission.uhlans).every(([n,k])=>+n<=mission.vagues&&composerVague(+n).filter(g=>g.t==='cavalier').reduce((a,g)=>a+g.n,0)===k)`), id);
});
test('les événements de carte se chargent, partent une fois, et se sauvent', () => {
  for (const id of ['fort', 'col', 'canal']) {
    f(`nouvellePartie('${id}',7,[],99)`); vrai(f('!!evc'), id); vrai(f('lancerEv()') !== '', 'jamais en préparation'); f("lancerVague();evc.charge=0;file=[];ennemis=[];naitre({t:'fantassin',x:.5,d:0});ennemis[0].v0=1;for(let i=0;i<60*EV_CARTE[mission.id].attente+30;i++)evTick(1/60)"); egal(f('refusEv()'), '', id);
    f('tick(1/60)'); egal(f('lancerEv()'), ''); vrai(f('lancerEv()') !== ''); f('for(let i=0;i<60*16;i++)evTick(1/60)'); egal(f('evc.t'), -1, id);
  }
  f("nouvellePartie('lisiere',7)"); egal(f('evc'), null);
});
test('les six événements suivants : leur vague, leur effet, une reprise', () => {
  const T0 = { meuse: 1, redoute: 2, cretes: 2, voie: 2, coquelicots: 4, casemates: 2 };
  for (const [id, v0] of Object.entries(T0)) {
    f(`nouvellePartie('${id}',7,[],99);vague=${v0 - 1};lancerVague();file=[];ennemis=[];naitre({t:'fantassin',x:.5,d:0});evc.charge=0;for(let i=0;i<60*EV_CARTE[mission.id].attente+30;i++)evTick(1/60)`); egal(f('refusEv()'), '', id);
    if (v0 > 1) { f(`nouvellePartie('${id}',7,[],99);lancerVague();for(let i=0;i<60*40;i++)evTick(1/60)`); egal(f('evc.charge'), 0, id + ' trop tôt'); }
    f(`nouvellePartie('${id}',7,[],99);vague=${v0 - 1};lancerVague();file=[];ennemis=[];evc.charge=1;evTick(1/60);globalThis.but=()=>evc.n==='meules'?[evc.tas[0].x+14,evc.tas[0].y]:evc.n==='tunnel'?[evc.x,evc.y]:evc.n==='rochers'?evc.pas[2]:evc.n==='camion'?evc.pts[7]:evc.n==='mine'?[evc.mx,evc.my]:[308,342];for(let i=0;i<3;i++){naitre({t:'fantassin',x:.5,d:0});const[x,y]=but();ennemis[i].x=x+i*3;ennemis[i].y=y}var pv0=ennemis.reduce((a,e)=>a+e.pv,0);lancerEv()`);
    f('for(let i=0;i<60*14;i++){T+=1/60;evTick(1/60)}'); vrai(f('ennemis.reduce((a,e)=>a+(e.mort?0:e.pv),0)<pv0*.9'), id + ' ne blesse personne'); egal(f('evc.t'), -1, id);
    vrai(f('lancerEv()') !== '', id); f('for(let i=0;i<60*60;i++)evTick(1/60)'); egal(f('evc.charge'), 0, id + ' se recharge'); egal(f('etatPartie().evc'), 2, id); f('restaurer({...etatPartie()})'); vrai(f('evc.passe'), id); f('evTick(1/60)');
  }
});
test('les six événements de la 0.44.0 : une fois, un effet, une reprise', () => {
  const T0 = { oise: 1, bourbier: 2, caillebotis: 2, crete: 2, treve: 1, usine: 2 };
  for (const [id, v0] of Object.entries(T0)) {
    const poses = "for(let i=0,n=0;n<3&&i<voies?.places?.length;i++){const p=voies.places[i];if(poser(['canon','tirailleurs','mitrailleuse'][n],p.x,p.y)==='')n++}if(!defs.length)for(let y=700;y>300&&defs.length<3;y-=20)for(let x=200;x<520&&defs.length<3;x+=40)poser('tirailleurs',x,y)";
    if (v0 > 1) { f(`nouvellePartie('${id}',7,[],99);lancerVague();for(let i=0;i<60*40;i++)evTick(1/60)`); egal(f('evc.charge'), 0, id + ' trop tôt'); }
    f(`nouvellePartie('${id}',7,[],99);argent=9999;${poses};vague=${v0 - 1};lancerVague();file=[];ennemis=[];for(let i=0;i<60*(EV_CARTE[mission.id].attente+1);i++){T+=1/60;evTick(1/60)}`); vrai(f('defs.length') > 0, id); egal(f('refusEv()'), '', id);
    f(`globalThis.but=()=>evc.n==='maree'?[210,330]:evc.n==='coulee'?[352,400]:evc.n==='traineau'?[380,560]:evc.n==='boue'?[evc.d.x+20,evc.d.y-20]:[400,460];for(let i=0;i<5;i++){naitre({t:'fantassin',x:.5,d:0});const[x,y]=but();ennemis[i].x=x+i*3;ennemis[i].y=y;ennemis[i].pv=ennemis[i].max=60}var pv0=ennemis.reduce((a,e)=>a+e.pv,0),gene=0;lancerEv()`);
    f("for(let i=0;i<60*17;i++){T+=1/60;if(evc.tire&&i%30===0)lancerEv();evTick(1/60);if(ennemis.some(e=>e.vu>.5||e.ebloui>1))gene=1}"); egal(f('evc.t'), -1, id + ' ne finit pas');
    if (id === 'oise' || id === 'bourbier') vrai(f('gene'), id + ' sans effet'); else vrai(f('ennemis.reduce((a,e)=>a+(e.mort?0:e.pv),0)<pv0*.9'), id + ' ne blesse personne');
    vrai(f('lancerEv()') !== '', id); egal(f('etatPartie().evc'), 2, id); vrai(f('restaurer(JSON.parse(JSON.stringify({...etatPartie(),H:0}))&&etatPartie())'), id); vrai(f('evc.passe'), id); f('evTick(1/60)');
  }
});
test('la boue : quatre efforts, et la pièce ne reste jamais prise après la vague', () => {
  const debut = "nouvellePartie('bourbier',7,[],99);argent=9999;for(const p of voies.places)if(!defs.length)poser('canon',p.x,p.y);vague=1;lancerVague();file=[];ennemis=[];for(let i=0;i<60*20;i++){T+=1/60;evTick(1/60)}";
  f(debut); vrai(f('evc.d===defs[0]&&evc.enf>.5&&defs[0].neige>0')); egal(f('lancerEv()'), ''); vrai(f('lancerEv()') !== '', 'les hommes arrivent'); f('for(let i=0;i<120;i++){T+=1/60;evTick(1/60)}');
  for (let k = 1; k <= 4; k++) { egal(f('lancerEv()'), ''); f('for(let i=0;i<36;i++){T+=1/60;evTick(1/60)}'); egal(f('evc.coups'), k); } vrai(f('evc.fini')); vrai(f('lancerEv()') !== '');
  f(debut + ";phase='prep';for(let i=0;i<30;i++){T+=1/60;evTick(1/60)}"); egal(f('evc.d'), null); vrai(f('evc.charge') < .2);
  f(debut + ";defs=[];for(let i=0;i<30;i++){T+=1/60;evTick(1/60)}"); egal(f('evc.d'), null); vrai(f('refusEv()') !== '');
});
test('un tunnel oublié : ils sortent de terre, une seule fois par mission', () => {
  f("nouvellePartie('redoute',7,[],99);vague=1;lancerVague();file=[];ennemis=[];evc.charge=1;for(let i=0;i<60*20;i++){T+=1/60;evTick(1/60)}"); egal(f('ennemis.length'), f('EV_CARTE.redoute.nb')); f('for(let i=0;i<60*60;i++){T+=1/60;evTick(1/60)}'); egal(f('ennemis.length'), f('EV_CARTE.redoute.nb')); egal(f('evc.charge'), 0);
});
test('l’avalanche emporte l’ennemi et ensevelit une défense, l’écluse vide les ponts', () => {
  f("nouvellePartie('col',7,[],99);argent=999;lancerVague();file=[];ennemis=[];for(let i=0;i<4;i++){naitre({t:'fantassin',x:.5,d:0});const e=ennemis[i];e.x=evc.x0+90+i*20;e.y=evc.cy}defs.push({...defs[0],id:'tirailleurs',niv:0,x:evc.x0+150,y:evc.cy,pv:50,k:.3});evc.charge=1;lancerEv();for(let i=0;i<60*3.4;i++)evTick(1/60)"); vrai(f('stats.tues') >= 4); vrai(f('defs.some(d=>d.neige>0)'));
  f("nouvellePartie('canal',7,[],99);lancerVague();file=[];ennemis=[];naitre({t:'fantassin',x:.5,d:0});ennemis[0].x=ponts[1].x;ennemis[0].y=ponts[1].y;evc.charge=1;lancerEv();for(let i=0;i<60*4;i++)evTick(1/60)"); egal(f('stats.tues'), 1); vrai(f('evc.crue') > .9);
});
test('tourelle, avalanche et écluse : une seule fois par mission, même après une reprise, et un obus ne la gâche pas', () => {
  for (const id of ['fort', 'col', 'canal']) { f(`nouvellePartie('${id}',7,[],99);lancerVague();file=[];ennemis=[];evc.charge=.6;restaurer({...etatPartie()})`); vrai(f('evc.charge') > .5, id); f("phase='vague';evc.charge=1"); if (id === 'col') { f('ebranler(evc.x,evc.y)'); egal(f('evc.t'), -1); }
    egal(f('lancerEv()'), '', id); f('for(let i=0;i<60*50;i++){T+=1/60;evTick(1/60)}'); vrai(f('evc.passe'), id); egal(f('evc.charge'), 0, id); vrai(f('lancerEv()') !== '', id); f('restaurer({...etatPartie()})'); vrai(f('evc.passe'), id); }
});
test('un trou d’obus ralentit peu, et se souvient après une sauvegarde', () => {
  f("nouvellePartie('saillant',5);bombarder(X0+200,420,14)"); const c = 'troue[cAt(X0+200,420)]'; egal(f(c), 1); f('restaurer({...etatPartie()})'); egal(f(c), 1); f("nouvellePartie('saillant',6);trous_=[];trouer()"); egal(f('troue.some(v=>v)'), false);
});
test('chaque ambiance a ses couleurs, ses arbres, et ne déteint pas sur la mission suivante', () => {
  for (const id of json('Object.keys(AMBIANCES)')) { const a = json(`AMBIANCES['${id}']`); vrai(json(`!!MISSIONS['${id}']`), id); vrai(json(`!!ATLAS.frames['${a.arbre || json(`FRONTS[MISSIONS['${id}'].front].arbre`)}']`), id);
    for (const n of Object.keys({ ...a.lourds, ...a.petits })) vrai(json(`!!ATLAS.frames['${n}']`), n); for (const s of Object.values(a.sols)) egal(s.length, 7); egal(a.eau6.length, 6); }
  f("nouvellePartie('bourbier',3)"); const avant = f('RAMP.map(r=>r.join()).join()+EAU.join()'); for (const id of json('Object.keys(AMBIANCES)')) f(`nouvellePartie('${id}',3)`);
  f("nouvellePartie('bourbier',3)"); egal(f('RAMP.map(r=>r.join()).join()+EAU.join()'), avant);
});
test('quinze missions, quinze ambiances', () => { egal(json('Object.keys(MISSIONS).filter(m=>!AMBIANCES[m]).length'), 0); egal(json("new Set(Object.values(AMBIANCES).map(a=>JSON.stringify(a.sols))).size"), 15); });
test('dunes : le sable freine un blindé, les planches non', () => {
  const v = sol => f(`(()=>{nouvellePartie('caillebotis',4);argent=9999;ennemis.length=0;let o=null;for(let y=640;y<700&&!o;y+=5)for(let x=X0+60;x<X1-60&&!o;x+=5)if(!refusLieu('auto',x,y)){poser('auto',x,y);o=defs.find(d=>d.id==='auto')}for(let i=0;i<M.length;i++)M[i]=${sol};H.fill(0);wat.fill(0);arbres.length=0;decor.length=0;o.x=W/2;o.y=700;const x0=o.x;ordonner(o,o.x+90,o.y);for(let i=0;i<90;i++)tick(1/60);return Math.hypot(o.x-x0,o.y-700)})()`);
  const sable = v('BOUE'), bois = v('BOIS'); vrai(bois > sable * 1.5, bois + ' contre ' + sable);
});
test('un obus allume les arbres sans les effacer ; sous la pluie, ils tombent en prenant leur temps', () => {
  f("nouvellePartie('lisiere',3);arbres.length=0;for(let i=0;i<20;i++)arbres.push({x:W/2+(i%5)*6-12,y:400+(i/5|0)*6,v:0});pluieF=0;boum(W/2,409,20,30,true)");
  egal(f('arbres.length'), 20); vrai(f('arbres.filter(t=>t.feu).length') >= 10);
  f("nouvellePartie('lisiere',3);arbres.length=0;arbres.push({x:W/2,y:400,v:0});pluieF=.9;meteo='pluie';tMeteo=99;boum(W/2,403,20,30,true)"); egal(f('arbres.length'), 1); vrai(f('arbres[0].tombe') > 1);
  f('for(let i=0;i<90;i++)tick(1/60)'); egal(f('arbres.length'), 0); egal(f("decor[0].n"), 'souche');
});
test('le lance-flammes brûle une défense depuis la route', () => {
  f("nouvellePartie('col',3,[],99);argent=9999;const pf=voies.places[0];poser('canon',pf.x,pf.y);phase='vague';naitre({t:'flamme',x:.5,d:0});ennemis[0].x=pf.x;ennemis[0].y=pf.y-45;ennemis[0].pv=9999;H.fill(0)"); const pv = f('defs[0].pv');
  f('for(let i=0;i<60*3;i++)tick(1/60)'); vrai(f('defs[0].pv') < pv - 10);
});
test('forêt en feu : les arbres attendent le combat, puis le feu se propage', () => {
  f("nouvellePartie('casemates',2)"); const n = f('arbres.filter(t=>t.feu).length'); vrai(n >= 10); f('for(let i=0;i<1200;i++)tick(1/60)'); egal(f('arbres.filter(t=>t.feu).length'), n);
  f("lancerVague();for(let i=0;i<60*14;i++)tick(1/60)"); vrai(f('arbres.filter(t=>t.brule).length') > n);
});
test('nuit de lune : on voit moins loin, le projecteur est prêté', () => { f("nouvellePartie('redoute',2,[],0);for(let i=0;i<60;i++)tick(1/60)"); vrai(f('obscur>.3')); vrai(f("acces('projecteur')")); f("nouvellePartie('fort',2,[],0)"); vrai(!f("acces('projecteur')")); });
test('rythme : une mitrailleuse tire par rafales, un canon tourne lentement, une défense garde sa cible et revient à sa place', () => {
  f("nouvellePartie('somme',4);argent=9999;H.fill(0);arbres.length=0;ennemis.length=0;decor.length=0;gagnees=99;heure=12;phase='vague';prochaine=[];file=[{t:'fantassin',x:.5,d:1e9}]");
  f("var pose_=(id,o)=>{defs.length=0;argent=9999;for(let x=X0+150;x<X1-60;x+=4)if(!refus(id,x,640)){poser(id,x,640,o);break}const d=defs[0];d.ne=-9;return d}; var cible_=(x,y)=>({t:'fantassin',x,y,pv:1e9,max:1e9,a:PI/2,k:.5,c:0,vu:0,p:0,cd:9,v:0}); var viser_=(d,l,s)=>{const o=[];ennemis=l;for(let i=0;i<60*s;i++){T+=1/60;chemins&&0;const t=d.tire;defenseTick(d,1/60);if(d.tire!==t)o.push(T)}return o}");
  const tirs = json("(()=>{const d=pose_('mitrailleuse');return viser_(d,[cible_(d.x,d.y-90)],8)})()"), ecarts = tirs.slice(1).map((t, i) => t - tirs[i]);
  vrai(ecarts.some(e => e > 1.2), 'pause'); vrai(tirs.length < 25, tirs.length + ' coups en 8 s');
  const demi = json("(()=>{const d=pose_('canon'),a=d.a;viser_(d,[cible_(d.x+1,d.y+90)],1);const u=Math.abs(ecartA(d.a,a));viser_(d,[cible_(d.x+1,d.y+90)],5);const v=Math.abs(ecartA(d.a,a));viser_(d,[],12);return[u,v,Math.abs(ecartA(d.a,a))]})()");
  vrai(demi[0] < 1.2, 'une seconde : ' + demi[0]); vrai(demi[1] > 2.9, 'six secondes : ' + demi[1]); vrai(demi[2] < .1, 'au repos : ' + demi[2]);
  vrai(json("(()=>{const d=pose_('tirailleurs'),a=cible_(d.x-30,d.y-80),b=cible_(d.x+30,d.y-60);viser_(d,[a],1);viser_(d,[a,b],3);return d.cible===a})()"), 'garde sa cible');
});
test('bonus : trois propositions différentes, stables, qui montent jusqu’au niveau 3', () => {
  for (let g = 1; g < 40; g++) { const b = {}; for (let i = 0; i < 15; i++) { const o = json(`offreBonus(${JSON.stringify(b)},${g})`); egal(new Set(o).size, 3); assert.deepEqual(json(`offreBonus(${JSON.stringify(b)},${g})`), o); if (Object.values(b).some(n => n < 3)) vrai(o.some(k => b[k]), 'aucun à monter'); for (const k of o) vrai((b[k] || 0) < 3, k); const k = o[(g + i) % 3]; b[k] = (b[k] || 0) + 1; } }
  for (const [k, d] of Object.entries(json("Object.fromEntries(Object.entries(BONUS).map(([k,d])=>[k,{ic:d.ic,n:d.n,t:d.n.map(d.dit)}]))"))) { vrai(d.ic, k); egal(d.n.length, 3); vrai(d.n[0] < d.n[1] && d.n[1] < d.n[2], k); vrai(d.t.every(t => t.endsWith('.') && !/NaN|undefined/.test(t)), k); }
  egal(json("bonusDus({lisiere:{e:2},meuse:{e:1},col:{e:0}},{pivot:1})"), 1);
});
test('cartes pouvoir : on les garde toutes, une seule part, et sans choix c’est la dernière', () => {
  const b = "{tir:2,fumee:1,appui:3}"; assert.deepEqual(json(`bonusPour(${b},'appui')`), { tir: 2, appui: 3 }); assert.deepEqual(json(`bonusPour(${b},'genie')`), { tir: 2, fumee: 1 }); assert.deepEqual(json("bonusPour({tir:1},undefined)"), { tir: 1 }); assert.equal(json(`carteDe(${b},undefined)`), 'fumee');
  assert.ok(json("(()=>{for(let g=1;g<60;g++){const o=offreBonus({fumee:1,appui:1},g);if(o.some(k=>BONUS[k].p&&k!=='fumee'&&k!=='appui'))return true}return false})()"), 'une troisième carte peut venir'); });
test('bonus : ils agissent et se sauvent', () => {
  f("nouvellePartie('meuse',5,[],99,'normal',{mines:2,colis:3})"); egal(f("defs.filter(d=>d.id==='fougasse').length"), 6); egal(f('argent===MISSIONS.meuse.argent+difD().argent'), true);
  f("moral=10;vague=2;passesV=stats.passes;finVague()"); egal(f('moral'), 13); egal(json('etatPartie().bonus.mines'), 2);
  f("nouvellePartie('meuse',5,[],99,'normal',{primes:3});argent=0;for(let i=0;i<10;i++){const e={t:'fantassin',x:300,y:300,pv:1,c:0,a:0};toucher(e,99)}"); egal(f('argent'), Math.floor(39 * f('foulee()') + 1e-6));
  f("nouvellePartie('meuse',5)"); egal(f("bon('primes')"), 0);
});
test('renforts : une vague qui a fait mal rapporte plus, sans dépasser le plafond', () => {
  egal(f('renfort(0)'), 0); egal(f('renfort(-3)'), 0); egal(f('renfort(4)'), 60); egal(f('renfort(19)'), 150);
  const gain = perdu => f(`nouvellePartie('meuse',5);vague=2;moralV=20;moral=${20 - '0'}-${perdu};argent=0;finVague();argent`); egal(gain(6) - gain(0), 90);
});
test('contre-attaque : une seule fois, elle balaie la ligne et laisse souffler', () => {
  for (const m of ['bourbier', 'fort', 'voie']) { f(`nouvellePartie('${m}',3);phase='vague';vague=4;file=[{t:'fantassin',n:1,x:.5,c:0,d:1e9}];moral=9;ennemis.length=0;var pres=[];for(let i=0;i<10;i++){const x=W/2+i*4-20,y=mission.type==='fort'?FY-70:mission.type==='convoi'?routeC(x)-60:YF-60;const e={t:'fantassin',x,y,pv:50,max:50,a:PI/2,k:.5,c:0,vu:0,p:0,cd:9,v:0};pres.push(e);ennemis.push(e)}perdreMoral(1)`);
    vrai(f('!!charge'), m); f('perdreMoral(5)'); egal(f('moral'), 8); f('for(let i=0;i<60*4;i++)tick(1/60)'); vrai(f('pres.every(e=>e.mort)'), m + ' balayés'); egal(f('charge'), null); f('perdreMoral(1)'); egal(f('charge'), null); }
});
test('contre-attaque : chacun sort de la tranchée en face de l’ennemi, le frappe au contact, puis rentre', () => {
  for (const m of ['meuse', 'fort', 'voie']) { f(`nouvellePartie('${m}',3,[],99);phase='vague';vague=3;file=[{t:'fantassin',n:1,x:.5,c:0,d:1e9}];moral=9;ennemis.length=0;for(let i=0;i<5;i++){naitre({t:i?'fantassin':'char',x:.5,d:0});const e=ennemis[i];e.x=(mission.type==='fort'?FX:W/2)+i*9-18;e.y=mission.type==='fort'?FY-60:mission.type==='convoi'?routeC(e.x)-60:YF-60}var tous=[...ennemis];perdreMoral(1);var loin0=Math.max(...charge.h.map(h=>loinDuBut(h.x,h.y)))`);
    vrai(f('loin0') < 20, m + ' : ils sortent de chez nous'); f('var pire=0,vif=tous.length;for(let i=0;i<60*5&&charge;i++){T+=1/60;charger(1/60);const v=tous.filter(e=>!e.mort).length;if(v<vif){vif=v;pire=Math.max(pire,Math.min(...charge?.h.filter(h=>h.etat===2).map(h=>Math.min(...tous.filter(e=>e.mort).map(e=>dst(e,h))))))}}');
    vrai(f('pire') < 16, m + ' : tué de loin'); vrai(f("tous.slice(1).every(e=>e.mort)"), m); vrai(f('tous[0].pv<tous[0].max*.6&&!tous[0].mort'), m + ' : le char est abîmé, pas détruit'); egal(f('charge'), null, m); }
});
test('niveau 2 : chaque unité a son action, et les neuf se vérifient', () => {
  const ids = json('Object.keys(DEFENSES).filter(k=>!DEFENSES[k].trait)'); for (const k of ids) vrai(json(`!!NIVEAU2['${k}']&&NIVEAU2['${k}'].txt.length<48`), k);
  egal(f("statsDef('mitrailleuse',1).rafale"), 8); egal(f("statsDef('mitrailleuse',0).rafale"), 5); egal(f("statsDef('canon',1).tour/statsDef('canon',0).tour"), 2); vrai(f("statsDef('auto',1).v>statsDef('auto',0).v*1.7"));
  const essai = (id, dist, t = 8, lourd = '') => json(`(()=>{nouvellePartie('somme',4);gagnees=99;argent=9999;H.fill(0);arbres.length=0;decor.length=0;heure=12;const d={k:1,id:'${id}',x:W/2,y:640,ox:W/2,oy:640,niv:1,base:0,spe:-1,a:-PI/2,orient:-PI/2,cap:-PI/2,w:0,cd:0,tc:0,tm:0,gr:undefined,gaz:0,pv:300,mal:0,rec:0,ne:-9};delete d.gr;defs.length=0;defs.push(d);ennemis.length=0;ennemis.push({t:'fantassin',x:W/2,y:640-${dist},pv:1e6,max:1e6,a:PI/2,k:.5,c:0,vu:9,p:0,cd:99,v:0});phase='vague';let n=0,b=0;const o_=obus.length;let vus=new Set();for(let i=0;i<60*${t};i++){T+=1/60;const a=balles.length;defenseTick(d,1/60);b+=balles.length-a;for(const o of obus)vus.add(o)}const r={obus:vus.size,balles:b,y:d.y};obus.length=0;balles.length=0;return r})()`);
  vrai(essai('tirailleurs', 60).obus >= 1, 'grenades'); egal(essai('crapouillot', 100, 4).obus % 2, 0); vrai(essai('crapouillot', 100, 4).obus >= 2, 'coup double'); vrai(essai('schneider', 60).balles >= 4, 'mitrailleuse de caisse'); vrai(essai('section', 70, 3).y < 625, 'la section charge');
  f("nouvellePartie('somme',4);gagnees=99;argent=9999;for(let i=0;i<60&&!defs.length;i++)poser('sapeurs',X0+60+i*5,640)"); const av = f('argent-prixNiveau("sapeurs",0)'); f('ameliorer(defs[0])'); egal(f("defs.filter(d=>d.id==='fougasse').length"), 2); egal(f('argent'), av);
});
test('plus de barbelés (0.35.0) : ni défense, ni sapeur ennemi, et une vieille partie se finit quand même', () => {
  vrai(!json('Object.keys(DEFENSES)').includes('barbeles')); vrai(!json('Object.keys(ENNEMIS)').includes('sapeur')); vrai(json('Object.values(FRONTS).flatMap(f=>f.troupe.map(t=>!!ENNEMIS[t[0]]))').every(Boolean));
  assert.deepEqual(json("compsDe(['depot','fils','charges'])"), ['depot', 'nuit', 'charges']);
  f("nouvellePartie('meuse',5,['depot','nuit'],99);argent=999;poser('canon',voies.places[4].x,voies.places[4].y);var v35={...etatPartie(),fils:[{x:300,y:300,v:0,pv:1}],comps:['depot','fils']};v35.prochaine=[{...v35.prochaine[0],t:'sapeur'}];restaurer(v35)");
  egal(f('prochaine[0].t'), 'fantassin'); egal(f('MODS.nuit'), .6); f("vague=1;defs.find(d=>d.id==='canon').pv=1;finVague()"); vrai(f("(d=>d.pv>st(d).pv*.55)(defs.find(d=>d.id==='canon'))"));
});
test('au repos : une défense suit d’elle-même l’ennemi le plus proche, puis revient face au front', () => {
  f("nouvellePartie('meuse',5,[],99);argent=9999;poser('canon',voies.places[4].x,voies.places[4].y)"); const m = (x, y) => f(`(()=>{const d=defs.find(d=>d.id==='canon');ennemis.length=0;${x === null ? '' : `ennemis.push({x:d.x+${x},y:d.y+${y}},{x:d.x+900,y:d.y})`};return versQui(d)-(${x === null ? 'orientDe(d.x,d.y)' : `Math.atan2(${y},${x})`})})()`);
  egal(m(-300, 200), 0); egal(m(300, -500), 0); egal(m(null), 0); f('ennemis.length=0');
});
test('gaz : une bouteille ouverte fait un nuage, cassée avant elle endort les siens, et le vent tourne', () => {
  f("nouvellePartie('saillant',3)"); egal(f('evenement(1)'), 'gaz'); vrai(f("prochaine.some(g=>g.t==='gazier')")); egal(f("Object.keys(MISSIONS).filter(m=>Object.values(MISSIONS[m].ev).includes('gaz')).join()"), 'saillant');
  f("phase='vague';vague=1;file=[{t:'fantassin',d:1e9}];const G=(x,y,t)=>ennemis.push({t,x,y,pv:26,max:26,a:PI/2,k:.5,c:0,vu:9,p:0,cd:99,ne:0,r:0});G(W/2,480,'gazier');G(W/2+6,484,'fantassin')"); f('toucher(ennemis[0],999)'); egal(f('gazs.length'), f('GAZ.casse')); f('gazTick(1/60)'); vrai(f('ennemis.find(e=>e.t==="fantassin").endormi>0'));
  f("gazs=[];ennemis=[];ennemis.push({t:'gazier',x:W/2,y:480,pv:26,max:26,a:PI/2,k:.5,c:0,vu:9,p:0,cd:99,ne:0,r:0});for(let i=0;i<60*GAZ.ouvre+2;i++)ouvrir(ennemis[0],1/60)"); egal(f('gazs.length'), f('GAZ.plein')); vrai(f('ennemis[0].vide'));
  egal(f('vent.s'), 1); egal(f("['saillant','caillebotis'].map(m=>+!!AMBIANCES[m].manche).join()"), '1,0'); f('for(let i=0;i<60*16;i++)ventTick(1/60)'); egal(f('vent.s'), -1); egal(f("compsDe(['masques','fils']).join()"), 'volonte,nuit');
  for (const e of json("[...Object.values(MISSIONS),MISSIONS.treve,MISSIONS.usine].flatMap(m=>Object.entries(m.ev).map(([n,e])=>n<=m.vagues?e:'trop tard'))")) vrai(['gaz', 'barrage', 'avion'].includes(e), e);
});
test('moins de vagues, même bataille : la dernière a la force et les caisses de l’ancienne', () => {
  for (const [id, m] of json('Object.entries(MISSIONS)')) { f(`nouvellePartie('${id}',5)`); egal(f('rang(mission.vagues)'), m.av + m.depart); egal(f('rang(1)'), 1 + m.depart); vrai(m.vagues >= 4 && m.vagues <= 8); }
});
test('héros : hors de l’arsenal, blessé puis de retour, aura, pouvoirs, niveaux', () => {
  vrai(!json('arsenal()').includes('capitaine')); f("nouvellePartie('meuse',5,[],99,'normal',{},{id:'capitaine',niv:3})"); vrai(f('!!leHeros()')); egal(f('statsDef("capitaine",0).pv'), Math.round(190 * 1.36)); vrai(f('pouvoir()'), 'refusé en préparation');
  f("argent=999;for(let i=0;i<80&&defs.length<2;i++)poser('tirailleurs',leHeros().ox-40+i*3,leHeros().oy-30);leHeros().x=defs[1].x+20;leHeros().y=defs[1].y"); vrai(f('elanDe(defs.find(d=>d.id==="tirailleurs"))>1.2')); f("lancerVague()"); egal(f('pouvoir()'), ''); vrai(f('hero.t>30')); egal(f('elanDe(defs[0])'), 1.7);
  f('blesserDef(leHeros(),1e5)'); egal(f('hero.blesse'), 1); vrai(f('!leHeros()')); egal(f('stats.perdues'), 0); f('finVague()'); vrai(f('!!leHeros()')); egal(f('hero.blesse'), 0);
  f("nouvellePartie('meuse',5,[],99,'normal',{},{id:'tireuse',niv:1});phase='vague';ennemis.length=0;for(const t of['fantassin','char','fantassin'])ennemis.push({t,x:leHeros().x,y:leHeros().y-120,pv:ENNEMIS[t].pv,max:ENNEMIS[t].pv,a:PI/2,k:.5,c:0,vu:0,p:0,cd:9,v:0})"); egal(f('pouvoir()'), ''); egal(f('hero.salve.l.map(e=>e.t).join()'), 'char,char,char,fantassin,fantassin'); egal(f('etatPartie().hero.t'), 0, 'une salve coupée se rejoue'); egal(f('etatPartie().hero.salve'), null);
  f("for(const e of ennemis)e.cd=99;globalThis.__salve=ennemis.slice();for(let i=0;i<120;i++)salveTick(1/60)"); egal(f('globalThis.__salve.filter(e=>e.mort).length'), 3); egal(f('hero.salve'), null); vrai(f('hero.t>30'));
  egal(json('[0,29,30,100,999].map(niveauHeros)').join(), '1,1,2,3,5'); egal(json('etatPartie().hero.id'), 'tireuse');
});
const ATLAS_ = readFileSync(new URL('../js/atlas.js', import.meta.url), 'utf8');
test('dynamiteur, infirmière, costaud : chacun son pouvoir', () => {
  const debut = (id, t, dy) => f(`nouvellePartie('meuse',5,[],99,'normal',{},{id:'${id}',niv:2});phase='vague';ennemis.length=0;for(const t of ${JSON.stringify(t)})ennemis.push({t,x:leHeros().x,y:leHeros().y-${dy},pv:900,max:900,a:PI/2,k:.5,c:0,vu:0,p:0,cd:9,v:0})`);
  debut('dynamiteur', ['fantassin', 'fantassin'], 200); egal(f('pouvoir()'), ''); egal(f('hero.meche.l.length'), 8); f('for(let i=0;i<30;i++)mecheTick(1/60)'); vrai(f('ennemis.every(e=>e.sonne>0)'), 'figés de peur'); egal(f('etatPartie().hero.t'), 0, 'une mèche coupée se rejoue'); f('for(let i=0;i<60*5;i++)mecheTick(1/60)'); vrai(f('ennemis.every(e=>e.pv<900)'), 'tous touchés'); egal(f('hero.meche'), null);
  debut('infirmiere', ['fantassin'], 200); vrai(f('pouvoir()'), 'refusé si tout va bien'); f('moral=5'); egal(f('pouvoir()'), ''); egal(f('etatPartie().hero.t'), 0, 'des secours coupés se rejouent'); f('for(let i=0;i<60*4;i++)soinTick(1/60)'); egal(f('moral'), 7); egal(f('hero.soin'), null);
  debut('infirmiere', ['fantassin'], 300); f("argent=9999;for(const q of voies.places.slice(0,4))poser('tirailleurs',q.x,q.y);for(const d of defs.filter(d=>d.id==='tirailleurs').slice(0,3)){d.niv=1;blesserDef(d,1e6)}argent=50"); egal(f("defs.filter(d=>d.id==='tirailleurs').length"), 1); egal(f('tombees.length'), 3); egal(f('etatPartie().tombees.length'), 3);
  egal(f('pouvoir()'), '', 'elle sert même quand personne n’est blessé'); f('for(let i=0;i<60*5;i++)soinTick(1/60)'); egal(f("defs.filter(d=>d.id==='tirailleurs').length"), 4, 'trois se relèvent au niveau 2'); egal(f("defs.filter(d=>d.niv===1).length"), 3, 'avec leur niveau'); egal(f('argent'), 50, 'sans rien payer'); f('moral=5'); f('finVague()'); egal(f('moral'), 6);
  debut('costaud', ['fantassin'], 600); vrai(f('pouvoir()'), 'refusé s’ils sont trop loin'); debut('costaud', ['fantassin', 'char', 'colosse'], 120); egal(f('pouvoir()'), '', 'il va les chercher'); f('for(let i=0;i<60*1.1;i++)sautTick(1/60)'); vrai(f('hero.saut.boum>0')); vrai(f('ennemis[2].y>leHeros().y-40'), 'il est au milieu d’eux'); egal(json('ennemis.map(e=>e.sonne||0)').join(), '4,4,0'); vrai(f('Math.hypot(ennemis[0].x-ennemis[1].x,ennemis[0].y-ennemis[1].y)>10'), 'le soldat vole, le char ne recule pas'); f('for(let i=0;i<60*4;i++)sautTick(1/60)'); egal(f('hero.saut'), null); vrai(f('leHeros().va'), 'puis il rentre à son poste');
  egal(f('xpRecrue({capitaine:181})'), 90);
  for (const k of json('Object.keys(HEROS)')) { for (const n of [f(`HEROS.${k}.pouvoir.ic`), `h_${k}_marche`, `h_${k}_tir`]) vrai(ATLAS_.includes('"' + n + '"') || DEB[n], n); }
});
test('cartes pouvoir : une proposée tôt, une seule en mission, et chacune agit', () => {
  for (let g = 1; g < 60; g++) { const b = {}; for (let i = 0; i < 15; i++) { const o = json(`offreBonus(${JSON.stringify(b)},${g})`); if (i === 1) vrai(o.some(k => json(`!!BONUS['${k}'].p`)), 'graine ' + g); const k = o.find(k => json(`!!BONUS['${k}'].p`) && !b[k]) || o[g % 3]; b[k] = (b[k] || 0) + 1; } egal(json(`Object.keys(bonusPour(${JSON.stringify(b)},'genie')).filter(k=>BONUS[k].p).length`), 1); }
  f("nouvellePartie('meuse',5,[],99,'normal',{fumee:2,appui:3,ravitaille:1,genie:3})"); vrai(f("jouerCarte('fumee')")); f("lancerVague();argent=0"); egal(f("jouerCarte('ravitaille')"), ''); egal(f('argent'), 50); vrai(f("jouerCarte('ravitaille')"), 'attente');
  f("jouerCarte('fumee',300,500);ennemis.push({t:'fantassin',x:300,y:500,pv:9,max:9,a:0,k:.5,c:0,vu:0,p:0,cd:0,v:0});ennemiTick(ennemis[ennemis.length-1],1/60)"); egal(f('ennemis[ennemis.length-1].fumee'), true); vrai(f('ennemis[ennemis.length-1].cd>0')); const n = f('obus.length'); f("jouerCarte('appui',300,400)"); egal(f('obus.length') - n, 9);
  f("argent=999;for(let i=0;i<60&&!defs.length;i++)poser('tirailleurs',X0+60+i*5,660);defs[0].pv=1;jouerCarte('genie')"); egal(f('defs[0].pv'), f('st(defs[0]).pv')); egal(f("refusCarte('genie').includes('encore')"), true);
});
test('affiches : une par mission, complète', () => {
  const src = readFileSync(new URL('../data/affiches.js', import.meta.url), 'utf8'), A = new Function(src.replace("'use strict';", '') + ';return AFFICHES')();
  for (const id of json('Object.keys(MISSIONS)').concat('titre')) { vrai(A[id], id); egal(A[id].ciel.length, 6, id); vrai(A[id].plans.length && A[id].pres && A[id].lum && A[id].nu, id); }
});

test('chacun tombe avec ses habits : un corps et une chute par troupe à pied', () => {
  for (const [k, c] of Object.entries(json('ENNEMIS'))) if (/^e_/.test(c.sprite) && !c.lourd && !c.machine && k !== 'cavalier') { egal(DEB[c.sprite + '_mort']?.length, 8, k); egal(DEB[c.sprite + '_chute']?.length, 24, k); }
  f("nouvellePartie('fort',5);ennemis=[];naitre({t:'flamme',x:.5,d:0});toucher(ennemis[0],1e5)"); egal(f('morts.at(-1).n'), 'e_flamme_mort');
});
test('les mines offertes par un bonus sortent même avant de savoir en poser', () => { f("nouvellePartie('meuse',5,[],2,'normal',{mines:1})"); vrai(f('!acces("fougasse")')); egal(f("defs.filter(d=>d.id==='fougasse').length"), 3); vrai(f("refusLieu('fougasse',X0+140,400)") !== ''); });
test('vue debout : neuf essences à cinq états, et quatre images par objet', () => {
  const src = readFileSync(new URL('../js/debout-atlas.js', import.meta.url), 'utf8'), D = new Function(src.replace("'use strict';", '') + ';return DEBOUT')();
  for (const e of ['chene', 'hetre', 'bouleau', 'peuplier', 'saule', 'platane', 'pommier', 'sapin', 'pin']) for (const a of ['jeune', 'adulte', 'vieux', 'mort', 'brule']) vrai(D.frames['ar_' + e + '_' + a], e + ' ' + a);
  for (const n in D.var) egal(D.frames[n].length, D.var[n] * 4, n);
  for (const id of json('Object.keys(MISSIONS)')) for (const n of json(`(()=>{nouvellePartie('${id}',3,[],99,'normal',{},{id:'capitaine',niv:1});return [...new Set(decor.map(d=>d.n))]})()`)) vrai(D.frames[n], id + ' ' + n);
});

test('textes : cœurs et caisses, et des fiches courtes', () => {
  const t = json("[...Object.values(MISSIONS).map(m=>m.txt),...Object.values(TYPES).map(m=>m.but),...Object.values(DEFENSES).map(m=>m.txt),...Object.values(ENNEMIS).map(m=>m.txt+' '+m.conseil),...Object.values(COMPETENCES).map(m=>m.txt),...Object.values(BONUS).map(m=>m.dit(m.n[0])),...Object.values(HEROS).flatMap(m=>[m.txt,m.pouvoir.txt])]");
  for (const x of t) { vrai(!/moral|matériel|fougasse/i.test(x), x); vrai(x.split(/\s+/).length <= 18, x); }
});
test('les corps s’effacent, et le capitaine n’aide que ses voisins', () => {
  f("nouvellePartie('meuse',5,[],99,'normal',{},{id:'capitaine',niv:1});morts=[{n:'de_mort',i:0,x:300,y:300,ap:0,fin:T+1}]"); f('for(let i=0;i<30;i++)tick(1/60)'); egal(f('morts.length'), 1); f('for(let i=0;i<60;i++)tick(1/60)'); egal(f('morts.length'), 0);
});
test('missions secrètes : hors des quinze, ouvertes par les lanternes et les étoiles', () => {
  egal(f('Object.keys(MISSIONS).length'), 15); for (const id of ['treve', 'usine']) { vrai(f(`!!MISSIONS.${id}&&!!AMBIANCES.${id}&&!Object.keys(AMBIANCES).includes('${id}')`)); f(`nouvellePartie('${id}',7);prochaine=composerVague(3)`); vrai(f('prochaine.every(g=>{const o=depart(g),t=trajet(o.x,o.y,fluxP);return t.length<520&&arrive(t[t.length-2],t[t.length-1],8)})'), id); }
  egal(f("ouverte('treve',{},{col:1})"), false); egal(f("ouverte('treve',{},Object.fromEntries(Object.keys(LANTERNES).map(k=>[k,1])))"), true);
  egal(f("ouverte('usine',{crete:{e:3}},{})"), false); egal(f("ouverte('usine',Object.fromEntries(Object.keys(MISSIONS).map(k=>[k,{e:2}])),{})"), true);
  egal(f("totalEtoiles({treve:{e:3}})"), 0); egal(f("gagneesDe({usine:{e:3}})"), 0); vrai(f("Object.keys(LANTERNES).every(k=>MISSIONS[k])"));
});
test('usine : un fourneau détruit ne fabrique plus rien, trois appellent le Colosse', () => {
  f("nouvellePartie('usine',5);vague=2;prochaine=composerVague(3);var a_=prochaine.length;toucherFour(fours[0],1e6);toucherFour(fours[1],1e6);var p_=composerVague(3)"); vrai(f('p_.every(g=>fourDe(g)===2)&&p_.length>0')); vrai(f("p_.every(g=>(g.s||0)<=1)"));
  f("toucherFour(fours[2],1e6);phase='vague';vague=3;moralV=moral;finVague()"); egal(f('vague'), f('mission.vagues-1')); vrai(f("prochaine.length===1&&prochaine[0].t==='colosse'"));
});
test('trêve : touché, un ennemi rit et rentre chez lui', () => {
  f("nouvellePartie('treve',5);phase='vague';vague=1;naitre({t:'fantassin',x:W/2,y:40,c:0});ennemis[0].y=400;toucher(ennemis[0],999)"); egal(f('morts[morts.length-1].n'), 'rire'); const n = f('arbres.length+decor.length'); f('boum(W/2,400,14,40,true)'); egal(f('arbres.length+decor.length'), n);
});
test('le petit robot ne sort que si l’usine est gagnée', () => { f("nouvellePartie('meuse',5)"); egal(f("acces('robot')"), false); f("nouvellePartie('meuse',5,[],99,'normal',{},null,cadeauxDe({usine:{e:1}}))"); egal(f("acces('robot')"), true); });

group('routes et ronds');
const VOIES_ = json('Object.keys(VOIES)');
test('les quinze missions ont leurs routes, toutes différentes', () => { assert.deepEqual(VOIES_.slice().sort(), json('Object.keys(MISSIONS)').sort()); assert.equal(new Set(VOIES_.map(id => { f(`nouvellePartie('${id}',5)`); return f("JSON.stringify([voies.entrees,voies.routes.map(l=>l.filter((_,i)=>i%30<2).map(v=>Math.round(v/40)))])"); })).size, 15); });
for (const id of VOIES_) test(`${id} : chaque route va jusqu’au but, reste sur son tracé et passe l’eau par un pont`, () => {
  for (const g of [1, 5]) { f(`nouvellePartie('${id}',${g})`);
    const r = json(`voies.routes.map((l,r)=>{const p=pointsDe(l),t=trajetDe({r}),n=t.length;let hors=0,mur=0,eau=0;for(let i=0;i<n;i+=2){const x=t[i],y=t[i+1],fort=mission.type==='fort'&&Math.hypot(x-FX,y-FY)<95,bord=x<X0-20||x>X1+20;if(!fort&&y>60&&y<YF-24&&Math.min(...p.slice(1).map(([c,d],j)=>{const[a,b]=p[j],u=c-a,v=d-b,e=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));return Math.hypot(a+u*e-x,b+v*e-y)}))>22)hors++;if(!fort&&!bord&&mAt(x,y)===PIERRE&&hAt(x,y)>1.15)mur++;if(!bord&&eauAt(x,y)>.6)eau++}return{hors,mur,eau,fin:arrive(t[n-2],t[n-1],10)}})`);
    r.forEach((q, i) => assert.deepEqual(q, { hors: 0, mur: 0, eau: 0, fin: true }, `graine ${g}, route ${i} ${JSON.stringify(q)}`)); } });
test('le Colosse qui passe coûte des cœurs en facile et en normal, et tout en dur', () => { for (const [d, reste] of [['facile', 10], ['normal', 7], ['dur', 0]]) { f(`nouvellePartie('crete',3,[],99,'${d}');lancerVague();file=[];ennemis=[]`); f("vague=12;file=[{t:'colosse',x:FX,y:FY-60,r:0,c:0,f:-1,d:0}];tVague=1;for(let i=0;i<120;i++)tick(1/60);for(const e of ennemis){e.x=FX;e.y=FY}for(let i=0;i<30;i++)tick(1/60)"); assert.equal(f('stats.passes'), 1, d); assert.equal(f('moral'), reste, d); } });
test('un groupe se partage entre les branches de son arrivée, et les assauts changent d’arrivée', () => {
  f("nouvellePartie('col',5);lancerVague()"); assert.deepEqual(json('[...new Set(file.map(q=>q.r))].sort()'), [0, 1, 2]);
  f("nouvellePartie('voie',5);vague=5;prochaine=composerVague(6)"); assert.equal(f('new Set(prochaine.map(g=>g.e)).size'), 3); f('vague=5;lancerVague()'); assert.ok(f('file.some(q=>q.x<X0)&&file.some(q=>q.x>X1)&&file.some(q=>q.y<60)')); });
test('chaque mission a ses emplacements, tous utilisables, et ses routes peintes quelle que soit la mission d’avant', () => { for (const id of VOIES_) for (const g of [2, 6]) { f("nouvellePartie('meuse',3)"); f(`nouvellePartie('${id}',${g});gagnees=99;argent=9999;ennemis=[]`);
  const n = f('voies.places.length'); assert.ok(n >= 9, id + ' ' + n); assert.deepEqual(json("voies.places.map(p=>refusLieu('tirailleurs',p.x,p.y)).filter(Boolean)"), [], id + ' ' + g);
  assert.ok(f("voies.places.every(p=>surRoute(p.x,p.y)>=26&&voies.places.every(q=>q===p||dst(p,q)>50))"), id); assert.ok(f("voies.places.every(p=>mAt(p.x,p.y)===TERRE)"), id);
  assert.ok(f("(()=>{const l=voies.routes[0];for(let i=0;i<l.length;i+=20)if(l[i+1]>60&&l[i+1]<840&&surRoute(l[i],l[i+1])>3)return false;return true})()"), 'route ' + id); } });
test('un pont tombé envoie la route par la rive, jusqu’au pont voisin', () => { f("nouvellePartie('meuse',5);var pontR_=ponts[0];sauterPont(pontR_);chemins()"); assert.ok(f("(()=>{const t=trajetDe({r:0});let ok=false;for(let i=0;i<t.length;i+=2){if(Math.abs(t[i]-ponts[0].x)<14&&Math.abs(t[i+1]-ponts[0].y)<20)return false;if(Math.abs(t[i]-ponts[1].x)<14&&Math.abs(t[i+1]-ponts[1].y)<20)ok=true}return ok&&arrive(t[t.length-2],t[t.length-1],10)})()")); });
test('une défense perdue laisse une trace à sa place, un piège non, et rien ne se sauve', () => {
  f("nouvellePartie('meuse',5);argent=9999;var q_=voies.places[0];poser('tirailleurs',q_.x,q_.y);blesserDef(defs[0],1e5)");
  assert.equal(f('pertes.length'), 1); assert.equal(f('pertes[0].id'), 'tirailleurs'); assert.equal(f('Math.hypot(pertes[0].x-q_.x,pertes[0].y-q_.y)<1'), true);
  assert.equal(f("refus('tirailleurs',q_.x,q_.y)"), ''); assert.equal(f("'pertes' in etatPartie()"), false);
  f("poser('tirailleurs',q_.x,q_.y);blesserDef(defs[0],1e5)"); assert.equal(f('pertes.length'), 1); f("nouvellePartie('meuse',5)"); assert.equal(f('pertes.length'), 0); });
test('les ronds sont espacés, à côté de la route, et à portée d’un tir', () => { f("nouvellePartie('meuse',5)"); assert.ok(f('voies.places.every(p=>surRoute(p.x,p.y)>24&&surRoute(p.x,p.y)<60&&voies.places.every(q=>q===p||dst(p,q)>50))')); });
test('une défense ne se pose que sur un rond, un piège que sur la route', () => {
  f("nouvellePartie('meuse',5);argent=9999;var lieuR_=voies.places[0]"); assert.ok(f("refus('tirailleurs',lieuR_.x+60,lieuR_.y+40)")); assert.equal(f("poser('tirailleurs',lieuR_.x+9,lieuR_.y-6)"), ''); assert.ok(f('defs[0].x===lieuR_.x&&defs[0].y===lieuR_.y')); assert.ok(f("refus('mitrailleuse',lieuR_.x,lieuR_.y)"), 'déjà pris');
  assert.ok(f("refus('fougasse',X0+140,250)")); assert.ok(f("(()=>{const t=trajetDe({x:.5}),i=t.length>>2<<1;return refus('fougasse',t[i],t[i+1])===''})()")); f('demonter(defs[0])'); assert.equal(f("refus('mitrailleuse',lieuR_.x,lieuR_.y)"), ''); });
test('les routes se sauvent, et une bataille d’avant les routes se finit avec les anciennes règles', () => { f("nouvellePartie('meuse',5);var s_=JSON.parse(JSON.stringify({...etatPartie(),H:0,M:0,N:0,wat:0,mud:0}));for(const k of['H','M','N','wat','mud'])s_[k]=etatPartie()[k].slice()"); const t = f("trajetDe({r:0}).join()"); f('restaurer(s_)'); assert.equal(f("trajetDe({r:0}).join()"), t); f('delete s_.voies;restaurer(s_)'); assert.equal(f('voies'), null); f("argent=999"); assert.ok(f("trajetDe({x:.5}).length>20&&!aPlaces()")); });
group('niveau 4');
test('une seule unité de chaque sorte au niveau 4, et la spécialité reste', () => {
  f("nouvellePartie('meuse',5);argent=99999;for(let i=0;i<2;i++){const q=voies.places[i];poser('canon',q.x,q.y);ameliorer(defs[i]);ameliorer(defs[i],1)}"); assert.equal(f('ameliorer(defs[0],0)'), ''); assert.deepEqual(json('[defs[0].niv,defs[0].spe]'), [3, 1]);
  assert.equal(f('suite(defs[1])'), 0); assert.match(f('ameliorer(defs[1],1)'), /seule/); f('demonter(defs[0])'); assert.ok(f('suite(defs[0])>0')); assert.equal(f("debloque('niveau4',5)||!debloque('niveau4',6)"), false); });
test('chaque niveau 4 a son effet, son texte court et tourne une vague sans erreur', () => { for (const id of json('Object.keys(NIVEAU4)')) for (const k of [0, 1]) {
  assert.ok(f(`Object.keys(NIVEAU4['${id}'][${k}]).length===3&&NIVEAU4['${id}'][${k}].txt.split(' ').length<=8`), id + k);
  f(`nouvellePartie('meuse',5,[],99,'normal',{},null,cadeauxDe({usine:{e:1}}));argent=99999;var p4_=voies.places[2];poser('${id}',p4_.x,p4_.y);if(!defs.length)poser('${id}',p4_.x,p4_.y+60);`); 
  if (!f('defs.length')) f(`(()=>{for(let y=300;y<800&&!defs.length;y+=20)for(let x=X0+20;x<X1-20&&!defs.length;x+=20)poser('${id}',x,y)})()`);
  f(`ameliorer(defs[0]);ameliorer(defs[0],${k});ameliorer(defs[0],${k})`); assert.equal(f('defs[0]&&defs[0].niv'), 3, id); f(`lancerVague();for(let i=0;i<14;i++){naitre({t:i%5?'fantassin':'char',x:defs[0].x+20+i*3,y:defs[0].y-60,c:0});const e=ennemis[ennemis.length-1];e.y=defs[0].y-50-i*3}for(let i=0;i<900;i++)tick(1/60)`); assert.ok(f('ennemis.every(e=>isFinite(e.x)&&isFinite(e.y)&&isFinite(e.pv))'), id + k); } });
test('l’usine des sapeurs sauve une défense par vague, pas deux', () => { f("nouvellePartie('meuse',5);argent=99999;var p4_=voies.places.slice().sort((a,b)=>dst(a,voies.places[0])-dst(b,voies.places[0]));poser('sapeurs',p4_[0].x,p4_[0].y);poser('canon',p4_[1].x,p4_[1].y);ameliorer(defs[0]);ameliorer(defs[0],0);ameliorer(defs[0],0);defs=defs.filter(d=>d.id!=='fougasse');defs[1].x=defs[0].x+30;defs[1].y=defs[0].y;blesserDef(defs[1],1e5)"); assert.equal(f('defs.length'), 2); f('blesserDef(defs[1],1e5)'); assert.equal(f('defs.length'), 1); });

test('chaque fort a son dessin, en six pièces', () => { for (const id of json("Object.keys(MISSIONS).filter(k=>MISSIONS[k].type==='fort')")) for (const p of ['sol', 'hg', 'hd', 'bg', 'bd', 'c']) vrai(DEB['f_' + id + '_' + p], id + ' ' + p); });
test('rien ne traîne dans un fort, aucun foyer devant ses murs', () => { for (const id of ['redoute', 'fort', 'casemates', 'crete']) for (const g of [5, 6, 7]) egal(f(`nouvellePartie('${id}',${g},[],99);decor.filter(d=>d.n!=='tourelle'&&d.n!=='drapeau'&&Math.abs(d.x-FX)<84&&Math.abs(d.y-FY)<80||d.n==='feu'&&d.x>FX&&d.x<FX+165&&Math.abs(d.y-FY)<84).length`), 0, id); });
