// Partie complète accélérée : 5 joueurs, redémarrage du serveur en plein jeu, vérification des fuites de réponses.
import { spawn } from 'node:child_process';
import assert from 'node:assert';
import fs from 'node:fs';
import WebSocket from 'ws';
import { bot } from './bots.js';
const PORT = +(process.env.PORT || 3999), URL = `http://localhost:${PORT}`, SPEED = process.env.SPEED || 25, N = +(process.env.N || 5);
let srv; const start = () => { srv = spawn('node', ['server.js'], { env: { ...process.env, PORT, SPEED, SECRET: 'test' }, stdio: ['ignore', 'pipe', 'inherit'] }); return new Promise(r => srv.stdout.once('data', r)); };
await start();
const bilans = {}, motsVus = new Set(), passe = {}, seen = new Set(), games = [], teams = []; let last = '', done, blob, code, sv, restarted = false, rejeu = null;
const fini = new Promise(r => done = r);
const tid = setTimeout(() => { console.error('BLOQUÉ à', last); process.exit(1); }, 100000);
let sws; const open = () => { sws = new WebSocket(URL.replace('http', 'ws')); const w = sws;
  w.on('error', () => {}); w.on('close', () => setTimeout(open, 200));
  w.on('open', () => w.send(JSON.stringify(code ? { t: 'hello', role: 'screen', code, blob } : { t: 'creer' })));
  w.on('message', d => { const m = JSON.parse(d); if (m.t === 'cree') { code = m.code; w.send(JSON.stringify({ t: 'hello', role: 'screen', code })); for (let i = 0; i < N; i++) bot(URL, code, 'J' + i, { delay: 40, onView: check }); }
    if (m.t === 'blob') blob = m.b; if (m.t === 'v') screen(m.v, d.toString()); }); };
open();
const SECRET_PH = ['avant', 'montre', 'question', 'epreuve', 'designe'];
function leak(v, raw) { if (SECRET_PH.includes(v.phase)) for (const k of ['"rep"', '"good"', '"score"', '"alt"', 'images/', 'objets/', '"words"']) assert(!raw.includes(k), `fuite ${k} en ${v.phase}`); assert(!raw.includes('"score"')); }
function check(v, b, raw) { leak(v, raw); assert(!raw.includes('"pos":[['), 'positions envoyées au téléphone'); if (v.phase === 'jeu') { if (v.it.k === 'devine') assert(!v.it.word, 'mot visible sur un téléphone'); else assert(!!v.it.word === !!v.chosen, 'mot du mime mal diffusé'); } if (v.check) assert(v.check.name !== v.me.name, 'auto-correction'); }
async function screen(v, raw) {
  sv = v; leak(v, raw); if (v.phase === 'jeu' && v.g === 'mime') assert(!v.it.word);
  if (v.key !== last) { last = v.key; seen.add(v.phase); }
  if (v.phase === 'salon' && v.on === N) sws.send(JSON.stringify({ t: 'a', a: 'lancer' }));
  if (v.phase === 'intro' && games.length === v.gi) { games.push(v.g); console.log('jeu', v.gi + 1, v.g); }
  if (v.phase === 'equipes' && !teams[v.gi]) teams[v.gi] = JSON.stringify(v.teams);
  if (v.gi === 2 && v.qi === 4 && !restarted) { restarted = true; setTimeout(async () => { console.log('redémarrage du serveur à', sv.key); srv.kill('SIGKILL'); await start(); rejeu = sv.key; }, 300); }
  if (v.phase === 'designe' || v.phase === 'jeu') (passe[v.g] ??= new Set()).add(v.it.name);
  if (v.words && !bilans[v.gi]) { bilans[v.gi] = 1; for (const w of v.words.flatMap(w => (w.w || '').split(', ')).filter(Boolean)) { assert(!motsVus.has(w), 'mot répété : ' + w); assert(!w.includes(' ')); motsVus.add(w); } }
  if (v.phase === 'fin') done(v);
}
const v = await fini; clearTimeout(tid);
assert.deepEqual(games, ['qcm', 'compte', 'quiz', 'devine', 'quiz', 'mime']);
assert(rejeu, 'redémarrage non testé'); assert.equal(teams.filter(Boolean).length, 2); assert.equal(v.rank.length, N); assert(v.rank[0].pos === 1);
assert(Object.keys(v.rank[0]).every(k => ['n', 'pts', 'pos', 'me'].includes(k)));
for (const g of ['devine', 'mime']) assert.equal(passe[g].size, N, 'tout le monde ne passe pas : ' + g);
assert(v.rank[0].pts > 0);
console.log('phases :', [...seen].join(' ')); console.log('équipes :', teams.filter(Boolean).join('\n  ')); console.log('classement :', v.rank.map(p => p.pos + '.' + p.n).join(' ')); console.log('OK');
srv.kill(); process.exit(0);
