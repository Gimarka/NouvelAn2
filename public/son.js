// Tout le son est synthétisé ici (aucun fichier, aucun droit d'auteur). Grand écran uniquement.
let ctx, sortie, musique, bruit, coupe = false, piste = null, pas = 0, prochain = 0, niveau = 0;
const hz = n => 440 * 2 ** ((n - 69) / 12); // note MIDI
export const etat = () => coupe ? 'coupe' : !ctx || ctx.state !== 'running' ? 'bloque' : 'actif';
export function construire(c) { // c peut être un contexte hors ligne (tests)
  ctx = c; sortie = ctx.createGain(); sortie.gain.value = 1.7;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; sortie.connect(comp).connect(ctx.destination);
  musique = ctx.createGain(); musique.gain.value = 1; musique.connect(sortie);
  bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function activer() { if (!ctx) construire(new AudioContext()); ctx.resume(); }
export function basculer() { if (etat() === 'bloque') return activer(); coupe = !coupe; sortie.gain.setTargetAtTime(coupe ? 0 : 1.7, ctx.currentTime, .05); }

/* ---------- Instruments ---------- */
function note(n, t, dur, vol, { type = 'sine', dest = musique, att = .008, harm = 0, coupure = 0, glisse = 0 } = {}) {
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  let fin = g; if (coupure) { fin = ctx.createBiquadFilter(); fin.type = 'lowpass'; fin.frequency.value = coupure; g.connect(fin); } fin.connect(dest);
  [[1, 1], ...(harm ? [[2, harm], [3.01, harm * .35]] : [])].forEach(([m, v]) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(hz(n) * m, t); if (glisse) o.frequency.exponentialRampToValueAtTime(hz(n + glisse) * m, t + dur * .8); a.gain.value = v; o.connect(a).connect(g); o.start(t); o.stop(t + dur + .02); });
}
function souffle(t, dur, vol, freq, { q = 1, vers = 0, dest = musique, att = .002 } = {}) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bruit; s.loop = true; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = q; if (vers) f.frequency.exponentialRampToValueAtTime(vers, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f).connect(g).connect(dest); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}

/* ---------- Musiques : une fonction par pas ---------- */
const PISTES = {
  ascenseur: { // bossa d'ascenseur, 16 mesures
    croche: 60 / 124 / 2,
    jouer(p, t) {
      const A = [[48, [64, 67, 71, 74]], [45, [60, 64, 67, 71]], [50, [60, 65, 69, 76]], [43, [59, 65, 69, 74]], [52, [62, 67, 71, 74]], [45, [61, 67, 70, 76]], [50, [60, 65, 69, 72]], [43, [59, 65, 69, 74]]];
      const M = { 0: 79, 3: 76, 4: 74, 6: 71, 8: 72, 11: 76, 14: 79, 16: 77, 19: 76, 20: 74, 22: 69, 24: 71, 28: 74, 30: 77, 32: 79, 35: 78, 36: 79, 38: 83, 40: 81, 43: 79, 46: 76, 48: 77, 51: 76, 52: 74, 54: 72, 56: 74, 59: 71, 60: 67 };
      const q = p % 64, m = Math.floor(q / 8), b = q % 8, [basse, acc] = A[m], tour = Math.floor(p / 64) % 2;
      if (b === 0 || b === 3) note(basse - 12, t, .42, .2, { type: 'triangle', coupure: 500 });
      if (b === 4 || b === 7) note(basse - 5, t, .38, .16, { type: 'triangle', coupure: 500 });
      if ([0, 3, 6, 10, 13].includes(q % 16)) acc.forEach((n, i) => note(n - (n > 72 ? 12 : 0), t + i * .006, .55, .035, { harm: .25 }));
      souffle(t, .05, b % 2 ? .028 : .014, 7500, { q: .8 }); if ([0, 3, 6, 10, 12].includes(q % 16)) souffle(t, .04, .05, 1900, { q: 6 });
      if (M[q] && !(tour && q >= 32 && q < 48)) note(M[q], t, .75, .07, { harm: .12, att: .03 }); // flûte, avec une respiration un tour sur deux
      if (tour && q >= 32 && q < 48 && q % 2 === 0) note(acc[(q / 2) % 4] + 12, t, .5, .05, { harm: .3 });
    },
  },
  quiz: { // disco-funk de plateau télé, en doubles croches, 16 mesures
    croche: 60 / 120 / 4,
    jouer(p, t) {
      const A = [[45, [60, 64, 67, 69]], [41, [60, 64, 65, 69]], [50, [60, 62, 65, 69]], [40, [59, 62, 64, 68]]];
      const mes = Math.floor(p / 16) % 16, b = p % 16, [basse, acc] = A[mes % 4], casse = mes % 8 === 7, partie = Math.floor(mes / 4); // 0 et 2 : groove, 1 et 3 : thème
      if (b % 4 === 0 && !(casse && b === 12)) { note(52, t, .2, .42, { glisse: -26, att: .002 }); souffle(t, .015, .08, 3000); }
      if (b === 4 || b === 12 || (casse && b > 12)) { souffle(t, .14, casse && b > 12 ? .13 : .2, 1700, { q: .7 }); note(57, t, .08, .08, { type: 'triangle', glisse: -7 }); }
      souffle(t, b % 4 === 2 ? .1 : .03, b % 4 === 2 ? .085 : b % 2 ? .022 : .035, 9000, { q: .7 });
      const B = [0, , 12, , 0, , 12, 0, , 0, 12, , 7, , 10, 12][b]; // basse à l'octave
      if (B !== undefined) note(basse - 12 + B, t, .17, .2, { type: 'sawtooth', coupure: 650, att: .004 });
      if ((partie % 2 ? [3, 6, 11] : [3, 6, 10, 13]).includes(b)) acc.forEach(n => note(n, t, .15, .034, { type: 'sawtooth', coupure: 2600, att: .003 }));
      const T1 = [{ 0: 76, 3: 76, 6: 79, 8: 81, 12: 79, 14: 76 }, { 0: 77, 3: 77, 6: 76, 8: 72, 12: 74, 14: 76 }, { 0: 77, 3: 77, 6: 81, 8: 84, 12: 81, 14: 77 }, { 0: 76, 3: 80, 6: 83, 8: 88, 11: 86, 14: 83 }];
      const T2 = [{ 0: 81, 2: 84, 4: 81, 7: 79, 10: 76, 12: 79 }, { 0: 81, 2: 84, 4: 81, 7: 77, 10: 76, 12: 77 }, { 0: 74, 2: 77, 4: 81, 7: 84, 10: 81, 12: 77 }, { 0: 76, 2: 80, 4: 83, 6: 86, 8: 88, 10: 86, 12: 83, 14: 80 }];
      const n = partie % 2 && (partie === 1 ? T1 : T2)[mes % 4][b]; if (n) { note(n, t, .24, .07, { type: 'square', coupure: 3000, att: .004 }); note(n - 12, t, .24, .045, { type: 'triangle', att: .004 }); }
      if (mes === 0 && b === 0 && p) souffle(t, 1.2, .1, 7000, { q: .5 });
    },
  },
};
export function remplir(jusqua) { // planifie les croches à venir
  while (piste && prochain < jusqua) { PISTES[piste].jouer(pas++, prochain); prochain += PISTES[piste].croche; }
}
export function lancer(nom, volume = 1) {
  if (!ctx) return; const t = ctx.currentTime;
  if (nom !== piste) { const vieux = musique; vieux.gain.cancelScheduledValues(t); vieux.gain.setTargetAtTime(0, t, .1); setTimeout(() => vieux.disconnect(), 6000); musique = ctx.createGain(); musique.gain.value = 0; musique.connect(sortie); piste = nom; pas = 0; prochain = t + .15; niveau = 0; }
  if (niveau !== volume) musique.gain.setTargetAtTime(niveau = volume, t, .4);
}

/* ---------- Bruitages ---------- */
const S = () => ({ dest: sortie, harm: .2 });
export const EFFETS = {
  arrivee: t => { note(72, t, .22, .16, S()); note(79, t + .09, .35, .16, S()); },
  finQuestion: t => { [72, 76, 79, 84].forEach((n, i) => note(n, t + i * .075, i === 3 ? .7 : .2, .15, { ...S(), att: .003 })); [76, 79].forEach(n => note(n, t + .225, .6, .06, S())); souffle(t + .225, .25, .05, 7000, { q: .7, dest: sortie }); }, // montant et joyeux
  transition: t => { souffle(t, .38, .16, 500, { vers: 3800, q: 1.2, dest: sortie, att: .16 }); note(67, t + .22, .4, .07, S()); note(74, t + .3, .5, .07, S()); },
  tic: (t, haut) => { note(haut ? 88 : 83, t, .07, .13, { dest: sortie, att: .002 }); souffle(t, .03, .06, 2400, { q: 4, dest: sortie }); },
  fete: t => {
    [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => note(n, t + i * .09, .6, .13, S()));
    [[.75, [60, 64, 67, 72]], [1.05, [65, 69, 72, 77]], [1.35, [67, 71, 74, 79]], [1.8, [60, 67, 72, 76, 79, 84]]].forEach(([d, l], i) => l.forEach(n => note(n, t + d, i === 3 ? 2.6 : .4, .085, { dest: sortie, type: 'triangle', coupure: 3200 })));
    for (let i = 0; i < 26; i++) note(84 + [0, 4, 7, 12, 16][Math.floor(Math.random() * 5)], t + 1.8 + Math.random() * 2.4, .45, .03, S());
    [1.8, 2.5, 3.1].forEach(d => souffle(t + d, .9, .1, 6000, { vers: 900, q: .7, dest: sortie }));
  },
};
const jouer = (nom, ...a) => { if (etat() === 'actif') EFFETS[nom](ctx.currentTime + .02, ...a); };

/* ---------- Réaction aux étapes de la partie ---------- */
let vue, horloge, dernierTic = 0, haut = false, retour;
export const intervalle = reste => .38 + .62 * Math.min(1, Math.max(0, reste / 80)); // de 1 s à 0,38 s, en douceur
export function suivre(avant, v, T) {
  vue = v; horloge = T;
  const change = avant && avant.key !== v.key;
  if (avant && v.phase === 'salon' && v.players.length > (avant.players?.length ?? v.players.length)) jouer('arrivee');
  if (change) {
    if (v.phase === 'fin') jouer('fete');
    else if (avant.phase === 'question' || avant.phase === 'jeu') jouer('finQuestion');
    else if (['intro', 'epreuve', 'avant', 'equipes', 'designe'].includes(v.phase)) jouer('transition');
  }
  if (v.phase !== 'fin') clearTimeout(retour), retour = null;
}
function ambiance() {
  if (!vue || etat() !== 'actif') return;
  if (vue.phase === 'salon' || vue.phase === 'depart') lancer('ascenseur');
  else if (vue.phase === 'fin') { if (piste === 'quiz') lancer(null); if (!retour) retour = setTimeout(() => { if (vue.phase === 'fin') lancer('ascenseur', .7); }, 6000); }
  else if (vue.phase === 'jeu') lancer(null); // seul le tic-tac pendant le chrono
  else lancer('quiz', vue.pause ? .3 : .7);
}
if (typeof document !== 'undefined') setInterval(() => {
  if (!vue || etat() !== 'actif') return;
  ambiance(); if (prochain < ctx.currentTime) prochain = ctx.currentTime + .05; // onglet mis en veille : on repart proprement
  remplir(ctx.currentTime + .5);
  if (vue.phase === 'jeu' && !vue.pause && !vue.grace) { const reste = (vue.end - horloge()) / 1000; if (reste > 0 && ctx.currentTime - dernierTic >= intervalle(reste)) { dernierTic = ctx.currentTime; haut = !haut; jouer('tic', haut); } }
}, 40);
