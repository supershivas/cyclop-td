// Version affichée et mise à jour automatique (conventions, sections 2 et 4).
import { startUpdateCheck, loadChangelog } from './lib/app-update.js?v=0.47.0';
const $ = i => document.getElementById(i);
try {
  const r = await fetch('version.json', { cache: 'no-store' });
  if (r.ok) $('version').textContent = 'Version ' + (await r.json()).version;
  const l = await loadChangelog();
  $('journal').replaceChildren(...l.slice(0, 1).flatMap(e => { const b = document.createElement('b'), u = document.createElement('ul'); b.textContent = e.version + (e.date ? ', ' + e.date : ''); u.append(...(e.items || e.changes || []).map(t => { const li = document.createElement('li'); li.textContent = t; return li; })); return [b, u]; }));
  $('histo').hidden = !l.length;
  startUpdateCheck({ isBusy: () => etat === 'jeu' && !pause, beforeReload: () => ui.sauver(), onUpdated: v => ui.dire('Mis à jour en v' + v) });
} catch { /* hors ligne ou page seule : le jeu marche sans */ }
