// Faux joueurs : node test/bots.js <adresse> <CODE> [nombre]
import WebSocket from 'ws';
const NOMS = ['Léa', 'Hugo', 'Inès', 'Karim', 'Zoé', 'Paul', 'Nora', 'Max', 'Jade', 'Tom'];
export function bot(url, code, name, { onView = () => {}, delay = 400, silent = false } = {}) {
  const b = { name, v: null, stop: false, sent: '' };
  (b.open = () => {
    const ws = b.ws = new WebSocket(url.replace(/^http/, 'ws'));
    ws.on('open', () => ws.send(JSON.stringify({ t: 'hello', role: 'player', code, name, token: b.token, blob: b.blob })));
    ws.on('error', () => {});
    ws.on('close', () => { if (!b.stop) setTimeout(b.open, 300); });
    ws.on('message', d => { const m = JSON.parse(d); if (m.t === 'in') b.token = m.token; if (m.t === 'blob') b.blob = m.b; if (m.t === 'err') console.log(name, m.m); if (m.t === 'v') { b.v = m.v; onView(m.v, b, d.toString()); if (!silent) play(m.v); } });
  })();
  const act = (a, o = {}) => b.ws.readyState === 1 && b.ws.send(JSON.stringify({ t: 'a', a, p: b.v.key, ...o }));
  b.act = act;
  const R = Math.random;
  function play(v) {
    const k = v.key + (v.check?.i ?? '') + (v.conf ? 'c' : '') + (v.myHints || 0); if (k === b.sent) return; b.sent = k;
    const later = (a, o) => setTimeout(() => act(a, o), delay * (.5 + R()));
    if ('ready' in v && !v.ready) later('pret');
    if (v.phase === 'question' && v.mine === undefined && R() < .9) later('rep', { v: v.it.k === 'qcm' ? Math.floor(R() * 4) : v.it.k === 'compte' ? 5 + Math.floor(R() * 40) : ['Titanic', 'La Loire', 'une guitare', 'aucune idée'][Math.floor(R() * 4)] });
    if (v.phase === 'validation' && v.check) later('valide', { i: v.check.i, ok: R() < .5 });
    if (v.phase === 'designe' && v.chosen) later(R() < .15 ? 'passer' : 'go');
    if (v.phase === 'jeu' && !v.conf) { if (v.it.k === 'devine' && v.helper && v.myHints < 5 && R() < .7) later('indice'); else if (!v.chosen && v.me.team === v.it.team || v.helper) later('verdict', { k: R() < .7 ? 'trouve' : 'rate' }); }
    if (v.phase === 'jeu' && v.conf?.can && !v.conf.mine && R() < .05) later('contester');
  }
  return b;
}
if (process.argv[1]?.endsWith('bots.js')) { const [, , url, code, n = 4] = process.argv; if (!code) { console.log('Usage : node test/bots.js http://localhost:3000 CODE 4'); process.exit(1); } NOMS.slice(0, n).forEach(x => bot(url, code.toUpperCase(), x, { delay: 2500 })); }
