// Logique de partie : l'état `r` est du JSON pur (sauvegardable), aucune entrée/sortie ici.
import { randomBytes } from 'node:crypto';
import { C, V, PROGRAMME, MANCHES, TOTAL, POIDS, CHANCES } from './config.js';
import qcm from './content/qcm.js';
import culture from './content/culture.js';
import films from './content/films.js';
import images from './content/images.js';
import speciales from './content/speciales.js';
import objets from './content/objets.js';
import * as mots from './content/mots.js';

const now = () => Date.now();
const S = s => s * 1000 / V;
const mini = r => r.test ? 1 : 2; // le mode test se joue seul
const id = () => randomBytes(9).toString('base64url');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const EQUIPE = { devine: 1, mime: 1 };
const DIRECT = { quiz: 1, qcm: 1, compte: 1 }; // corrigés après chaque question
const AUTRE = { R: 'V', V: 'R' };

export const newRoom = code => ({ code, seq: 1, phase: 'salon', at: now(), end: null, players: [], gi: -1, qi: -1, items: [], used: {}, passes: {}, teams: {}, ready: [], awarded: {}, test: false });

const go = (r, phase, sec) => { r.phase = phase; r.at = now(); r.end = sec ? r.at + S(sec) : null; r.ready = []; };
const P = (r, pid) => r.players.find(p => p.id === pid);
const jeu = r => PROGRAMME[r.gi];

/* ---------- Joueurs ---------- */
export function join(r, name, token, on) {
  if (token) { const p = r.players.find(p => p.token === token); if (p) { p.off = 0; p.rate = false; return { p }; } }
  name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 16);
  if (!name) return { err: 'prenom' };
  const same = r.players.find(p => p.name.toLowerCase() === name.toLowerCase());
  if (same) { if (on.has(same.id)) return { err: 'pris' }; same.off = 0; same.rate = false; same.token = id(); return { p: same }; }
  if (r.phase === 'fin') return { err: 'fini' };
  if (r.players.length >= 30) return { err: 'plein' };
  const p = { id: id(), token: id(), name, score: 0, off: 0 };
  r.players.push(p);
  if (EQUIPE[jeu(r)] && Object.keys(r.teams).length) { const n = t => Object.values(r.teams).filter(x => x === t).length; r.teams[p.id] = n('R') <= n('V') ? 'R' : 'V'; }
  return { p };
}
export function leave(r, pid) {
  if (r.phase === 'salon' || r.phase === 'depart') r.players = r.players.filter(p => p.id !== pid);
  else { const p = P(r, pid); if (p) p.off ||= now(); }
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
function word(r, g, lvl) { // jamais deux fois le même mot dans une partie, tous jeux et équipes confondus
  const vus = r.used.mots ??= [], libres = l => mots[g][l].filter(w => !vus.includes(w));
  let l = [lvl, ...[1, 2, 3, 4].sort((a, b) => Math.abs(a - lvl) - Math.abs(b - lvl))].find(l => libres(l).length);
  if (!l) { r.used.mots = vus.filter(w => !Object.values(mots[g]).flat().includes(w)); return word(r, g, lvl); } // tout a été joué : on recommence
  const c = libres(l), w = c[Math.floor(Math.random() * c.length)];
  vus.push(w); return w;
}
const hasard = () => { let x = Math.random(); return [1, 2, 3, 4].find(l => (x -= CHANCES[l]) < 0) || 1; };
function layout(n, kind) { // plateau 100 x 56,25 : objets de taille, angle et position aléatoires, sans chevauchement ; le premier est toujours très gros
  const W = 100, H = 56.25, rnd = (a, b) => a + Math.random() * (b - a), gros = rnd(34, 41), base = Math.min(15, Math.sqrt((W * H - gros * gros * 1.25) * .5 / (n - 1)));
  const foyers = [[rnd(20, 45), rnd(14, 42)], [rnd(55, 80), rnd(14, 42)]];
  for (let k = 1; ; k *= .93) {
    const out = [], sizes = [gros, ...Array.from({ length: n - 1 }, () => base * k * rnd(.55, 1.3)).sort((a, b) => b - a)];
    for (const s of sizes) for (let t = 0, m = s * .62; t < 200; t++) {
      let x = rnd(m, W - m), y = rnd(m, H - m);
      if (kind === 'paquets' && out.length) { const f = foyers[out.length % 2], q = t / 200; x = Math.min(W - m, Math.max(m, f[0] + rnd(-12, 12) * (1 + 3 * q))); y = Math.min(H - m, Math.max(m, f[1] + rnd(-12, 12) * (1 + 3 * q))); }
      if (out.every(o => Math.hypot(o[0] - x, o[1] - y) > (o[2] + s) * .56)) { out.push([x, y, s, Math.floor(rnd(0, 360))]); break; }
    }
    if (out.length === n) return { pos: out.map(([x, y, s, a]) => [x, y / H * 100, s, a].map(v => Math.round(v * 100) / 100)) };
  }
}
const mk = x => ({ ans: {}, dr: {}, ...x });
function build(r, g) {
  if (g === 'qcm') return draw(r, g, qcm, C.qcm.questions).map(([lvl, q, ...o]) => { const c = shuffle([0, 1, 2, 3]); return mk({ k: 'qcm', lvl, q, opts: c.map(i => o[i]), good: c.indexOf(0), rep: o[0], dur: C.qcm.duree }); });
  if (g === 'compte') { const ob = objets; return MANCHES.slice(0, C.compte.manches).map(([a, b, sec, kind], i) => { const n = a + Math.floor(Math.random() * (b - a + 1)), o = ob[i % ob.length]; return mk({ k: 'compte', n, nom: o[1], file: 'objets/' + o[0], sec, ...layout(n, kind), dur: C.compte.duree }); }); }
  if (g === 'quiz') {
    const manche = PROGRAMME.slice(0, r.gi).filter(x => x === g).length, tot = PROGRAMME.filter(x => x === g).length;
    if (!manche || !r.ordre) r.ordre = shuffle(Object.keys(speciales)); // chaque prénom une fois par partie
    const par = Math.ceil(r.ordre.length / tot), sp = r.ordre.slice(manche * par, (manche + 1) * par).map(pour => { const [q, rep, ...alt] = draw(r, 'sp' + pour, speciales[pour], 1, () => 1)[0]; return mk({ k: 'special', pour, q, rep, alt, dur: C.quiz.dureeCulture }); });
    const blocs = [
      draw(r, 'culture', culture, C.quiz.culture).map(([lvl, theme, q, rep, ...alt]) => mk({ k: 'culture', lvl, theme, q, rep, alt, dur: C.quiz.dureeCulture })),
      draw(r, 'film', films, C.quiz.film).map(([lvl, q, rep, ...alt]) => mk({ k: 'film', lvl, q, rep, alt, dur: C.quiz.dureeFilm })),
      draw(r, 'image', images, C.quiz.image).map(([lvl, f, rep, ...alt]) => mk({ k: 'image', lvl, q: "Qu'est-ce que c'est ?", file: 'images/' + f, rep, alt, dur: C.quiz.dureeImage })),
    ];
    return blocs.flatMap((b, i) => [...b, ...(i < blocs.length - 1 ? sp.slice(i, i + 1) : sp.slice(i))]); // une spéciale après chaque bloc
  }
  return []; // jeux d'équipe : construits après le tirage des équipes
}

/* ---------- Déroulement ---------- */
function nextGame(r) {
  r.gi++; r.qi = -1; r.teams = {}; r.checks = null;
  if (r.gi >= PROGRAMME.length) return go(r, 'fin');
  r.items = build(r, jeu(r)); go(r, 'intro', EQUIPE[jeu(r)] ? C.introEquipe : C.intro);
}
function makeTeams(r) {
  const act = shuffle([...r.players]); // tout le monde, même téléphone en veille
  const first = Math.random() < .5 ? 'R' : 'V'; r.teams = {};
  act.forEach((p, i) => r.teams[p.id] = i % 2 ? AUTRE[first] : first);
  const n = Math.max(1, Math.ceil(act.length / 2)); // chacun passe ; l'équipe la plus petite rejoue
  const start = Math.random() < .5 ? 'R' : 'V';
  r.items = Array.from({ length: n * 2 }, (_, i) => ({ k: jeu(r), team: act.length < 2 ? first : i % 2 ? AUTRE[start] : start, excl: [], done: [], ok: null }));
  go(r, 'equipes', C.equipes);
}
function next(r, on) {
  r.qi++;
  if (r.qi >= r.items.length) return endGame(r, on);
  const it = r.items[r.qi];
  if (EQUIPE[jeu(r)]) return designate(r, on);
  if (jeu(r) === 'quiz' && (it.k === 'special' || it.k !== r.items[r.qi - 1]?.k)) return go(r, 'epreuve', C.epreuve);
  go(r, 'avant', C.avant);
}
function designate(r, on) {
  const it = r.items[r.qi], g = jeu(r), n = r.passes[g] ??= {};
  const equipe = r.players.filter(p => r.teams[p.id] === it.team), la = equipe.some(p => on.has(p.id));
  // un téléphone en veille garde son tour ; s'il n'a pas répondu à l'appel une première fois, il passe après les autres tant qu'il dort
  const rang = p => (n[p.id] || 0) + (!on.has(p.id) && (p.rate || it.excl.length) ? 1000 : 0);
  const c = shuffle(equipe.filter(p => !it.excl.includes(p.id))).sort((a, b) => rang(a) - rang(b));
  if (!c.length || (!la && it.excl.length > 1)) { // plus personne dans l'équipe
    it.ok = false; it.pid = null; it.kind = 'forfait'; return go(r, 'resultat', C.resultat); }
  it.pid = c[0].id; n[it.pid] = (n[it.pid] || 0) + 1; it.word = null;
  go(r, 'designe', C.pret);
}
const skip = (r, on) => { const it = r.items[r.qi], p = P(r, it.pid); if (p && !on.has(p.id)) p.rate = true; it.excl.push(it.pid); designate(r, on); };
function lock(r) { // les brouillons deviennent des réponses à la fin du temps
  const it = r.items[r.qi];
  for (const [pid, d] of Object.entries(it.dr)) if (!it.ans[pid] && String(d.v).trim()) it.ans[pid] = d;
  it.dr = {};
}
function endGame(r) {
  award(r);
  if (DIRECT[jeu(r)]) return nextGame(r); // déjà corrigé question par question
  r.ri = 0; go(r, 'correction', C.bilan);
}
function juger(r, on) { // après chaque question du quiz : chacun juge la réponse d'un autre
  const it = r.items[r.qi], act = r.players.filter(p => on.has(p.id)), load = {};
  Object.values(it.ans).forEach(a => a.ok = null);
  r.checks = shuffle(Object.keys(it.ans)).map(pid => assign({ q: r.qi, pid, ok: null }, act, load, r.test));
  if (r.checks.every(c => !c.by)) return corriger(r);
  go(r, 'validation', Math.min(C.validation.max, C.validation.base + C.validation.parReponse * Math.max(1, ...Object.values(load))));
}
function corriger(r) { // réponses non jugées à temps : comparaison automatique
  const it = r.items[r.qi], q = it.k === 'qcm'; for (const a of Object.values(it.ans)) a.ok ??= (q ? a.v === it.good : it.k === 'compte' ? a.v === it.n : match(a.v, it)) ? 1 : 0;
  r.ri = r.qi; go(r, 'correction', jeu(r) === 'quiz' ? C.correctionQuiz : C.correctionQcm);
}
function assign(c, act, load, seul) { // jamais sa propre réponse, charge équilibrée
  const o = shuffle(act.filter(p => p.id !== c.pid || (seul && act.length === 1))).sort((a, b) => (load[a.id] || 0) - (load[b.id] || 0))[0];
  c.by = o?.id ?? null; if (o) load[o.id] = (load[o.id] || 0) + 1; return c;
}
const norm = s => String(s).toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(les?|la|l|une?|des|the|an?) /, '');
function lev(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; }
export const match = (v, it) => { const a = norm(v); return !!a && [it.rep, ...(it.alt || [])].some(x => { const b = norm(x); return a === b || (b.length > 5 && lev(a, b) <= (b.length > 10 ? 2 : 1)); }); };

function award(r) { // calcule les points UNE seule fois par jeu
  if (r.awarded[r.gi]) return; r.awarded[r.gi] = true;
  const moitie = PROGRAMME.filter(g => g === jeu(r)).length, max = TOTAL / moitie; // un jeu joué deux fois partage son total
  const passages = t => r.items.filter(i => i.team === t).length;
  const plein = Array.from({ length: C.equipe.motsPourMax }, (_, i) => i < C.faciles ? POIDS[1] : [1, 2, 3, 4].reduce((s, l) => s + POIDS[l] * CHANCES[l], 0)).reduce((a, b) => a + b);
  const add = (pid, n) => { const p = P(r, pid); if (p) p.score += n; };
  const part = max / r.items.length; // valeur maximale d'une question
  for (const it of r.items) {
    if (EQUIPE[it.k]) {
      const pts = max / passages(it.team) * Math.min(1, it.done.reduce((s, d) => s + (d.ok ? POIDS[d.lvl] : 0), 0) / plein);
      if (pts) for (const [pid, t] of Object.entries(r.teams)) if (t === it.team) add(pid, pts);
    } else for (const [pid, a] of Object.entries(it.ans)) {
      if (it.k === 'compte') { const e = Math.abs(a.v - it.n) / it.n; a.ok = e === 0 ? 1 : 0; add(pid, part * (a.ok || Math.max(0, .6 * (1 - e / .4)))); continue; }
      if (it.k === 'qcm') a.ok = a.v === it.good ? 1 : 0;
      if (a.ok) add(pid, a.ok * part * (.5 + .5 * Math.max(0, 1 - a.el / S(it.dur)))); // 0,5 = réponse presque juste
    }
  }
}
function advance(r, on) { // fin de phase (temps écoulé ou tout le monde prêt)
  switch (r.phase) {
    case 'depart': return r.players.length >= mini(r) ? nextGame(r) : go(r, 'salon');
    case 'intro': return EQUIPE[jeu(r)] ? makeTeams(r) : next(r, on);
    case 'equipes': case 'resultat': return next(r, on);
    case 'epreuve': return go(r, 'question', r.items[r.qi].dur); // un seul écran de titre
    case 'avant': { const it = r.items[r.qi]; return it.k === 'compte' ? go(r, 'montre', it.sec) : go(r, 'question', it.dur); }
    case 'montre': return go(r, 'question', r.items[r.qi].dur);
    case 'question': lock(r); return jeu(r) === 'quiz' ? juger(r, on) : corriger(r);
    case 'designe': return skip(r, on);
    case 'jeu': { const it = r.items[r.qi]; if (it.grace) return finish(r); it.grace = true; r.at = now(); r.end = r.at + S(C.equipe.grace); return; } // le temps de valider le dernier mot
    case 'validation': return corriger(r);
    case 'correction': return DIRECT[jeu(r)] ? next(r, on) : nextGame(r);
  }
}
function finish(r) { const it = r.items[r.qi]; it.ok = it.done.some(d => d.ok); it.kind = 'temps'; go(r, 'resultat', C.resultat); }
function tirer(r, it) { it.wl = it.done.length < C.faciles ? 1 : hasard(); it.word = word(r, it.k, it.wl); it.motAt = now(); }
function commencer(r, it) {
  r.passes[it.k][it.pid] += .5; // a vraiment joué : passe après ceux qui ont sauté leur tour
  it.done = []; it.grace = false; tirer(r, it); it.motAt = 0; go(r, 'jeu', C.equipe.duree);
}
const attendus = (r, on) => r.players.filter(p => on.has(p.id) || now() - p.off < S(120)).map(p => p.id); // une veille courte ne coupe pas le temps de réponse
const VOTE = { intro: 1, equipes: 1, correction: 1 };

/* ---------- Horloge : renvoie true si l'état a changé ---------- */
export function shift(r, d) { r.at += d; if (r.end) r.end += d; }
export function tick(r, on, screen) {
  const t = now(), dt = t - (r.last || t); r.last = t;
  if (r.phase === 'salon' || r.phase === 'fin') { const w = r.pause; r.pause = false; return !!w; }
  const why = !on.size ? 'joueurs' : !screen ? 'ecran' : false, was = r.pause;
  r.pause = why;
  if (why) { shift(r, dt); return was !== why; }
  let ch = !!was;
  if (r.phase === 'validation') {
    const act = r.players.filter(p => on.has(p.id)), load = {}, todo = r.checks.filter(c => c.ok == null);
    todo.forEach(c => load[c.by] = (load[c.by] || 0) + 1);
    for (const c of todo) { const b = P(r, c.by); if (!on.has(c.by) && (!b || t - b.off > S(15))) { const old = c.by; assign(c, act, load, r.test); if (c.by !== old) ch = true; } }
    if (todo.every(c => c.by == null)) { corriger(r); return true; }
  }
  if (r.phase === 'question') { const a = r.items[r.qi].ans; if (attendus(r, on).every(p => a[p])) { advance(r, on); return true; } }
  if (VOTE[r.phase] && (r.phase !== 'correction' || !DIRECT[jeu(r)] || t - r.at > S(C.minimum)) && [...on].every(p => r.ready.includes(p))) { advance(r, on); return true; }
  if (r.end && t >= r.end) { advance(r, on); return true; }
  return ch;
}

/* ---------- Actions ---------- */
export function act(r, who, m, on) { // who = id joueur ou null (grand écran)
  const it = r.items[r.qi], t = now(), p = who && P(r, who);
  if (r.pause && m.a !== 'rejouer') return false;
  if (m.p && m.p !== phaseKey(r)) return false; // action arrivée trop tard : ignorée
  switch (m.a) {
    case 'lancer': if (r.phase === 'salon' && on.size >= mini(r)) { go(r, 'depart', 5); return true; } return false;
    case 'annuler': if (r.phase === 'depart') { go(r, 'salon'); return true; } return false;
    case 'rejouer': if (r.phase !== 'fin') return false;
      Object.assign(r, { gi: -1, qi: -1, items: [], awarded: {}, passes: {}, teams: {} }); r.players = r.players.filter(p => on.has(p.id) || t - p.off < 18e5); r.players.forEach(p => p.score = 0); go(r, 'salon'); return true;
    case 'test': if (r.phase !== 'salon') return false; r.test = !r.test; return true;
    case 'sauter': // mode test : fin immédiate de l'étape en cours
      if (!r.test || r.phase === 'salon' || r.phase === 'fin') return false;
      if (r.phase === 'designe') commencer(r, it); else if (r.phase === 'jeu') finish(r); else advance(r, on); return true;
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
    case 'valide': { const c = r.phase === 'validation' && r.checks[m.i]; if (!c || c.by !== who || c.ok != null || ![0, .5, 1].includes(m.ok)) return false;
      c.ok = m.ok; it.ans[c.pid].ok = m.ok; if (r.checks.every(c => c.ok != null || c.by == null)) corriger(r); return true; }
    case 'go': if (r.phase !== 'designe' || !(it.pid === who || (it.k === 'devine' && helpers(r).includes(who)))) return false; commencer(r, it); return true;
    case 'passer': if (r.phase !== 'designe' || it.pid !== who) return false; skip(r, on); return true;
    case 'mot': // au mime c'est le mimeur qui valide ; à « Devine le mot », n'importe quel coéquipier
      if (r.phase !== 'jeu' || !(it.k === 'mime' ? it.pid === who : helpers(r).includes(who)) || m.i !== it.done.length || typeof m.ok !== 'boolean') return false;
      if (t - it.motAt < S(.7)) return false; // deux appuis presque simultanés ne comptent qu'une fois
      it.done.push({ w: it.word, lvl: it.wl, ok: m.ok }); if (it.grace) finish(r); else tirer(r, it); return true;
  }
  return false;
}
function helpers(r) { // coéquipiers ; seulement à 2 ou 3 joueurs (équipe d'une personne), tous les autres aident
  const it = r.items[r.qi], mates = r.players.filter(p => p.id !== it.pid && r.teams[p.id] === it.team).map(p => p.id);
  return mates.length ? mates : r.players.filter(p => p.id !== it.pid).map(p => p.id);
}
export const phaseKey = r => `${r.gi}.${r.qi}.${r.phase}.${r.ri ?? ''}.${r.items[r.qi]?.excl?.length ?? ''}`;

/* ---------- Vues : n'exposent que ce que chaque appareil a le droit de voir ---------- */
function reveal(r, it) { // uniquement appelé en phase de correction
  const name = pid => P(r, pid)?.name, A = Object.entries(it.ans || {}).filter(([pid]) => name(pid));
  const o = { k: it.k, q: it.q, pour: it.pour, rep: it.rep, ok: A.filter(([, a]) => a.ok).map(([pid]) => name(pid)) };
  if (DIRECT[jeu(r)] && it.k !== 'compte') o.tous = r.players.map(p => [p, it.ans[p.id]]).map(([p, a]) => ({ n: p.name, v: a ? (it.k === 'qcm' ? it.opts[a.v] : a.v) : '—', ok: a?.ok ?? 0 })).sort((a, b) => b.ok - a.ok);
  if (it.k === 'compte') { const near = Math.min(...A.map(([, a]) => Math.abs(a.v - it.n))); Object.assign(o, { rep: String(it.n), nom: it.nom, pos: it.pos, est: A.map(([pid, a]) => ({ n: name(pid), v: a.v, best: Math.abs(a.v - it.n) === near })).sort((a, b) => Math.abs(a.v - it.n) - Math.abs(b.v - it.n)) }); }
  return o;
}
export function view(r, who, on) {
  const it = r.items[r.qi], g = jeu(r), screen = !who, me = who && P(r, who), ph = r.phase, nm = pid => P(r, pid)?.name;
  const v = { code: r.code, phase: ph, key: phaseKey(r), now: now(), at: r.at, end: r.end, pause: r.pause || false, test: r.test, faces: Object.fromEntries(r.players.filter(p => p.ph).map(p => [p.name, `/p/${r.code}/${p.id}?${p.ph}`])), gi: r.gi, prog: PROGRAMME, g, qi: r.qi, n: r.items.length, on: on.size };
  if (me) v.me = { name: me.name, team: r.teams[who], id: who };
  if (ph === 'salon' || ph === 'depart') v.players = r.players.map(p => ({ n: p.name, on: on.has(p.id), me: p.id === who }));
  if (VOTE[ph]) { v.nready = r.ready.length; v.ready = r.ready.includes(who); }
  if (ph === 'equipes') v.teams = Object.fromEntries(['R', 'V'].map(t => [t, r.players.filter(p => r.teams[p.id] === t).map(p => p.name)]));
  if (['epreuve', 'avant', 'montre', 'question'].includes(ph)) {
    v.it = { k: it.k, lvl: it.lvl, theme: it.theme, pour: it.pour, nom: it.nom };
    if (screen && it.file) { v.it.img = `/m/${r.code}/${r.gi}-${r.qi}`; v.it.net = C.quiz.imageNette / C.quiz.dureeImage; }
    if (screen && ph === 'montre') Object.assign(v.it, { pos: it.pos });
    if (ph === 'question') {
      if (screen) { v.it.q = it.q; v.it.opts = it.opts; } const l = attendus(r, on); v.on = l.length; v.nans = l.filter(p => it.ans[p]).length;
      if (me && it.ans[who]) v.mine = it.ans[who].v;
    }
  }
  if (ph === 'designe' || ph === 'jeu' || ph === 'resultat') {
    v.it = { k: it.k, team: it.team, name: nm(it.pid), kind: it.kind, ok: ph === 'resultat' ? it.ok : undefined };
    if (ph === 'jeu') {
      if (it.k === 'devine' ? screen : who === it.pid) { v.it.word = it.word; v.it.lvl = it.wl; }
      v.grace = !!it.grace; v.nmot = it.done.length; v.trouves = it.done.filter(d => d.ok).length; if (me) v.helper = helpers(r).includes(who);
    }
    if (ph === 'resultat') { v.trouves = it.done.filter(d => d.ok).map(d => d.w); }
    if (me) v.chosen = it.pid === who;
  }
  if (ph === 'validation') {
    v.total = r.checks.length; v.done = r.checks.filter(c => c.ok != null).length;
    if (me) { const mine = r.checks.map((c, i) => [c, i]).filter(([c]) => c.by === who && c.ok == null); v.left = mine.length;
      if (mine.length) { const [c, i] = mine[0], q = r.items[c.q]; v.check = { i, rep: q.rep, name: nm(c.pid), v: q.ans[c.pid].v }; } }
  }
  if (ph === 'correction') {
    if (EQUIPE[g]) v.words = r.items.map(i => ({ w: i.done.filter(d => d.ok).map(d => d.w).join(', '), team: i.team, ok: i.ok, n: nm(i.pid) }));
    else { v.ri = r.ri; const q = r.items[r.ri]; v.rev = reveal(r, q); if (screen && q.file) v.rev.img = `/m/${r.code}/${r.gi}-${r.ri}`;
      if (me) { const a = q.ans[who]; v.mineRev = a ? { v: q.k === 'compte' ? a.v : undefined, ok: a.ok } : null; if (!screen) delete v.rev; } }
  }
  if (ph === 'fin') { const s = r.players.map(p => ({ ...p, score: Math.round(p.score) })).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)); v.rank = s.map(p => ({ n: p.name, pts: p.score, pos: 1 + s.filter(q => q.score > p.score).length, me: p.id === who })); }
  return v;
}
