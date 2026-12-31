import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { WebSocketServer } from 'ws';
import QRCode from 'qrcode';
import * as G from './game.js';

const ROOT = import.meta.dirname, PORT = process.env.PORT || 3000;
const rooms = new Map(); // code -> { r, socks:Set, dirty, restored }

/* Sauvegarde : l'état chiffré est confié aux navigateurs, qui le rendent au serveur s'il a redémarré. */
let secret = process.env.SECRET;
if (!secret) { const f = path.join(ROOT, '.data'); if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32).toString('hex'), { mode: 0o600 }); secret = fs.readFileSync(f, 'utf8'); }
const KEY = crypto.createHash('sha256').update(secret).digest();
function seal(r) { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', KEY, iv), d = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify({ r, saved: Date.now() }))), c.final()]); return Buffer.concat([iv, c.getAuthTag(), d]).toString('base64'); }
function unseal(b) { try { const x = Buffer.from(b, 'base64'), d = crypto.createDecipheriv('aes-256-gcm', KEY, x.subarray(0, 12)); d.setAuthTag(x.subarray(12, 28)); return JSON.parse(zlib.gunzipSync(Buffer.concat([d.update(x.subarray(28)), d.final()]))); } catch { return null; } }

const newCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let c; do c = Array.from({ length: 4 }, () => A[crypto.randomInt(A.length)]).join(''); while (rooms.has(c)); return c; };
const add = (r, restored = false) => { const R = { r, socks: new Set(), photos: new Map(), dirty: true, restored }; rooms.set(r.code, R); return R; };
function find(code, blob) {
  let R = rooms.get(code);
  if (blob && (!R || R.restored)) {
    const s = unseal(blob);
    if (s && s.r.code === code && Date.now() - s.saved < 864e5 && (!R || s.r.seq > R.r.seq)) {
      const r = s.r; r.last = 0; G.shift(r, Date.now() - s.saved); r.players.forEach(p => { p.off ||= Date.now(); });
      if (R) { R.r = r; R.dirty = true; } else R = add(r, true);
    }
  }
  return R;
}
const online = R => new Set([...R.socks].filter(s => s.pid && R.r.players.some(p => p.id === s.pid)).map(s => s.pid));
const hasScreen = R => [...R.socks].some(s => s.role === 'screen');
const send = (s, o) => s.readyState === 1 && s.send(JSON.stringify(o));

/* ---------- HTTP ---------- */
function origin(req) {
  let host = req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`;
  if (/^(localhost|127\.)/.test(host)) { const ip = Object.values(os.networkInterfaces()).flat().find(i => i.family === 'IPv4' && !i.internal)?.address; if (ip) host = `${ip}:${PORT}`; }
  return `${(req.headers['x-forwarded-proto'] || 'http').split(',')[0]}://${host}`;
}
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const file = (res, f, cache) => fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end('404'); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': cache }); res.end(d); });
const server = http.createServer(async (req, res) => {
  let u; try { u = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400); return res.end(); }
  let m;
  if (u === '/sante') return res.end('ok');
  if (m = u.match(/^\/qr\/([A-Z]{4})$/)) { res.writeHead(200, { 'Content-Type': 'image/svg+xml' }); return res.end(await QRCode.toString(`${origin(req)}/${m[1]}`, { type: 'svg', margin: 1, color: { dark: '#0b1030', light: '#fff8ea' } })); }
  if (m = u.match(/^\/m\/([A-Z]{4})\/(\d+)-(\d+)$/)) { // adresse opaque : le nom du fichier donnerait la réponse
    const r = rooms.get(m[1])?.r, it = r && +m[2] === r.gi && +m[3] <= r.qi && r.items[+m[3]];
    if (!it?.file) { res.writeHead(404); return res.end(); }
    return file(res, path.join(ROOT, 'content', it.file), 'private, max-age=600');
  }
  if (m = u.match(/^\/p\/([A-Z]{4})\/([\w-]{12})$/)) { // selfies : en mémoire seulement, jamais sur disque
    const d = rooms.get(m[1])?.photos.get(m[2]); if (!d) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=600' }); return res.end(d);
  }
  const f = path.normalize(path.join(ROOT, 'public', u));
  if (f.startsWith(path.join(ROOT, 'public') + path.sep) && path.extname(f)) return file(res, f, u.startsWith('/fonts') ? 'max-age=604800' : 'no-cache');
  file(res, path.join(ROOT, 'public/index.html'), 'no-cache');
});

/* ---------- Temps réel ---------- */
const wss = new WebSocketServer({ server, maxPayload: 256 * 1024 });
wss.on('connection', (s, req) => {
  s.alive = true; s.on('pong', () => s.alive = true); s.on('error', () => {});
  s.on('message', raw => { s.alive = true; let m; try { m = JSON.parse(raw); } catch { return; } if (m && typeof m === 'object') try { onMsg(s, req, m); } catch (e) { console.error(e); } });
  s.on('close', () => drop(s));
});
function drop(s) { const R = s.R; if (!R) return; R.socks.delete(s); s.R = null; const p = s.pid && R.r.players.find(p => p.id === s.pid); if (p && !online(R).has(p.id)) p.off ||= Date.now(); R.dirty = true; }
function onMsg(s, req, m) {
  if (m.t === 'p') return send(s, { t: 'p' });
  if (m.t === 'creer') { if (rooms.size > 200) return send(s, { t: 'err', m: 'plein' }); return send(s, { t: 'cree', code: add(G.newRoom(newCode())).r.code }); }
  if (m.t === 'hello') {
    drop(s);
    const R = find(String(m.code || '').toUpperCase(), m.blob);
    if (!R) return send(s, { t: 'err', m: 'introuvable' });
    if (m.role === 'screen') { s.role = 'screen'; s.pid = null; }
    else {
      const { p, err } = G.join(R.r, m.name, m.token, online(R));
      if (err) return send(s, { t: 'err', m: err });
      s.role = 'player'; s.pid = p.id; send(s, { t: 'in', token: p.token, photo: R.photos.has(p.id) });
    }
    s.R = R; s.origine = origin(req); R.socks.add(s); R.dirty = true; return;
  }
  const R = s.R; if (!R) return;
  if (m.t === 'quitter' && s.pid) { G.leave(R.r, s.pid); const pid = s.pid; for (const x of [...R.socks]) if (x.pid === pid) { R.socks.delete(x); x.R = null; send(x, { t: 'bye' }); } R.dirty = true; return; }
  if (m.t === 'photo' && s.pid) {
    const p = R.r.players.find(p => p.id === s.pid), d = Buffer.from(String(m.d || ''), 'base64');
    if (p && d.length > 100 && d.length < 6e4 && d[0] === 0xff && d[1] === 0xd8) { R.photos.set(p.id, d); p.ph = Date.now(); R.dirty = true; } return;
  }
  if (m.t === 'a' && G.act(R.r, s.pid, m, online(R))) R.dirty = true;
}
setInterval(() => {
  for (const [code, R] of rooms) {
    const on = online(R);
    try { if (G.tick(R.r, on, hasScreen(R))) R.dirty = true; } catch (e) { console.error(e); }
    if (R.dirty) {
      R.dirty = false; R.r.seq++; R.unsaved = true;
      for (const s of R.socks) { const v = G.view(R.r, s.pid, on); if (s.role === 'screen') v.url = s.origine; send(s, { t: 'v', v }); }
    }
    if (R.unsaved && Date.now() - (R.savedAt || 0) > 800) { R.unsaved = false; R.savedAt = Date.now(); const b = seal(R.r); for (const s of R.socks) send(s, { t: 'blob', b }); }
    if (R.socks.size) R.empty = 0; else if (Date.now() - (R.empty ||= Date.now()) > 6 * 36e5) rooms.delete(code);
  }
}, 100);
setInterval(() => { for (const s of wss.clients) { if (!s.alive) { s.terminate(); continue; } s.alive = false; s.ping(); } }, 12000);
process.on('SIGTERM', () => { for (const R of rooms.values()) { const b = seal(R.r); for (const s of R.socks) send(s, { t: 'blob', b }); } setTimeout(() => process.exit(0), 500); });
server.listen(PORT, () => console.log(`Jeu prêt : http://localhost:${PORT}`));
