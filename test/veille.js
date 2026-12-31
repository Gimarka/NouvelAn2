// Téléphones en veille : jamais d'aide de l'équipe adverse, jamais de blocage. Lancer : npm run veille
process.env.SPEED ||= '200';
const G = await import('../game.js'), W = ms => new Promise(r => setTimeout(r, ms));
let ko = 0; const err = {}, dit = m => { ko++; err[m] = (err[m] || 0) + 1; };
async function partie(n, { test = false, dort = .5, parti = false, long = false }) {
  const r = G.newRoom('ABCD'), on = new Set(), tous = [];
  for (let i = 0; i < n; i++) tous.push(G.join(r, 'J' + i, null, on).p), on.add(tous[i].id);
  r.test = test; G.act(r, tous[0].id, { a: 'lancer' }, on);
  const veille = p => { if (on.delete(p.id)) p.off = Date.now() - (long ? 9e5 : 0); }, reveil = p => { G.join(r, '', p.token, on); on.add(p.id); };
  const t0 = Date.now(); let cle, passages = 0, retours = 0, joues = 0;
  while (r.phase !== 'fin') {
    if (Date.now() - t0 > 20000) { dit('partie bloquée en ' + r.phase); break; }
    G.tick(r, on, true); const it = r.items[r.qi], k = G.phaseKey(r);
    if (k !== cle) { cle = k; if (r.phase === 'designe') passages++; // à chaque étape, des téléphones s'endorment ou reviennent
      tous.forEach((p, i) => { if (parti && i === n - 1) return void (r.gi >= 0 && veille(p)); Math.random() < dort ? veille(p) : reveil(p); }); if (!on.size) reveil(tous[0]); }
    if (['equipes', 'designe', 'jeu'].includes(r.phase)) {
      const e = Object.values(r.teams), R = e.filter(x => x === 'R').length;
      if (e.length !== n) dit('joueur sans équipe'); else if (Math.abs(2 * R - n) > 1) dit('équipes déséquilibrées');
    }
    if (it && (r.phase === 'designe' || r.phase === 'jeu')) {
      if (r.teams[it.pid] !== it.team) dit('joueur désigné hors de son équipe');
      const mates = tous.filter(p => p.id !== it.pid && r.teams[p.id] === it.team).length;
      if (r.phase === 'jeu') { joues++; for (const p of tous) { const v = G.view(r, p.id, on); if (v.helper && r.teams[p.id] !== it.team && n > 3) dit('un adversaire aide'); if (mates && v.helper !== (r.teams[p.id] === it.team && p.id !== it.pid)) dit('coéquipier oublié'); }
        if (Math.random() < .2) { const p = tous[Math.floor(Math.random() * n)]; if (!parti || p !== tous[n - 1]) { veille(p); await W(1); reveil(p); retours++; } } } // aller-retour en plein passage
      else if (on.has(it.pid) || it.k === 'devine') G.act(r, [...on].find(p => p === it.pid || r.teams[p] === it.team), { a: 'go' }, on);
    }
    await W(1);
  }
  return { n, test, parti, passages, joues, retours, s: ((Date.now() - t0) / 1000).toFixed(1) };
}
const cas = [[2, {}], [3, {}], [4, {}], [5, {}], [5, { long: true }], [6, { long: true, dort: .7 }], [5, { parti: true, long: true, dort: .2 }], [4, { test: true, long: true, dort: .7 }], [6, { test: true, dort: .8 }], [8, { long: true }]];
console.log((await Promise.all(cas.flatMap(c => [c, c, c]).map(c => partie(...c)))).map(x => JSON.stringify(x)).join('\n'));
console.log(ko ? err : 'OK'); process.exit(ko ? 1 : 0);
