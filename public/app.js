import REP from './repliques.js';
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const mem = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }, del: k => { try { localStorage.removeItem(k); } catch {} } };

const JEUX = { // [titre, règle]
  qcm: ['QCM', 'Réponds vite : les rapides gagnent plus'],
  compte: ['Le compte si tu peux', 'Plus tu es proche, plus ça paie. Pile poil, c’est le jackpot'],
  devine: ['Devine en un mot', 'Un seul mot par indice, 5 indices max chacun, et interdiction de dire le mot'],
  quiz: ['Quiz général', 'Après chaque question, chacun corrige la réponse d’un autre'],
  mime: ['Mime', 'Enchaîne les mots pendant 1 min 20. Trouvé ou passé, un autre arrive'],
};
// Réplique au hasard, stable tant que l'étape ne change pas et sans répétition proche
const hash = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function rep(cat) {
  const l = REP[cat], g = cat + V?.code + (V?.me?.id || ''), o = l.map((x, i) => [hash(g + i + x) % 9973, x]).sort((a, b) => a[0] - b[0]);
  return esc(o[(Math.max(0, V?.gi) * 11 + Math.max(0, V?.qi) + (V?.phase === 'correction' && V.g === 'compte' ? V.ri || 0 : 0)) % l.length][1]);
}
const COUL = ['Rouge, rond', 'Violet, carré', 'Jaune, triangle', 'Vert, losange'];
const EPR = { culture: ['Culture générale', 'Ce que l’école a tenté de t’apprendre.'], film: ['Film massacré', 'Retrouve le film derrière ce résumé honteux.'], image: ['Images pixelisées', "L'image devient nette petit à petit. Comme tes souvenirs, mais à l'envers."] };
const NIV = ['', 'Facile', 'Moyen', 'Difficile', 'Expert'], EQ = { R: 'Équipe rouge', V: 'Équipe violette' };
const ERR = { introuvable: 'Cette partie n’existe pas. Vérifie le code.', prenom: 'Il faut un prénom, même faux.', pris: 'Ce prénom est déjà pris. Sois original.', plein: 'C’est complet.', fini: 'La partie est déjà finie. Bravo la ponctualité.' };
const FORME = ['<circle cx="12" cy="12" r="9"/>', '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/>', '<path d="M12 3l10 18H2z"/>', '<path d="M12 2l10 10-10 10L2 12z"/>'].map(p => `<svg viewBox="0 0 24 24" fill="#fff8ea" stroke="#060920" stroke-width="2.5" stroke-linejoin="round">${p}</svg>`);
const SKULL = c => `<svg class="skull ${c}" viewBox="0 0 200 220" stroke="#060920" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path fill="#fff" d="M100 10C46 10 14 47 14 96c0 27 10 43 25 54 5 4 6 9 6 16v13c0 12 8 19 20 19h70c12 0 20-7 20-19v-13c0-7 1-12 6-16 15-11 25-27 25-54 0-49-32-86-86-86z"/><path fill="#d9dcf0" stroke="none" d="M164 52c18 34 14 70-7 90-6 6-8 12-8 22v14c0 10-6 15-15 15h-14c14-4 16-12 16-24 0-16 6-22 14-32 18-22 24-52 14-85z"/><path fill="#060920" d="M41 88c14-10 36-7 44 4 3 20-6 36-22 36S38 110 41 88zM159 84c-14-6-34-2-42 10 0 20 10 34 24 33 15-1 22-22 18-43z"/><circle cx="68" cy="106" r="7" fill="#ffe14d" stroke="none"/><circle cx="142" cy="104" r="7" fill="#ffe14d" stroke="none"/><path fill="none" d="M34 74q24-15 50 0M118 72q22-24 48-8"/><path fill="#060920" d="M101 124l-10 17h18z"/><path fill="#fff" d="M50 152c24 14 66 16 101-9 2 22-12 41-45 42-32 1-52-12-56-33z"/><path fill="none" stroke-width="6" d="M71 160l2 18M90 164l1 20M110 163l1 21M130 156l1 21"/><path fill="none" d="M151 143q7-6 11-2"/></svg>`;

/* ---------- Connexion ---------- */
let ws, V, code, role, off = 0, wanted, lastMsg = 0, formErr = '', retry = 0, joining = false;
const de = n => (/^[aeiouyéèêh]/i.test(n) ? "d’" : "de ") + esc(n);
const T = () => Date.now() + off, K = k => `nye:${role}:${code}:${k}`;
function connect() {
  clearTimeout(connect.t); if (ws) { ws.onclose = ws.onmessage = null; ws.close(); }
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => { lastMsg = Date.now(); retry = 0; if (wanted === 'creer') ws.send('{"t":"creer"}'); else hello(); };
  ws.onmessage = e => { lastMsg = Date.now(); recv(JSON.parse(e.data)); };
  ws.onclose = () => { $('#net').hidden = false; connect.t = setTimeout(connect, Math.min(4000, 400 * 2 ** retry++)); };
}
function hello(name) {
  if (!code) return; const token = mem.get(K('jeton'));
  if (role === 'player' && !token && !name) { $('#net').hidden = true; return; }
  tx({ t: 'hello', role, code, token, name, blob: mem.get(K('blob')) || undefined });
}
const tx = o => { if (ws?.readyState === 1) { ws.send(JSON.stringify(o)); return true; } };
const act = (a, o = {}) => tx({ t: 'a', a, p: V?.key, ...o });
function recv(m) {
  if (m.t === 'p') return;
  $('#net').hidden = true;
  if (m.t === 'cree') { wanted = null; code = m.code; role = 'screen'; history.pushState(0, '', '/ecran/' + code); hello(); }
  else if (m.t === 'in') { const ph = mem.get(K('photo')); if (ph && !m.photo) tx({ t: 'photo', d: ph }); mem.set(K('jeton'), m.token); joining = false; formErr = ''; }
  else if (m.t === 'blob') mem.set(K('blob'), m.b);
  else if (m.t === 'bye') { mem.del(K('jeton')); mem.del(K('blob')); mem.del(K('photo')); location.href = '/'; }
  else if (m.t === 'err') {
    if (m.m === 'introuvable' && (V || mem.get(K('jeton'))) && (recv.n = (recv.n || 0) + 1) < 8) { $('#net').hidden = false; return void setTimeout(hello, 1500); } // le serveur redémarre
    formErr = ERR[m.m] || 'Raté.'; joining = false; recv.n = 0;
    if (m.m === 'introuvable') { mem.del(K('jeton')); mem.del(K('blob')); V = null; if (role === 'screen' || !code) { code = null; history.replaceState(0, '', '/'); } }
    paint();
  } else if (m.t === 'v') { recv.n = 0; off = m.v.now - Date.now(); V = m.v; paint(); }
}
setInterval(() => { if (!ws || !(code || wanted)) return; if (ws.readyState === 1) tx({ t: 'p' }); if (Date.now() - lastMsg > 25000 && ws.readyState !== 0) connect(); }, 8000);
let lockW; const wake = async () => { try { if (V && !lockW) { lockW = await navigator.wakeLock.request('screen'); lockW.onrelease = () => lockW = null; } } catch {} };
document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake(); if (code && (ws?.readyState !== 1 || Date.now() - lastMsg > 10000)) connect(); } });

/* ---------- Rendu : mise à jour minimale du DOM ---------- */
function morph(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName || a.dataset?.k !== b.dataset?.k) return a.replaceWith(b);
  if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
  if (!a.dataset.live) for (const x of [...a.attributes]) if (!b.hasAttribute(x.name)) a.removeAttribute(x.name);
  for (const x of b.attributes) if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value);
  if (a.dataset.live) return;
  const A = [...a.childNodes], B = [...b.childNodes];
  B.forEach((n, i) => A[i] ? morph(A[i], n) : a.append(n)); A.slice(B.length).forEach(n => n.remove());
}
let last = '';
function paint() {
  let h = !code ? home() : !V ? (role === 'screen' ? attente() : prenom()) : role === 'screen' ? ecran(V) : tel(V);
  h = h.replace(/(?<!\.)\.(\s*»)?(?=<\/(?:p|h1|h2|h3)>)/g, '$1'); // jamais de point final
  if (h === last) return; last = h;
  const t = document.createElement('main'); t.id = 'app'; t.innerHTML = h; morph(app, t);
  wake(); frame();
}
const chrono = v => v.end ? `<div class="chrono" data-live="1" data-at="${v.at}" data-end="${v.end}"><b></b></div>` : '';
const sec = v => v.end ? `<span class="sec" data-live="1" data-end="${v.end}"></span>` : '';
const nom = n => (V?.faces?.[n] ? `<img class="face" src="${V.faces[n]}" alt="">` : '') + esc(n);
const noms = l => `<ul class="noms">${l.map(p => typeof p === 'string' ? `<li>${nom(p)}</li>` : `<li class="${p.on ? '' : 'off'} ${p.me ? 'moi' : ''}">${nom(p.n)}</li>`).join('')}</ul>`;
const btn = (a, txt, c = '', o = {}) => `<button class="btn ${c}" data-a="${a}" data-o='${esc(JSON.stringify(o))}' ${o.sur ? 'data-sur="1"' : ''}>${txt}</button>`;

function frame() { // chronos et pixelisation, calés sur l'horloge du serveur
  const t = V?.pause ? frame.t : (frame.t = T());
  document.querySelectorAll('[data-end]').forEach(e => {
    const end = +e.dataset.end, left = Math.max(0, end - t);
    if (e.matches('.chrono')) { const p = left / (end - e.dataset.at); e.firstElementChild.style.transform = `scaleX(${p})`; e.classList.toggle('vite', left < 5000); }
    else { const s = Math.ceil(left / 1000), x = s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s); if (e.textContent !== x) e.textContent = x; }
  });
  const c = $('canvas[data-img]'); if (c) pixel(c, Math.min(1, Math.max(0, (t - c.dataset.at) / (c.dataset.end - c.dataset.at))));
}
(function loop() { frame(); requestAnimationFrame(loop); })();
const imgs = {}; const img = u => { if (!imgs[u]) { imgs[u] = new Image(); imgs[u].src = u; } return imgs[u]; };
function pixel(c, p) {
  const i = img(c.dataset.img); if (!i.complete || !i.naturalWidth) return;
  const n = [5, 7, 9, 11, 14, 17, 21, 26, 32, 40][Math.min(9, Math.floor(p * 10))]; if (c.n === n) return; c.n = n;
  c.width = c.height = n; const x = c.getContext('2d'), r = Math.min(n / i.naturalWidth, n / i.naturalHeight), w = i.naturalWidth * r, h = i.naturalHeight * r;
  x.imageSmoothingQuality = 'high'; x.drawImage(i, (n - w) / 2, (n - h) / 2, w, h);
}

/* ---------- Accueil ---------- */
const err = () => formErr ? `<p class="corail" role="alert">${esc(formErr)}</p>` : '';
const home = () => `<div class="home" data-k="home">${SKULL('a')}${SKULL('b')}<h1>Dernier Quiz avant <em>la Fin</em></h1>
<div class="card in">${btn('creer', 'Créer une partie')}<p class="doux">à ouvrir sur le grand écran</p>
<form data-f="code"><input name="code" maxlength="4" placeholder="CODE" autocomplete="off" autocapitalize="characters" aria-label="Code de la partie" required><button class="btn m">Rejoindre</button></form>${err()}</div></div>`;
const prenom = () => `<div class="tel" data-k="prenom"><div class="corps"><div class="gros">${esc(code)}</div><h2>Ton prénom ?</h2><form data-f="nom" style="display:grid;gap:14px"><input name="nom" maxlength="16" placeholder="Prénom" autocomplete="given-name" aria-label="Prénom" required><button class="btn">J'arrive</button></form>${err()}<a href="/" class="doux">Mauvaise partie ?</a></div></div>`;
const attente = () => `<div class="ecran" data-k="att"><div class="scene"><h2>Réveil du serveur…</h2><p class="doux">Il fait la sieste quand personne ne joue</p></div></div>`;

/* ---------- Grand écran ---------- */
function ecran(v) {
  const s = scene(v), J = JEUX[v.g];
  const top = v.gi >= 0 && v.phase !== 'fin' ? `<header><span class="etapes">${v.prog.map((_, i) => `<i class="${i < v.gi ? 'ok' : i === v.gi ? 'la' : ''}"></i>`).join('')}</span><span class="f">${J[0]}${v.qi >= 0 && !['validation', 'correction'].includes(v.phase) ? ` · ${v.qi + 1}/${v.n}` : ''}</span><span class="doux">Code ${v.code}</span></header>` : '';
  return `<div class="ecran">${top}<section class="scene in" data-k="${v.phase === 'depart' ? 'salon' : v.key}">${s}</section>${pause(v)}${sauter(v)}</div>`;
}
const pause = v => v.pause ? `<div class="alerte"><div class="card"><h2>Pause</h2><p>${v.pause === 'ecran' ? `Le grand écran a disparu. Rouvre <b class="jaune">${location.host}/ecran/${v.code}</b> dessus.` : 'Plus aucun téléphone connecté. Tout le monde est mort ?'}</p></div></div>` : '';
const sauter = v => v.test && v.gi >= 0 && v.phase !== 'fin' ? `<div class="saut">${btn('sauter', 'Sauter', 'v s')}</div>` : '';
const testeur = v => btn('test', `Mode test : ${v.test ? 'activé' : 'désactivé'}`, `s ${v.test ? 'v' : 'g'}`);
const NOTE = { 1: ['Bon', 'm'], .5: ['À moitié', 'j'], 0: ['Faux', 'c'] };
const barre = (v, extra = '') => `<div style="display:flex;gap:1em;align-items:center;width:100%">${chrono(v)}${sec(v)}</div>${extra}`;
const repondu = v => `<p class="doux">${v.nans}/${v.on} ont répondu</p>`;
function scene(v) {
  const i = v.it, J = JEUX[v.g];
  switch (v.phase) {
    case 'salon': case 'depart': return `<div class="salon"><div class="card qr"><img src="/qr/${v.code}" alt="QR code pour rejoindre"><p>${esc(v.url.replace(/^https?:\/\//, ''))}</p><div class="code">${v.code}</div></div>
      <div class="card gens"><h2>${v.players.length ? `${v.players.length} joueur${v.players.length > 1 ? 's' : ''}` : rep('seul')}</h2>${noms(v.players)}${v.phase === 'depart' ? `<div class="sec" data-live="1" data-end="${v.end}"></div>${btn('annuler', 'Annuler', 'c')}` : v.on >= (v.test ? 1 : 2) ? btn('lancer', 'Lancer la partie') : '<p class="doux">Il faut au moins deux joueurs connectés</p>'}${v.phase === 'salon' ? testeur(v) : ''}</div></div>`;
    case 'intro': return `<span class="tag">Épreuve ${v.gi + 1} sur ${v.prog.length}</span><h1>${J[0]}</h1><p class="sous">${rep(v.g)}</p><p class="sous jaune">${J[1]}</p>${barre(v)}<p class="doux">${v.nready}/${v.on} prêts</p>`;
    case 'equipes': return `<h2>Le hasard a tranché</h2><div class="eqs">${['R', 'V'].map(t => `<div class="card ${t}"><h2>${EQ[t]}</h2>${noms(v.teams[t])}</div>`).join('')}</div>${chrono(v)}`;
    case 'epreuve': return `<h1>${EPR[i.k][0]}</h1><p class="sous">${EPR[i.k][1]}</p>`;
    case 'avant': if (i.img) img(i.img); return `<span class="tag">${NIV[i.lvl] || `Manche ${v.qi + 1}`}</span><h1>${i.k === 'compte' ? `Combien ${de(i.nom)} ?` : i.k === 'image' ? 'Ouvre l’œil' : `Question ${v.qi + 1}`}</h1>${i.k === 'compte' ? `<p class="sous doux">${rep('bref')}</p>` : ''}`;
    case 'montre': return `<div class="card plateau">${pose(i)}</div>${chrono(v)}`;
    case 'question':
      if (i.k === 'qcm') return `<h2>${esc(i.q)}</h2><div class="choix">${i.opts.map((o, n) => `<div class="o${n}">${FORME[n]}<span>${esc(o)}</span></div>`).join('')}</div>${barre(v, repondu(v))}`;
      if (i.k === 'compte') return `<h1>Combien ${de(i.nom)} ?</h1><p class="sous">${rep('estime')}</p>${barre(v, repondu(v))}`;
      if (i.k === 'image') return `<div class="card pix"><canvas data-live="1" data-img="${i.img}" data-at="${v.at}" data-end="${v.end}"></canvas></div>${barre(v, repondu(v))}`;
      return `<span class="tag">${i.k === 'film' ? 'Film massacré' : esc(i.theme)}</span><h2 style="max-width:22em">${i.k === 'film' ? `« ${esc(i.q)} »` : esc(i.q)}</h2>${barre(v, repondu(v))}`;
    case 'designe': return `<span class="tag ${i.team}">${EQ[i.team]}${i.k === 'devine' ? ` · ${NIV[i.lvl]}` : ''}</span><h1>${nom(i.name)}</h1><p class="sous">${i.k === 'devine' ? 'Devant l’écran, dos tourné. Tricher, c’est se retourner' : 'Les mots arrivent sur ton téléphone'}</p>${barre(v)}`;
    case 'jeu': return `<span class="tag ${i.team}">${nom(i.name)} · ${EQ[i.team]}${i.k === 'devine' ? ` · ${NIV[i.lvl]}` : ''}</span>${i.k === 'devine' ? `<div class="motgeant">${esc(i.word)}</div><ul class="noms">${v.hints.map(h => `<li>${nom(h.n)}<span class="pts">${Array.from({ length: v.max }, (_, n) => `<i class="${n < h.c ? 'x' : ''}"></i>`).join('')}</span></li>`).join('')}</ul>` : `<h1>${esc(i.name)} mime</h1><div class="sec" style="font-size:calc(14*var(--u))" data-live="1" data-end="${v.end}"></div>${chrono(v)}<h2 class="menthe">${v.trouves} trouvé${v.trouves > 1 ? 's' : ''}</h2>`}`;
    case 'resultat': { const n = v.trouves.length, mi = i.k === 'mime' && i.kind !== 'forfait'; return `<h1 class="${i.ok ? 'menthe' : 'corail'}">${mi ? `${n} mot${n > 1 ? 's' : ''} trouvé${n > 1 ? 's' : ''}` : i.ok ? 'Trouvé !' : i.kind === 'forfait' ? 'Forfait' : 'Raté'}</h1>${mi && n ? noms(v.trouves) : ''}<p class="sous">${rep(i.ok ? 'trouve' : 'rate')}</p>`; }
    case 'validation': return `<h1>Correction</h1><p class="sous">${rep('juge')}</p><h2 class="jaune">${v.done}/${v.total}</h2>${barre(v)}`;
    case 'correction': return v.words ? `<h2>Bilan</h2><div class="liste">${v.words.map(w => `<div><span class="tag ${w.team}">${nom(w.n || '—')}</span><b>${esc(w.w || 'Aucun mot')}</b><span class="f ${w.ok ? 'menthe' : 'corail'}">${w.ok ? 'Trouvé' : 'Raté'}</span></div>`).join('')}</div>${chrono(v)}` : revue(v);
    case 'fin': { const n = v.rank.length, long = n > 7; return `<h2>Classement final</h2><div class="rang ${long ? 'deux' : ''}">${v.rank.map((p, k) => `<div class="p${p.pos}" style="animation-delay:${((n - 1 - k) * Math.min(.9, 9 / n)).toFixed(2)}s"><span>${p.pos}</span>${nom(p.n)}<em>${p.pts} pts</em></div>`).join('')}</div>${btn('rejouer', 'Remettre ça', 'm')}`; }
  }
  return '';
}
const pose = i => { const u = i.img; return i.pos.map(([x, y, s, a]) => `<img src="${u}" alt="" style="left:${x}%;top:${y}%;width:${s}%;rotate:${a}deg">`).join(''); };
function revue(v) {
  const r = v.rev, tete = `<span class="tag">Réponse ${v.ri + 1}/${v.n}</span>`;
  const toutes = r.tous && `<ul class="noms avis">${r.tous.map(e => `<li class="${NOTE[e.ok][1]}">${nom(e.n)}<span>${esc(e.v)}</span><b>${NOTE[e.ok][0]}</b></li>`).join('')}</ul>`;
  if (r.k === 'compte') return `${tete}<h2>Il y avait <span class="jaune">${r.rep}</span> ${esc(r.nom)}</h2><div class="card plateau" style="height:52%">${pose(r)}</div><ul class="noms">${r.est.map(e => `<li class="${e.best ? 'moi' : ''}">${nom(e.n)} : ${e.v}</li>`).join('') || '<li>Aucune estimation</li>'}</ul>${chrono(v)}`;
  return `${tete}${r.img ? `<div class="card pix" style="height:calc(${r.tous?.length > 6 ? 11 : 20}*var(--u))"><img src="${r.img}" alt=""></div>` : `<h3 style="max-width:26em">${esc(r.q)}</h3>`}<div class="motgeant" style="font-size:calc(6.5*var(--u))">${esc(r.rep)}</div>${r.tous?.length ? toutes : r.ok.length ? noms(r.ok) : `<p class="sous corail">${rep('personne')}</p>`}${chrono(v)}`;
}

/* ---------- Téléphone ---------- */
function tel(v) {
  const t = v.me.team;
  return `<div class="tel"><header><span class="tag ${t || ''}">${nom(v.me.name)}</span>${t && v.phase !== 'fin' ? `<span class="f">${EQ[t]}</span>` : v.phase === 'salon' ? btn('quitter', 'Quitter', 'g s', { sur: 1 }).replace('class="btn', 'style="width:auto" class="btn') : ''}</header>${['question', 'jeu', 'validation', 'designe'].includes(v.phase) ? chrono(v) : ''}<section class="corps in" data-k="${v.key}:${v.mine !== undefined}:${v.check?.i ?? ''}:${v.nmot ?? ''}">${corps(v)}</section>${pause(v)}${sauter(v)}</div>`;
}
const pret = (v, txt = 'Prêt') => v.ready ? `<p class="menthe">Noté. ${v.nready}/${v.on} prêts</p>` : btn('pret', txt, 'm');
const regarde = (h, p = '') => `<h2>${h}</h2><p class="doux">${p}</p>`;
function corps(v) {
  const i = v.it, J = JEUX[v.g];
  switch (v.phase) {
    case 'salon': return `<h2>Tu es dedans, ${esc(v.me.name)}</h2>${noms(v.players)}<p class="doux">${v.players.length} dans la salle d'attente</p>${btn('selfie', v.faces[v.me.name] ? 'Refaire mon selfie' : 'Prendre un selfie', 'm')}${v.on >= (v.test ? 1 : 2) ? btn('lancer', 'Lancer la partie') : `<p>${rep('manque')}</p>`}${testeur(v)}`;
    case 'depart': return `<h2>Ça part dans</h2><div class="gros" data-live="1" data-end="${v.end}"></div>${btn('annuler', 'Attendez !', 'c')}`;
    case 'intro': return `<h2>${J[0]}</h2><p>${rep(v.g)}</p><p class="jaune">${J[1]}</p>${pret(v)}`;
    case 'equipes': return `<h2>${v.me.team ? EQ[v.me.team] : 'Spectateur'}</h2>${noms(v.teams[v.me.team] || [])}${pret(v)}`;
    case 'epreuve': return regarde(EPR[i.k][0], EPR[i.k][1]);
    case 'avant': return regarde('Lève les yeux', rep('leve'));
    case 'montre': return regarde('Compte !', rep('compter'));
    case 'question': {
      if (v.mine !== undefined) return `<h2 class="menthe">Verrouillé</h2>${i.k === 'qcm' ? `<div class="choisi o${v.mine}" role="img" aria-label="${COUL[v.mine]}">${FORME[v.mine]}</div>` : `<p class="gros" style="font-size:2rem">${esc(v.mine)}</p>`}<p class="doux">${rep('verrou')}</p>`;
      if (i.k === 'qcm') return `<div class="opts couleurs">${FORME.map((f, n) => `<button class="btn o${n}" data-a="rep" data-o='{"v":${n}}' aria-label="${COUL[n]}">${f}</button>`).join('')}</div>`;
      const num = i.k === 'compte';
      return `<form data-f="rep" style="display:grid;gap:14px"><input name="rep" ${num ? 'inputmode="numeric" pattern="[0-9]*" maxlength="4"' : 'maxlength="80"'} placeholder="${num ? 'Un nombre' : 'Ta réponse'}" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Ta réponse" required><button class="btn">Valider</button></form>`;
    }
    case 'designe': return v.chosen ? `<h2>C'est ton tour</h2><p>${rep('passage')}</p><p class="jaune">${i.k === 'devine' ? 'Va devant le grand écran et tourne-lui le dos. Ensuite, appuie' : 'Le chrono démarre dès que tu découvres le premier mot'}</p>${btn('go', i.k === 'devine' ? 'Dos tourné, je suis prêt' : 'Découvrir le premier mot')}${btn('passer', 'Passer mon tour', 'g s', { sur: 1 })}` : regarde(`${nom(i.name)} s'y colle`, rep(v.me.team === i.team ? 'equipier' : 'spectateur'));
    case 'jeu': {
      if (i.k === 'mime') return v.chosen ? `<p class="doux">Mime ceci, sans un bruit · ${NIV[i.lvl]}</p><div class="f mot">${esc(i.word)}</div>${btn('mot', 'Trouvé !', 'm', { i: v.nmot, ok: true })}${btn('mot', 'Passer ce mot', 'c', { i: v.nmot, ok: false })}<p class="menthe">${v.trouves} trouvé${v.trouves > 1 ? 's' : ''}</p>` : v.helper ? regarde('Devine le mime', rep('equipier')) : regarde(`${nom(i.name)} mime`, rep('spectateur'));
      const quit = btn('verdict', 'On abandonne ce mot', 'g s', { k: 'rate', sur: 1 });
      if (v.chosen) return `<h2>Ne te retourne pas</h2><p>Écoute ton équipe et devine</p>${quit}`;
      return v.helper ? `<h2>Fais deviner ${nom(i.name)}</h2><p>Indices donnés : <b class="jaune">${v.myHints}/${v.max}</b></p>${v.myHints < v.max ? btn('indice', "J'ai donné un indice") : '<p class="corail">Plus d’indices. Tais-toi maintenant</p>'}${btn('verdict', 'Mot trouvé !', 'm', { k: 'trouve' })}${quit}` : regarde(`${nom(i.name)} devine`, rep('spectateur'));
    }
    case 'resultat': return regarde(i.ok ? 'Trouvé !' : 'Raté', rep(i.ok ? 'trouve' : 'rate'));
    case 'validation': { const c = v.check; return c ? `<div class="card"><p class="doux">${nom(c.name)} a répondu</p><h2 class="jaune">${esc(c.v)}</h2></div><div class="card"><p class="doux">Bonne réponse</p><h3 class="menthe">${esc(c.rep)}</h3></div><div class="trio">${[0, .5, 1].map(n => btn('valide', NOTE[n][0], NOTE[n][1], { i: c.i, ok: n })).join('')}</div>${v.left > 1 ? `<p class="doux">Encore ${v.left} à juger</p>` : ''}` : regarde('Verdict rendu', rep('attente')); }
    case 'correction': {
      if (v.words) return regarde('Bilan', 'Tout est sur le grand écran.') + pret(v, 'Suivant');
      const m = v.mineRev; if (v.g === 'compte') return `<p class="doux">Ton estimation</p><div class="gros">${m ? m.v : '—'}</div>${pret(v, 'Suivant')}`;
      return `<h2 class="gros ${!m || !m.ok ? 'corail' : m.ok === 1 ? 'menthe' : ''}">${!m ? 'Rien' : m.ok === 1 ? 'Bon !' : m.ok ? 'À moitié' : 'Faux'}</h2><p>${rep(!m ? 'rien' : m.ok ? 'bon' : 'faux')}</p>${pret(v, 'Suivant')}`;
    }
    case 'fin': { const me = v.rank.find(p => p.me); return `<p class="doux">Position finale</p><div class="gros">${me ? me.pos : '?'}<sup style="font-size:.4em">${me?.pos === 1 ? 'er' : 'e'}</sup></div><h2>${me?.pts ?? 0} points</h2><p>${rep(me?.pos === 1 ? 'premier' : me && me.pos === Math.max(...v.rank.map(p => p.pos)) ? 'dernier' : 'milieu')}</p>`; }
  }
  return '';
}

/* ---------- Interactions ---------- */
let sur;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, o = JSON.parse(b.dataset.o || '{}');
  if (b.dataset.sur && sur !== b) { // double appui pour les actions qui font perdre un tour
    if (sur) sur.textContent = sur.txt; sur = b; b.txt = b.textContent; b.textContent = 'Sûr ? Appuie encore'; setTimeout(() => { if (sur === b) { b.textContent = b.txt; sur = null; } }, 2500); return;
  }
  sur = null; delete o.sur; navigator.vibrate?.(15);
  if (a === 'creer') { formErr = ''; wanted = 'creer'; b.textContent = 'Réveil du serveur…'; b.disabled = true; return connect(); }
  if (a === 'selfie') return $('#selfie').click();
  if (a === 'quitter') return tx({ t: 'quitter' });
  act(a, o);
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target.dataset.f, val = e.target.querySelector('input').value.trim(); if (!val) return;
  if (f === 'code') { location.href = '/' + val.toUpperCase(); }
  if (f === 'nom' && !joining) { joining = true; formErr = ''; if (!tx({ t: 'hello', role, code, name: val, blob: mem.get(K('blob')) || undefined })) { joining = false; formErr = 'Le serveur se réveille, réessaie dans quelques secondes.'; paint(); } }
  if (f === 'rep') act('rep', { v: val });
});
document.addEventListener('input', e => {
  if (e.target.name === 'code') e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
  if (e.target.name === 'rep') { clearTimeout(sur?.d); const v = e.target.value, p = V?.key; clearTimeout(window.dr); window.dr = setTimeout(() => tx({ t: 'a', a: 'brouillon', v, p }), 250); }
});
$('#selfie').addEventListener('change', e => { // recadré et réduit sur le téléphone avant envoi
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const i = new Image(), u = URL.createObjectURL(f); i.onerror = () => URL.revokeObjectURL(u);
  i.onload = () => { const c = document.createElement('canvas'), n = Math.min(i.naturalWidth, i.naturalHeight); c.width = c.height = 200; c.getContext('2d').drawImage(i, (i.naturalWidth - n) / 2, (i.naturalHeight - n) / 2, n, n, 0, 0, 200, 200); URL.revokeObjectURL(u);
    const d = c.toDataURL('image/jpeg', .8).split(',')[1]; mem.set(K('photo'), d); if (!tx({ t: 'photo', d })) connect(); };
  i.src = u;
});
document.addEventListener('error', e => { if (e.target.classList?.contains('face')) e.target.style.visibility = 'hidden'; }, true);
document.addEventListener('load', e => { if (e.target.classList?.contains('face')) e.target.style.visibility = ''; }, true);
window.addEventListener('popstate', () => location.reload());

const m = location.pathname.match(/^\/(ecran\/)?([a-z]{4})\/?$/i);
if (m) { code = m[2].toUpperCase(); role = m[1] ? 'screen' : 'player'; paint(); connect(); } else { role = 'player'; paint(); }
