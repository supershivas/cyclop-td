// node outils/essais/filmer-carte.cjs <dossier> [secondes] [planche] [avant] : filme la carte du monde avec la brume (avant : telle qu'elle est en jeu)
const {chromium}=require('playwright'),{spawn}=require('child_process');const[,,O,DUR='14',MODE='',AV='']=process.argv;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));await p.goto('http://localhost:8123/index.html');await p.waitForFunction('window.pret===1&&intro.img');
if(AV!=='avant')await p.addScriptTag({path:__dirname+'/carte-brume.js'});
await p.evaluate(()=>{window.TEST=1;const R=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;intro.actif=false;$('essai').onclick();nouvelleLecon=()=>'';window.CAMP=n=>{campagne.etoiles=Object.fromEntries(Object.keys(MISSIONS).slice(0,n).map(k=>[k,{e:2,v:6}]));campagne.lanternes={};ecranCarte();for(const e of document.querySelectorAll('.discret'));};
 campagne.vuC=undefined;CAMP(3);preparerCarte();campagne.vuC=Object.keys(MISSIONS).filter(k=>ouv(k));window.ANIM=[];});
const pl=MODE==='planche',ff=pl?null:spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','-','-vf','crop=1266:584:0:0','-c:v','libx264','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',O+'/carte-'+(AV||'brume')+'.mp4']);let n=0,ms=0,k=0;
for(let i=0;i<DUR*24;i++){const s=await p.evaluate(i=>{if(i===4*24)CAMP(5),preparerCarte();const t=performance.now();animerCarte(1/24);return performance.now()-t},i);if(s>1){ms+=s;k++}
 if(pl){if(i%(DUR*2|0)===0&&n<12)await p.screenshot({path:O+'/w-carte'+String(n++).padStart(2,'0')+'.png'});continue}
 const f=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(f))await new Promise(r=>ff.stdin.once('drain',r))}
if(ff){ff.stdin.end();await new Promise(r=>ff.on('close',r))}console.log('carte',(ms/k).toFixed(1),'ms par image');await b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)})
