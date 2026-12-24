// Enregistre le son d'une vraie bataille, sans haut-parleur : node outils/ecouter.mjs <sortie.wav> [secondes] [mission] [meteo]
// Le contexte audio du jeu est remplacé par un rendu hors ligne ; la simulation avance pas à pas avec lui.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
let chromium; for (const d of [process.cwd() + '/', '/opt/npm-tools/node_modules/']) try { chromium = createRequire(d)('playwright').chromium; break; } catch { }
const [sortie = 'bataille.wav', duree = 40, mission = 'coquelicots', meteo = ''] = process.argv.slice(2), R = process.env.JEU || process.cwd();
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json' };
const sv = http.createServer((q, r) => fs.readFile(path.join(R, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[q.url.split('?')[0].split('.').pop()] || 'text/html' }); r.end(d); })).listen(0);
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.error('erreur', e.message));
await p.addInitScript(d => { window.AudioContext = function () { const o = new OfflineAudioContext(2, 44100 * d, 44100); window.HORS = o; Object.defineProperty(o, 'state', { get: () => 'running' }); return o; }; }, +duree);
await p.goto(`http://localhost:${sv.address().port}/`); await p.waitForFunction('window.pret'); await p.waitForTimeout(1500);
const s = await p.evaluate(async ([d, m, w]) => {
  window.TEST = 1; await new Promise(r => setTimeout(r, 300)); nouvellePartie(m, 7, []); peindre(0, 0, W, HT); entrer(); centrer(W / 2, 640); if (w) { meteo = w; tMeteo = 999; pluieF = METEOS[w].p || 0; } S.init();
  argent = 1500; for (let i = 0; i < 90 && defs.length < 9; i++) poser(['tirailleurs', 'mitrailleuse', 'canon', 'crapouillot'][i % 4], 204 + (i * 53) % 300, 640 + (i * 37) % 150); vague = 5; prochaine = composerVague(6);
  const o = HORS, pas = 128 * 14 / 44100; let lance = 0;
  for (let t = pas; t < d - .1; t += pas) { const q = t; o.suspend(q).then(() => { if (q > 5 && !lance) { lance = 1; lancerVague(); } if (q > 24 && lance === 1) { lance = 2; tirsPrets = 0; if (ennemis[0]) artillerie(ennemis[0].x, ennemis[0].y); } for (let k = pas; k > 0; k -= 1 / 60) tick(Math.min(k, 1 / 60)); o.resume(); }); }
  const r = await o.startRendering(), g = r.getChannelData(0), h = r.getChannelData(1), u = new Int16Array(g.length * 2); let max = 0; for (let i = 0; i < g.length; i++) { max = Math.max(max, Math.abs(g[i]), Math.abs(h[i])); u[2 * i] = Math.max(-1, Math.min(1, g[i])) * 32767; u[2 * i + 1] = Math.max(-1, Math.min(1, h[i])) * 32767; }
  let t = ''; const v = new Uint8Array(u.buffer); for (let i = 0; i < v.length; i += 32768) t += String.fromCharCode(...v.subarray(i, i + 32768)); return { max, b: btoa(t), tues: stats.tues };
}, [+duree, mission, meteo]);
const d = Buffer.from(s.b, 'base64'), h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
fs.writeFileSync(sortie, Buffer.concat([h, d])); console.log(sortie, 'crête avant écrêtage', s.max.toFixed(2), 'tués', s.tues); await b.close(); sv.close();
