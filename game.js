// Logique de partie : l'état `r` est du JSON pur (sauvegardable), aucune entrée/sortie ici.
import { randomBytes } from 'node:crypto';
import { C, V, PROGRAMME, MANCHES } from './config.js';
import qcm from './content/qcm.js';
import culture from './content/culture.js';
import films from './content/films.js';
import images from './content/images.js';
import objets from './content/objets.js';
import * as mots from './content/mots.js';

const now = () => Date.now();
const S = s => s * 1000 / V;
const id = () => randomBytes(9).toString('base64url');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const EQUIPE = { devine: 1, mime: 1 };
const AUTRE = { R: 'V', V: 'R' };

export const newRoom = code => ({ code, seq: 1, phase: 'salon', at: now(), end: null, players: [], gi: -1, qi: -1, items: [], used: {}, passes: {}, teams: {}, ready: [], awarded: {}, conf: null });

const go = (r, phase, sec) => { r.phase = phase; r.at = now(); r.end = sec ? r.at + S(sec) : null; r.ready = []; r.conf = null; };
const P = (r, pid) => r.players.find(p => p.id === pid);
const jeu = r => PROGRAMME[r.gi];

/* ---------- Joueurs ---------- */
export function join(r, name, token, on) {
  if (token) { const p = r.players.find(p => p.token === token); if (p) { p.off = 0; return { p }; } }
  name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 16);
  if (!name) return { err: 'prenom' };
  const same = r.players.find(p => p.name.toLowerCase() === name.toLowerCase());
  if (same) { if (on.has(same.id)) return { err: 'pris' }; same.off = 0; same.token = id(); return { p: same }; }
  if (r.phase === 'fin') return { err: 'fini' };
  if (r.players.length >= 30) return { err: 'plein' };
  const p = { id: id(), token: id(), name, score: 0, off: 0 };
  r.players.push(p);
  if (EQUIPE[jeu(r)] && Object.keys(r.teams).length) { const n = t => Object.values(r.teams).filter(x => x === t).length; r.teams[p.id] = n('R') <= n('V') ? 'R' : 'V'; }
  return { p };
}
export function leave(r, pid) {
  if (r.phase === 'salon' || r.phase === 'depart') r.players = r.players.filter(p => p.id !== pid);
  else { const p = P(r, pid); if (p) p.off = now() - 6e5; }
}

/* ---------- Tirage du contenu ---------- */
function draw(r, key, list, n, lvl = x => x[0]) { // n éléments jamais vus, difficulté croissante
  const used = r.used[key] ??= [];
  let pool = list.map((x, i) => i).filter(i => !used.includes(i));
  if (pool.length < n) { used.length = 0; pool = list.map((x, i) => i); }
  const by = {}; shuffle(pool).forEach(i => (by[lvl(list[i])] ??= []).push(i));
  const lv = Object.keys(by).sort(), out = [];
  for (let k = 0; out.length < Math.min(n, pool.length); k++) { const g = by[lv[k % lv.length]]; if (g.length) out.push(g.pop()); }
  used.push(...out);
  return out.map(i => list[i]).sort((a, b) => lvl(a) - lvl(b));
}
function word(r, g, lvl) {
  const list = mots[g][lvl], used = r.used[g + lvl] ??= [];
  if (used.length >= list.length) used.length = 0;
  const free = list.map((_, i) => i).filter(i => !used.includes(i)), i = free[Math.floor(Math.random() * free.length)];
  used.push(i); return list[i];
}
function layout(n, kind) { // positions en % d'un plateau 16:9, taille en % de la largeur
  if (kind === 'cercle') { const c = 42 / Math.sqrt(n), a0 = Math.random() * 6; return { size: Math.min(11, c * .95), pos: Array.from({ length: n }, (_, i) => { const d = c * .56 * Math.sqrt(i + .5) * 1.12, a = a0 + i * 2.39996; return [50 + d * Math.cos(a), 50 + d * Math.sin(a) * 16 / 9]; }) }; }
  let cells = [], cols, rows, jit = kind === 'grille' ? 0 : .3;
  const want = n * (kind === 'grille' ? 1.25 : kind === 'paquets' ? 2 : 1.5);
  cols = Math.ceil(Math.sqrt(want * 16 / 9)); rows = Math.ceil(want / cols);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) cells.push([x, y]);
  if (kind === 'paquets') { const c = shuffle(cells).slice(0, 3); const d = q => Math.min(...c.map(k => (k[0] - q[0]) ** 2 + (k[1] - q[1]) ** 2)) + Math.random() * 3; cells = cells.map(q => [d(q), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, n); }
  else cells = shuffle(cells).slice(0, n);
  const w = 96 / cols, h = 94 / rows, size = Math.min(w, h * 9 / 16) * (jit ? .74 : .85);
  const j = (cell, s) => (Math.random() - .5) * Math.max(0, cell - s) * (jit ? .95 : 0);
  return { size, pos: cells.map(([x, y]) => [2 + (x + .5) * w + j(w, size), 3 + (y + .5) * h + j(h, size * 16 / 9)]) };
}
const mk = x => ({ ans: {}, dr: {}, ...x });
function build(r, g) {
  if (g === 'qcm') return draw(r, g, qcm, C.qcm.questions).map(([lvl, q, ...o]) => { const c = shuffle([0, 1, 2, 3]); return mk({ k: 'qcm', lvl, q, opts: c.map(i => o[i]), good: c.indexOf(0), rep: o[0], dur: C.qcm.duree }); });
  if (g === 'compte') { const ob = shuffle(objets); return MANCHES.slice(0, C.compte.manches).map(([a, b, sec, kind], i) => { const n = a + Math.floor(Math.random() * (b - a + 1)), o = ob[i % ob.length]; return mk({ k: 'compte', n, nom: o[1], file: 'objets/' + o[0], sec, ...layout(n, kind), dur: C.compte.duree }); }); }
  if (g === 'quiz') return [
    ...draw(r, 'culture', culture, C.quiz.culture).map(([lvl, theme, q, rep, ...alt]) => mk({ k: 'culture', lvl, theme, q, rep, alt, dur: C.quiz.dureeCulture })),
    ...draw(r, 'film', films, C.quiz.film).map(([lvl, q, rep, ...alt]) => mk({ k: 'film', lvl, q, rep, alt, dur: C.quiz.dureeFilm })),
    ...draw(r, 'image', images, C.quiz.image).map(([lvl, f, rep, ...alt]) => mk({ k: 'image', lvl, q: "Qu'est-ce que c'est ?", file: 'images/' + f, rep, alt, dur: C.quiz.dureeImage })),
  ];
  return []; // jeux d'équipe : construits après le tirage des équipes
}

/* ---------- Déroulement ---------- */
function nextGame(r) {
  r.gi++; r.qi = -1; r.teams = {}; r.checks = null;
  if (r.gi >= PROGRAMME.length) return go(r, 'fin');
  r.items = build(r, jeu(r)); go(r, 'intro', C.intro);
}
function makeTeams(r) {
  const t = now(), act = shuffle(r.players.filter(p => !p.off || t - p.off < 3e5)); // absents < 5 min inclus
  const first = Math.random() < .5 ? 'R' : 'V'; r.teams = {};
  act.forEach((p, i) => r.teams[p.id] = i % 2 ? AUTRE[first] : first);
  const n = Math.min(C.equipe.passagesMax, Math.max(C.equipe.passagesMin, Math.ceil(act.length / 2)));
  const start = Math.random() < .5 ? 'R' : 'V';
  r.items = Array.from({ length: n * 2 }, (_, i) => ({ k: jeu(r), team: i % 2 ? AUTRE[start] : start, lvl: 1 + Math.floor((i >> 1) * 4 / n), excl: [], hints: {}, cont: [], ok: null }));
  go(r, 'equipes', C.equipes);
}
function next(r, on) {
  r.qi++;
  if (r.qi >= r.items.length) return endGame(r, on);
  const it = r.items[r.qi];
  if (EQUIPE[jeu(r)]) return designate(r, on);
  if (jeu(r) === 'quiz' && it.k !== r.items[r.qi - 1]?.k) return go(r, 'epreuve', C.epreuve);
  go(r, 'avant', C.avant);
}
function designate(r, on) {
  const it = r.items[r.qi], g = jeu(r), n = r.passes[g] ??= {};
  const c = shuffle(r.players.filter(p => r.teams[p.id] === it.team && on.has(p.id) && !it.excl.includes(p.id))).sort((a, b) => (n[a.id] || 0) - (n[b.id] || 0));
  if (!c.length) { it.ok = false; it.pid = null; it.kind = 'forfait'; it.word ??= word(r, g, it.lvl); return go(r, 'resultat', C.resultat); }
  it.pid = c[0].id; n[it.pid] = (n[it.pid] || 0) + 1; it.hints = {}; it.cont = []; it.word = null;
  go(r, 'designe', C.equipe.pret);
}
const skip = (r, on) => { const it = r.items[r.qi]; it.excl.push(it.pid); designate(r, on); };
function lock(r) { // les brouillons deviennent des réponses à la fin du temps
  const it = r.items[r.qi];
  for (const [pid, d] of Object.entries(it.dr)) if (!it.ans[pid] && String(d.v).trim()) it.ans[pid] = d;
  it.dr = {};
}
function endGame(r, on) {
  if (jeu(r) !== 'quiz') return review(r);
  const act = r.players.filter(p => on.has(p.id)), load = {};
  r.checks = [];
  shuffle(r.items.flatMap((it, q) => Object.keys(it.ans).map(pid => ({ q, pid })))).forEach(c => assign(c, act, load) && r.checks.push(c));
  r.items.forEach(it => Object.values(it.ans).forEach(a => a.ok = null));
  if (!r.checks.length) return review(r);
  go(r, 'validation', Math.min(C.validation.max, C.validation.base + C.validation.parReponse * Math.max(1, ...Object.values(load))));
}
function assign(c, act, load) { // jamais sa propre réponse, charge équilibrée
  const o = shuffle(act.filter(p => p.id !== c.pid)).sort((a, b) => (load[a.id] || 0) - (load[b.id] || 0))[0];
  c.by = o?.id ?? null; if (o) load[o.id] = (load[o.id] || 0) + 1; return c;
}
const norm = s => String(s).toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(les?|la|l|une?|des|the|an?) /, '');
function lev(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; }
export const match = (v, it) => { const a = norm(v); return !!a && [it.rep, ...(it.alt || [])].some(x => { const b = norm(x); return a === b || (b.length > 5 && lev(a, b) <= (b.length > 10 ? 2 : 1)); }); };

function review(r) { // calcule les points UNE seule fois par jeu, puis révèle les réponses
  if (!r.awarded[r.gi]) {
    r.awarded[r.gi] = true;
    const add = (pid, n) => { const p = P(r, pid); if (p) p.score += Math.round(n); };
    for (const it of r.items) {
      if (EQUIPE[it.k]) {
        if (!it.ok) continue;
        const pts = C.equipe.points[it.lvl] + (it.k === 'mime' ? 100 * Math.max(0, 1 - it.el / S(C.mime.duree)) : 0);
        for (const [pid, t] of Object.entries(r.teams)) if (t === it.team) add(pid, pts);
      } else for (const [pid, a] of Object.entries(it.ans)) {
        if (it.k === 'compte') { const e = Math.abs(a.v - it.n) / it.n; a.ok = e === 0; add(pid, a.ok ? 200 : Math.max(0, 120 * (1 - e / .4))); continue; }
        if (it.k === 'qcm') a.ok = a.v === it.good; else if (a.ok == null) a.ok = match(a.v, it);
        if (a.ok) add(pid, 100 + 100 * Math.max(0, 1 - a.el / S(it.dur)));
      }
    }
  }
  r.ri = 0; go(r, 'correction', EQUIPE[jeu(r)] ? C.bilan : C.correction);
}
function advance(r, on) { // fin de phase (temps écoulé ou tout le monde prêt)
  switch (r.phase) {
    case 'depart': return r.players.filter(p => on.has(p.id)).length >= 2 ? nextGame(r) : go(r, 'salon');
    case 'intro': return EQUIPE[jeu(r)] ? makeTeams(r) : next(r, on);
    case 'equipes': case 'resultat': return next(r, on);
    case 'epreuve': return go(r, 'avant', C.avant);
    case 'avant': { const it = r.items[r.qi]; return it.k === 'compte' ? go(r, 'montre', it.sec) : go(r, 'question', it.dur); }
    case 'montre': return go(r, 'question', r.items[r.qi].dur);
    case 'question': lock(r); return next(r, on);
    case 'designe': return skip(r, on);
    case 'jeu': return finish(r, 'temps');
    case 'validation': return review(r);
    case 'correction': if (!EQUIPE[jeu(r)] && r.ri < r.items.length - 1) { r.ri++; return go(r, 'correction', C.correction); } return nextGame(r);
  }
}
function finish(r, kind) {
  const it = r.items[r.qi]; it.ok = kind === 'trouve'; it.kind = kind; it.el = now() - r.at; go(r, 'resultat', C.resultat);
}
const VOTE = { intro: 1, equipes: 1, correction: 1 };

/* ---------- Horloge : renvoie true si l'état a changé ---------- */
export function shift(r, d) { r.at += d; if (r.end) r.end += d; if (r.conf) r.conf.end += d; }
export function tick(r, on, screen) {
  const t = now(), dt = t - (r.last || t); r.last = t;
  if (r.phase === 'salon' || r.phase === 'fin') { const w = r.pause; r.pause = false; return !!w; }
  const why = !on.size ? 'joueurs' : !screen ? 'ecran' : false, was = r.pause;
  r.pause = why;
  if (why) { shift(r, dt); return was !== why; }
  if (r.conf) { // chrono figé pendant la confirmation
    if (t >= r.conf.end) { const k = r.conf.kind; r.conf = null; finish(r, k); return true; }
    r.at += dt; if (r.end) r.end += dt; return !!was;
  }
  let ch = !!was;
  if (r.phase === 'validation') {
    const act = r.players.filter(p => on.has(p.id)), load = {}, todo = r.checks.filter(c => c.ok == null);
    todo.forEach(c => load[c.by] = (load[c.by] || 0) + 1);
    for (const c of todo) { const b = P(r, c.by); if (!on.has(c.by) && (!b || t - b.off > S(15))) { const old = c.by; assign(c, act, load); if (c.by !== old) ch = true; } }
    if (todo.every(c => c.by == null)) { review(r); return true; }
  }
  if (r.phase === 'designe') { const p = P(r, r.items[r.qi].pid); if (!on.has(p.id) && t - p.off > S(20)) { skip(r, on); return true; } }
  if (r.phase === 'question') { const a = r.items[r.qi].ans; if ([...on].every(p => a[p])) { advance(r, on); return true; } }
  if (VOTE[r.phase] && [...on].every(p => r.ready.includes(p))) { advance(r, on); return true; }
  if (r.end && t >= r.end) { advance(r, on); return true; }
  return ch;
}

/* ---------- Actions ---------- */
export function act(r, who, m, on) { // who = id joueur ou null (grand écran)
  const it = r.items[r.qi], t = now(), p = who && P(r, who);
  if (r.pause && m.a !== 'rejouer') return false;
  if (m.p && m.p !== phaseKey(r)) return false; // action arrivée trop tard : ignorée
  switch (m.a) {
    case 'lancer': if (r.phase === 'salon' && on.size >= 2) { go(r, 'depart', 5); return true; } return false;
    case 'annuler': if (r.phase === 'depart') { go(r, 'salon'); return true; } return false;
    case 'rejouer': if (r.phase !== 'fin') return false;
      Object.assign(r, { gi: -1, qi: -1, items: [], awarded: {}, passes: {}, teams: {} }); r.players = r.players.filter(p => on.has(p.id)); r.players.forEach(p => p.score = 0); go(r, 'salon'); return true;
  }
  if (!p) return false;
  switch (m.a) {
    case 'pret': if (!VOTE[r.phase] || r.ready.includes(who)) return false; r.ready.push(who); return true;
    case 'rep': case 'brouillon': {
      if (r.phase !== 'question' || it.ans[who] || t > r.end) return false;
      let v = m.v;
      if (it.k === 'qcm') { if (![0, 1, 2, 3].includes(v)) return false; }
      else if (it.k === 'compte') { if (m.a === 'brouillon' && String(v).trim() === '') { delete it.dr[who]; return false; } v = Math.floor(Number(v)); if (!(v >= 0 && v <= 9999)) return false; }
      else { v = String(v ?? '').trim().slice(0, 80); if (!v && m.a === 'rep') return false; }
      const rec = { v, t, el: Math.max(0, t - r.at) };
      if (m.a === 'brouillon') { if (it.k !== 'qcm') it.dr[who] = rec; return false; }
      it.ans[who] = rec; delete it.dr[who]; return true;
    }
    case 'valide': { const c = r.phase === 'validation' && r.checks[m.i]; if (!c || c.by !== who || c.ok != null || typeof m.ok !== 'boolean') return false;
      c.ok = m.ok; r.items[c.q].ans[c.pid].ok = m.ok; if (r.checks.every(c => c.ok != null || c.by == null)) review(r); return true; }
    case 'go': if (r.phase !== 'designe' || it.pid !== who) return false; it.word = word(r, jeu(r), it.lvl); go(r, 'jeu', jeu(r) === 'mime' ? C.mime.duree : 0); return true;
    case 'passer': if ((r.phase !== 'designe' && r.phase !== 'jeu') || it.pid !== who || r.conf) return false; skip(r, on); return true;
    case 'indice': if (r.phase !== 'jeu' || it.k !== 'devine' || r.conf || !helpers(r, on).includes(who) || (it.hints[who] || 0) >= C.equipe.indices) return false; it.hints[who] = (it.hints[who] || 0) + 1; return true;
    case 'verdict': if (r.phase !== 'jeu' || r.conf || !r.teams[who] || !['trouve', 'rate', 'faute'].includes(m.k) || (it.k === 'devine' && it.pid === who && m.k !== 'rate')) return false;
      r.conf = { kind: m.k, by: who, end: t + S(C.equipe.confirmation) }; return true;
    case 'contester': if (!r.conf) return false;
      if (r.conf.by !== who) { if (it.cont.includes(who)) return false; it.cont.push(who); }
      r.conf = null; return true;
  }
  return false;
}
function helpers(r) { // coéquipiers ; à défaut (équipe d'une personne), tous les autres aident
  const it = r.items[r.qi], mates = r.players.filter(p => p.id !== it.pid && r.teams[p.id] === it.team).map(p => p.id);
  return mates.length ? mates : r.players.filter(p => p.id !== it.pid).map(p => p.id);
}
export const phaseKey = r => `${r.gi}.${r.qi}.${r.phase}.${r.ri ?? ''}.${r.items[r.qi]?.excl?.length ?? ''}`;

/* ---------- Vues : n'exposent que ce que chaque appareil a le droit de voir ---------- */
function reveal(r, it) { // uniquement appelé en phase de correction
  const name = pid => P(r, pid)?.name, A = Object.entries(it.ans || {}).filter(([pid]) => name(pid));
  const o = { k: it.k, q: it.q, rep: it.rep, ok: A.filter(([, a]) => a.ok).map(([pid]) => name(pid)) };
  if (it.k === 'compte') { const near = Math.min(...A.map(([, a]) => Math.abs(a.v - it.n))); Object.assign(o, { rep: String(it.n), nom: it.nom, size: it.size, pos: it.pos, est: A.map(([pid, a]) => ({ n: name(pid), v: a.v, best: Math.abs(a.v - it.n) === near })).sort((a, b) => Math.abs(a.v - it.n) - Math.abs(b.v - it.n)) }); }
  return o;
}
export function view(r, who, on) {
  const it = r.items[r.qi], g = jeu(r), screen = !who, me = who && P(r, who), ph = r.phase, nm = pid => P(r, pid)?.name;
  const v = { code: r.code, phase: ph, key: phaseKey(r), now: now(), at: r.at, end: r.end, pause: r.pause || false, gi: r.gi, prog: PROGRAMME, g, qi: r.qi, n: r.items.length, on: on.size };
  if (me) v.me = { name: me.name, team: r.teams[who], id: who };
  if (ph === 'salon' || ph === 'depart') v.players = r.players.map(p => ({ n: p.name, on: on.has(p.id), me: p.id === who }));
  if (VOTE[ph]) { v.nready = r.ready.length; v.ready = r.ready.includes(who); }
  if (ph === 'equipes') v.teams = Object.fromEntries(['R', 'V'].map(t => [t, r.players.filter(p => r.teams[p.id] === t).map(p => p.name)]));
  if (['epreuve', 'avant', 'montre', 'question'].includes(ph)) {
    v.it = { k: it.k, lvl: it.lvl, theme: it.theme, nom: it.nom };
    if (screen && it.file) v.it.img = `/m/${r.code}/${r.gi}-${r.qi}`;
    if (screen && ph === 'montre') Object.assign(v.it, { size: it.size, pos: it.pos });
    if (ph === 'question') {
      v.it.q = it.q; v.it.opts = it.opts; v.nans = [...on].filter(p => it.ans[p]).length;
      if (me && it.ans[who]) v.mine = it.ans[who].v;
    }
  }
  if (ph === 'designe' || ph === 'jeu' || ph === 'resultat') {
    v.it = { k: it.k, lvl: it.lvl, team: it.team, name: nm(it.pid), kind: it.kind, ok: ph === 'resultat' ? it.ok : undefined };
    if (ph === 'jeu') {
      const h = helpers(r);
      if (it.k === 'devine' ? screen : who === it.pid) v.it.word = it.word;
      v.hints = h.map(p => ({ n: nm(p), c: it.hints[p] || 0 })); v.max = C.equipe.indices;
      if (me) { v.helper = h.includes(who); v.myHints = it.hints[who] || 0; }
      if (r.conf) v.conf = { kind: r.conf.kind, by: nm(r.conf.by), end: r.conf.end, mine: r.conf.by === who, can: r.conf.by === who || !it.cont.includes(who) };
    }
    if (me) v.chosen = it.pid === who;
  }
  if (ph === 'validation') {
    v.total = r.checks.length; v.done = r.checks.filter(c => c.ok != null).length;
    if (me) { const mine = r.checks.map((c, i) => [c, i]).filter(([c]) => c.by === who && c.ok == null); v.left = mine.length;
      if (mine.length) { const [c, i] = mine[0], q = r.items[c.q]; v.check = { i, k: q.k, q: q.q, rep: q.rep, name: nm(c.pid), v: q.ans[c.pid].v }; } }
  }
  if (ph === 'correction') {
    if (EQUIPE[g]) v.words = r.items.map(i => ({ w: i.word, team: i.team, ok: i.ok, n: nm(i.pid) }));
    else { v.ri = r.ri; const q = r.items[r.ri]; v.rev = reveal(r, q); if (screen && q.file) v.rev.img = `/m/${r.code}/${r.gi}-${r.ri}`;
      if (me) { const a = q.ans[who]; v.mineRev = a ? { v: q.k === 'qcm' ? q.opts[a.v] : a.v, ok: a.ok } : null; if (!screen) { delete v.rev.pos; } } }
  }
  if (ph === 'fin') { const s = [...r.players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)); v.rank = s.map(p => ({ n: p.name, pos: 1 + s.filter(q => q.score > p.score).length, me: p.id === who })); }
  return v;
}
