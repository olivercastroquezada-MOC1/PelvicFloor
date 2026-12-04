/* Kegel · Suelo pélvico — app web instalable (PWA) */
(function () {
'use strict';
const APP_VERSION = '2.0.2';
const { useState, useEffect, useRef, useMemo } = React;
const h = (t, p, ...c) => {
  if (p && p.class !== undefined) { const { class: cl, ...r } = p; p = { ...r, className: cl }; }
  if (t === 'button' && (!p || !p.type)) p = { ...(p || {}), type: 'button' };
  return React.createElement(t, p, ...c);
};
const html = htm.bind(h);

/* ---------- Colores ---------- */
const C = { bg: '#0B1114', card: '#121B1F', line: '#1E2B30', sage: '#6EE7B7', tur: '#2DD4BF', sand: '#FDE68A', red: '#F87171', dark: '#06231a', soft: '#C5D6D1' };

/* ---------- Entorno ---------- */
const UA = navigator.userAgent || '';
const IOS = /iPad|iPhone|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => window.navigator.standalone === true || (!!window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
const VIB = !IOS && typeof navigator.vibrate === 'function';

/* ---------- Iconos (Lucide) ---------- */
const IC = {
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
  vol: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  mute: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>',
  vib: '<path d="m2 8 2 2-2 2 2 2-2 2"/><path d="m22 8-2 2 2 2-2 2 2 2"/><rect width="8" height="14" x="8" y="5" rx="1"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  skip: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  up: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  wind: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
  bars: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  edit: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/>',
  chevup: '<path d="m18 15-6-6-6 6"/>',
  chevdown: '<path d="m6 9 6 6 6-6"/>',
  chevright: '<path d="m9 18 6-6-6-6"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  phone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
  list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
  plussq: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 12h8"/><path d="M12 8v8"/>'
};
const Ic = ({ n, s = 22 }) => h('svg', { width: s, height: s, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false', dangerouslySetInnerHTML: { __html: IC[n] || '' } });

/* ---------- Utilidades ---------- */
const pad = n => String(n).padStart(2, '0');
const dk = d => { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const back = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00:00').getTime() - new Date(a + 'T12:00:00').getTime()) / 864e5);
const fm = v => String(v).replace('.', ',');
const mmss = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + pad(s % 60); };
const durTxt = s => s < 60 ? Math.round(s) + ' s' : fm((s / 60).toFixed(1)) + ' min';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pl = (n, a, b) => n === 1 ? a : b;
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const dLabel = d => {
  if (d === dk()) return 'Hoy';
  if (d === dk(back(1))) return 'Ayer';
  const [y, m, da] = d.split('-').map(Number);
  return da + ' ' + MES[m - 1] + (y !== new Date().getFullYear() ? ' ' + y : '');
};
const hhmm = ts => { if (!ts) return ''; const d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };

/* ---------- Almacenamiento seguro ---------- */
const K = 'pelvicfloor.v1', KP = 'pelvicfloor.pending';
const MAXH = 2000, MAXR = 30, MAXB = 10;
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const lsDel = k => { try { localStorage.removeItem(k); } catch (e) { } };

const PO = { acostado: 'Acostado', sentado: 'Sentado', pie: 'De pie' };
const TN = { flick: 'Flicks', hold: 'Holds', elev: 'El Elevador', inv: 'Kegel inverso' };
const TYPES = Object.keys(TN);

const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
const num = (v, mn, mx, df) => { v = Number(v); return Number.isFinite(v) ? Math.min(mx, Math.max(mn, v)) : df; };
const half = v => Math.round(v * 2) / 2;
const bool = (v, df) => typeof v === 'boolean' ? v : df;
const str = (v, df, mx = 40) => typeof v === 'string' && v.trim() ? v.trim().slice(0, mx) : df;
const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const okP = p => PO[p] ? p : 'sentado';
const CHK = ['mus', 'resp', 'rel', 'pain'];

const defBlock = (t, q, p) => {
  if (t === 'flick') return { t, nm: TN.flick, c: 1, r: 1.5, n: 15, p: p || 'sentado' };
  if (t === 'elev') return { t, nm: TN.elev, c: 2, r: 2, n: 5, p: p || 'sentado' };
  if (t === 'inv') return { t, nm: TN.inv, c: 4, r: 5, n: 8, p: p || 'acostado' };
  return { t: 'hold', nm: TN.hold, c: q || 5, r: q || 5, n: 10, p: p || 'sentado' };
};
const cleanBlock = b => {
  if (!isObj(b) || !TYPES.includes(b.t)) return null;
  const d = defBlock(b.t, 5, okP(b.p));
  return { t: b.t, nm: str(b.nm, TN[b.t]), c: half(num(b.c, 1, 30, d.c)), r: half(num(b.r, 1, 30, d.r)), n: Math.round(num(b.n, 1, 60, d.n)), p: okP(b.p) };
};
const cleanChk = c => { const o = {}; CHK.forEach(k => { o[k] = !!(c && c[k]); }); return o; };
const cleanSess = s => {
  if (!isObj(s) || !isDate(s.d)) return null;
  const o = { id: typeof s.id === 'string' && s.id ? s.id.slice(0, 40) : uid(), d: s.d, ts: num(s.ts, 0, 9e15, 0), nm: str(s.nm, 'Sesión'), s: Math.round(num(s.s, 0, 86400, 0)), c: Math.round(num(s.c, 0, 1e5, 0)) };
  if (s.part) o.part = true;
  if (isObj(s.chk)) o.chk = cleanChk(s.chk);
  return o;
};
const cleanRt = r => {
  if (!isObj(r) || !Array.isArray(r.b)) return null;
  const b = r.b.map(cleanBlock).filter(Boolean).slice(0, MAXB);
  if (!b.length) return null;
  return { id: typeof r.id === 'string' && r.id ? r.id.slice(0, 40) : uid(), nm: str(r.nm, 'Mi rutina'), b };
};
const cleanCfg = c => {
  c = isObj(c) ? c : {};
  const f = isObj(c.free) ? c.free : {};
  const ft = f.t === 'flick' ? 'flick' : 'hold';
  const d = defBlock(ft, 5);
  return {
    hold: Math.round(num(c.hold, 2, 15, 5)),
    bumped: isDate(c.bumped) ? c.bumped : null,
    sound: bool(c.sound, true),
    silent: bool(c.silent, true),
    vib: bool(c.vib, true),
    disc: bool(c.disc, false),
    goal: Math.round(num(c.goal, 1, 3, 1)),
    onb: bool(c.onb, false),
    free: { t: ft, c: half(num(f.c, 1, 30, d.c)), r: half(num(f.r, 1, 30, d.r)), n: Math.round(num(f.n, 1, 60, d.n)), p: okP(f.p) }
  };
};
const cleanData = s => {
  s = isObj(s) ? s : {};
  const seen = new Set();
  const fix = o => { if (seen.has(o.id)) o.id = uid(); seen.add(o.id); return o; };
  const hist = (Array.isArray(s.hist) ? s.hist : []).map(cleanSess).filter(Boolean).map(fix)
    .sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.ts - b.ts).slice(-MAXH);
  const rt = (Array.isArray(s.rt) ? s.rt : []).map(cleanRt).filter(Boolean).map(fix).slice(0, MAXR);
  return { v: 2, hist, cfg: cleanCfg(s.cfg), rt };
};
const load = () => { let s = null; try { s = JSON.parse(lsGet(K) || 'null'); } catch (e) { s = null; } return cleanData(s); };

/* Recupera una sesión interrumpida (iOS puede cerrar la app en segundo plano) */
let RECOVERED = false;
(function () {
  const raw = lsGet(KP); if (!raw) return; lsDel(KP);
  try {
    const p = JSON.parse(raw);
    const s = cleanSess({ ...p, id: uid(), part: true });
    if (s && s.s >= 20) { const d = load(); d.hist.push(s); d.hist = d.hist.slice(-MAXH); if (lsSet(K, JSON.stringify(d))) RECOVERED = true; }
  } catch (e) { }
})();

/* ---------- Audio sintetizado (tipo cuenco) ---------- */
let AC = null;
const ensure = silent => {
  try { if (navigator.audioSession) navigator.audioSession.type = silent ? 'playback' : 'ambient'; } catch (e) { }
  try {
    if (!AC) { const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return; AC = new Ctx(); }
    if (AC.state !== 'running') { const pr = AC.resume(); if (pr && pr.catch) pr.catch(() => { }); }
    const b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0);
  } catch (e) { }
};
const tone = (f, d, v) => {
  if (!AC) return;
  const play = () => {
    if (!AC || AC.state !== 'running') return;
    try {
      const n = AC.currentTime;
      [[1, 1], [2.76, .28], [5.4, .09]].forEach(([m, g]) => {
        const o = AC.createOscillator(), a = AC.createGain();
        o.type = 'sine'; o.frequency.value = f * m;
        a.gain.setValueAtTime(0, n); a.gain.linearRampToValueAtTime(v * g, n + .02); a.gain.exponentialRampToValueAtTime(.0001, n + d);
        o.connect(a); a.connect(AC.destination); o.start(n); o.stop(n + d + .05);
      });
    } catch (e) { }
  };
  if (AC.state === 'running') play();
  else { try { const pr = AC.resume(); if (pr && pr.then) pr.then(play).catch(() => { }); } catch (e) { } }
};
const FQ = { inhale: [330, 1.8], contract: [494, 1.3], hold: [587, .9], relax: [262, 2], done: [523, 3.2] };
const VP = { inhale: [20], contract: [60], hold: [15], relax: [18, 60, 18], done: [80, 60, 80, 60, 160] };
const cue = (p, c) => {
  if (!p) return;
  if (c.sound && FQ[p.k]) { const [f, d] = FQ[p.k]; tone(f * (p.fm || 1), d, .17); }
  if (c.vib && VIB) { try { navigator.vibrate(VP[p.k]); } catch (e) { } }
};

/* ---------- Generador de fases ---------- */
const gen = (b, prev) => {
  const chg = !!prev && prev.p !== b.p;
  const o = [{ k: 'inhale', d: chg ? 6 : 3, s: 1.1, t: chg ? 'Cambia de postura' : 'Prepárate', sub: (chg ? 'Ahora: ' : 'Postura: ') + PO[b.p].toLowerCase(), n: b.nm }];
  for (let i = 1; i <= b.n; i++) {
    const B = { n: b.nm, rep: i + '/' + b.n };
    if (b.t === 'flick') o.push({ ...B, k: 'contract', d: b.c, s: .55, t: 'Contraer', sub: 'Pulso rápido', c: 1 }, { ...B, k: 'relax', d: b.r, s: .95, t: 'Relajar', sub: 'Suelta por completo' });
    else if (b.t === 'hold') {
      o.push({ ...B, k: 'contract', d: Math.min(1, b.c), s: .55, t: 'Contraer', sub: 'Solo el suelo pélvico', c: 1 });
      if (b.c > 1) o.push({ ...B, k: 'hold', d: b.c - 1, s: .55, t: 'Mantener', sub: 'Respira con normalidad' });
      o.push({ ...B, k: 'relax', d: b.r, s: .95, t: 'Relajar', sub: 'Suelta por completo' });
    } else if (b.t === 'elev') {
      [[.3, '30 %', 1], [.6, '60 %', 1.122], [1, '100 %', 1.26]].forEach(([l, x, f], j) => o.push({ ...B, k: j === 2 ? 'hold' : 'contract', d: 2, s: .9 - .4 * l, t: j === 2 ? 'Mantener' : 'Contraer', sub: 'Piso ' + (j + 1) + ' de 3 · ' + x, c: j === 0 ? 1 : 0, fm: f }));
      [[.6, '60 %', 1.122], [.3, '30 %', 1]].forEach(([l, x, f]) => o.push({ ...B, k: 'relax', d: 2, s: .9 - .4 * l, t: 'Relajar', sub: 'Bajando a ' + x, fm: f }));
      o.push({ ...B, k: 'relax', d: 3, s: 1, t: 'Relajar', sub: 'Suelta por completo' });
    } else o.push({ ...B, k: 'inhale', d: 4, s: 1.18, t: 'Inhalar', sub: 'Baja el diafragma y suelta el suelo pélvico' }, { ...B, k: 'relax', d: 5, s: 1, t: 'Relajar', sub: 'Exhala sin empujar' });
  }
  return o;
};
const build = bs => bs.flatMap((b, i) => gen(b, bs[i - 1]).map(p => ({ ...p, bi: i + 1, bn: bs.length })));
const dur = bs => build(bs).reduce((a, p) => a + p.d, 0);
const mins = bs => Math.max(1, Math.round(dur(bs) / 60));

const RT = q => [
  { id: 'wake', nm: 'Despertar Rápido', po: 'Sentado', ic: 'zap', tg: 'Flicks · Holds suaves', b: [{ t: 'flick', nm: 'Flicks', c: 1, r: 1.5, n: 16, p: 'sentado' }, { t: 'hold', nm: 'Holds suaves', c: 4, r: 4, n: 8, p: 'sentado' }] },
  { id: 'str', nm: 'Fuerza y Resistencia', po: 'Acostado y de pie', ic: 'up', tg: 'Holds largos · Elevador', b: [{ t: 'hold', nm: 'Holds largos', c: q + 3, r: q + 3, n: 9, p: 'acostado' }, { t: 'elev', nm: 'El Elevador', n: 5, p: 'pie' }, { t: 'hold', nm: 'Holds largos', c: q + 3, r: q + 3, n: 5, p: 'pie' }] },
  { id: 'ctl', nm: 'Control Total', po: 'Mixto', ic: 'leaf', tg: 'Equilibrada · Kegel inverso', b: [{ t: 'flick', nm: 'Flicks', c: 1, r: 1.5, n: 10, p: 'sentado' }, { t: 'hold', nm: 'Holds', c: q, r: q, n: 8, p: 'sentado' }, { t: 'elev', nm: 'El Elevador', n: 3, p: 'pie' }, { t: 'inv', nm: 'Kegel inverso', n: 7, p: 'acostado' }] }
];
const EX = q => [
  { id: 'flick', ic: 'zap', nm: 'Flicks', sub: 'Pulsos rápidos', lv: 'Fibras rápidas', tx: 'Contrae y suelta de inmediato: 1 s para contraer y 1,5 s para soltar. Trabaja las fibras rápidas y el control de urgencia.', how: ['Eleva el suelo pélvico, como al detener el flujo de orina.', 'Suelta por completo antes del siguiente pulso.', 'Glúteos, abdomen y muslos permanecen relajados.'], b: { t: 'flick', nm: 'Flicks', c: 1, r: 1.5, n: 15, p: 'sentado' } },
  { id: 'hold', ic: 'layers', nm: 'Holds', sub: 'Sostenidos y resistencia', lv: 'Fuerza base', tx: 'Contracción constante de 5 a 10 s con un descanso igual. Construye la fuerza base y el soporte.', how: ['Sube el suelo pélvico de forma suave y sostenida.', 'Respira con normalidad, sin contener el aire.', 'Descansa el mismo tiempo que contrajiste.'], b: { t: 'hold', nm: 'Holds', c: q, r: q, n: 10, p: 'sentado' } },
  { id: 'post', ic: 'trend', nm: 'Kegel por postura', sub: 'Progresión gravitacional', lv: '3 niveles', tx: 'La misma contracción, con más carga de gravedad en cada nivel.', how: ['Acostado: boca arriba con rodillas flexionadas; aprende a aislar el músculo.', 'Sentado: pelvis neutra, sin tensar la zona lumbar.', 'De pie: carga total de la gravedad para la estabilidad diaria.'], ps: [['acostado', 'Inicial'], ['sentado', 'Intermedio'], ['pie', 'Avanzado']] },
  { id: 'elev', ic: 'up', nm: 'El Elevador', sub: 'Contracción escalonada', lv: 'Control fino', tx: 'Tres pisos de intensidad (30 %, 60 %, 100 %) y descenso controlado antes de relajar.', how: ['Sube un piso cada 2 s sin saltarte ninguno.', 'Baja piso por piso, sin soltar de golpe.', 'Termina con una relajación completa.'], b: { t: 'elev', nm: 'El Elevador', n: 5, p: 'sentado' } },
  { id: 'inv', ic: 'wind', nm: 'Kegel inverso', sub: 'Relajación diafragmática', lv: 'Previene hipertonía', tx: 'Respiración profunda: el diafragma baja y el suelo pélvico se suelta por completo.', how: ['Inhala por la nariz y deja que el abdomen se expanda.', 'Siente cómo el suelo pélvico desciende y se abre.', 'Exhala sin empujar ni apretar.'], b: { t: 'inv', nm: 'Kegel inverso', n: 8, p: 'acostado' } }
];
const MSG = ['Relaja la mandíbula y los hombros', 'No contengas la respiración', 'Suelta los glúteos', 'Deja el abdomen blando', 'Suelta los muslos'];
const PCOL = { inhale: C.tur, contract: C.sage, hold: C.sage, relax: C.sand };

/* ---------- Progreso y evaluación ---------- */
const streakOf = H => { const days = new Set(H.map(s => s.d)); let n = 0; for (let k = days.has(dk()) ? 0 : 1; days.has(dk(back(k))); k++) n++; return n; };
const todayOf = H => { const t = dk(); return H.filter(s => s.d === t).length; };
const CHKL = [
  ['mus', 'Sentí el músculo subir y soltar'],
  ['resp', 'Respiré con normalidad'],
  ['rel', 'Glúteos, abdomen y muslos relajados'],
  ['pain', 'Sentí dolor o molestia']
];
const tipsOf = c => {
  const o = [];
  if (c.pain) o.push(['alert', C.red, 'Si sentiste dolor, detente. Practica Kegel inverso, baja la intensidad y, si persiste, consulta a un fisioterapeuta de suelo pélvico.']);
  if (!c.mus) o.push(['help', C.sand, 'Si no sentiste el músculo, practica acostado y repasa «Cómo ubicar el músculo» en Ejercicios.']);
  if (!c.resp) o.push(['wind', C.sand, 'Exhala suave al contraer; no retengas el aire.']);
  if (!c.rel) o.push(['leaf', C.sand, 'Baja la intensidad a un 50–70 % para no ayudarte con glúteos, abdomen o muslos.']);
  if (!o.length) o.push(['check', C.sage, 'Técnica correcta. Sigue así y sube la duración poco a poco.']);
  return o;
};

/* ---------- Respaldo ---------- */
const download = (txt, name, say) => {
  try {
    const u = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 5000); say('Respaldo descargado');
  } catch (e) { say('No se pudo exportar el respaldo'); }
};
const exportData = (D, say) => {
  const name = 'pelvicfloor-respaldo-' + dk() + '.json';
  const txt = JSON.stringify({ app: 'kegel', v: 2, exportado: new Date().toISOString(), data: D });
  try {
    const file = new File([txt], name, { type: 'application/json' });
    if (IOS && isStandalone() && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: 'Respaldo Kegel' }).then(() => say('Respaldo listo')).catch(e => { if (!e || e.name !== 'AbortError') download(txt, name, say); });
      return;
    }
  } catch (e) { }
  download(txt, name, say);
};
const parseBackup = txt => {
  let o; try { o = JSON.parse(txt); } catch (e) { return null; }
  if (isObj(o) && isObj(o.data)) o = o.data;
  if (!isObj(o) || !(Array.isArray(o.hist) || Array.isArray(o.rt) || isObj(o.cfg))) return null;
  return cleanData(o);
};

/* ---------- Service worker (modo sin conexión y actualizaciones) ---------- */
let swWaiting = null, wantReload = false;
const swSubs = new Set();
const swNotify = () => swSubs.forEach(f => f(swWaiting));
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      const track = w => { if (!w) return; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) { swWaiting = w; swNotify(); } }); };
      if (reg.waiting && navigator.serviceWorker.controller) { swWaiting = reg.waiting; swNotify(); }
      track(reg.installing);
      reg.addEventListener('updatefound', () => track(reg.installing));
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => { }); });
    }).catch(() => { });
    let done = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (done || !wantReload) return; done = true; location.reload(); });
  });
}
const applyUpdate = () => {
  wantReload = true;
  try { if (swWaiting) swWaiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) { }
  setTimeout(() => location.reload(), 2500);
};

/* ---------- Componentes básicos ---------- */
const Ch = ({ on, children, ...r }) => html`<button class=${'chip ' + (on ? 'on' : '')} aria-pressed=${!!on} ...${r}>${children}</button>`;
const St = ({ l, v, u, mn, mx, sp = 1, on }) => html`<div class="flex items-center justify-between py-1.5">
  <span class="text-sm">${l}</span>
  <div class="flex items-center gap-3">
    <button class="step" aria-label=${'Menos ' + l} disabled=${v <= mn} onClick=${() => on(Math.max(mn, +(v - sp).toFixed(1)))}><${Ic} n="minus" s=${16}/></button>
    <span class="w-16 text-center tabular-nums text-sm">${fm(v)}${u ? ' ' + u : ''}</span>
    <button class="step" aria-label=${'Más ' + l} disabled=${v >= mx} onClick=${() => on(Math.min(mx, +(v + sp).toFixed(1)))}><${Ic} n="plus" s=${16}/></button>
  </div></div>`;
const Hd = ({ t, s, right }) => html`<div class="pt-6 pb-1 flex items-start justify-between gap-3"><div><h1 class="text-2xl font-semibold">${t}</h1><p class="text-sm mut mt-1">${s}</p></div>${right || null}</div>`;
const Sw = ({ on, set, label }) => html`<button role="switch" aria-checked=${!!on} aria-label=${label} class=${'sw ' + (on ? 'on' : '')} onClick=${() => set(!on)}><span></span></button>`;
const Row = ({ l, s, children }) => html`<div class="flex items-center justify-between gap-4 py-2.5"><div class="min-w-0"><div class="text-sm">${l}</div>${s && html`<div class="text-xs mut mt-0.5">${s}</div>`}</div><div class="shrink-0">${children}</div></div>`;
const Badge = ({ ic, col, s = 48 }) => html`<div class="rounded-2xl grid place-items-center shrink-0" style=${{ width: s, height: s, background: col + '1f', color: col }}><${Ic} n=${ic}/></div>`;
const Sec = ({ t, children }) => html`<section><h3 class="sec-t">${t}</h3>${children}</section>`;
const Tl = ({ v, l, ic }) => html`<div class="card p-3 text-center"><div class="mx-auto mb-1 w-fit" style=${{ color: C.sage }}><${Ic} n=${ic} s=${18}/></div><div class="text-xl font-semibold tabular-nums">${v}</div><div class="text-xs mut">${l}</div></div>`;

/* Hoja de confirmación (reemplaza alert/confirm nativos) */
function Sheet({ o, close }) {
  useEffect(() => { const k = e => { if (e.key === 'Escape') { close(); o.x && o.x(); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [o]);
  return html`<div class="sheet-bg" onClick=${() => { close(); o.x && o.x(); }}>
    <div class="sheet" role="dialog" aria-modal="true" aria-label=${o.t} onClick=${e => e.stopPropagation()}>
      <div class="text-lg font-semibold">${o.t}</div>
      ${o.m && html`<p class="text-sm mut mt-1.5">${o.m}</p>`}
      <div class="mt-5 space-y-2">${o.a.map((a, k) => html`<button key=${k} class=${'btn w-full ' + (a.k === 'pri' ? 'btn-pri' : a.k === 'danger' ? 'btn-danger' : 'btn-sec')} onClick=${() => { close(); a.on && a.on(); }}>${a.l}</button>`)}</div>
    </div></div>`;
}

/* ---------- Reproductor ---------- */
function Done({ res, part, hoy, goal, onChk, onClose }) {
  const [c, setC] = useState({ mus: false, resp: false, rel: false, pain: false });
  const [touched, setTouched] = useState(false);
  const tg = k => { setTouched(true); setC(x => ({ ...x, [k]: !x[k] })); };
  const tips = tipsOf(c);
  return html`<div class="w-full max-w-md mx-auto h-full overflow-y-auto px-6 py-8 fade">
    <div class="flex flex-col items-center text-center">
      <div class="w-20 h-20 rounded-full grid place-items-center mb-5" style=${{ background: C.sage + '22', color: C.sage }}><${Ic} n="check" s=${36}/></div>
      <h2 class="text-2xl font-semibold">${part ? 'Sesión guardada' : '¡Sesión completada!'}</h2>
      <p class="mut mt-2 text-sm">${durTxt(res.s)} · ${res.cn} ${pl(res.cn, 'contracción', 'contracciones')}</p>
      <p class="text-sm mt-2" style=${{ color: hoy >= goal ? C.sage : C.sand }}>${hoy >= goal ? 'Meta de hoy cumplida (' + hoy + ' de ' + goal + ')' : 'Hoy llevas ' + hoy + ' de ' + goal + ' ' + pl(goal, 'sesión', 'sesiones')}</p>
    </div>
    <div class="card p-4 mt-6">
      <div class="font-semibold">¿Cómo te fue?</div>
      <p class="text-xs mut mt-0.5">Marca lo que aplique. Con esto la app te dice si lo estás haciendo bien.</p>
      <div class="mt-3 space-y-2">${CHKL.map(([k, l]) => html`<button key=${k} role="checkbox" aria-checked=${c[k]} class="chk w-full" onClick=${() => tg(k)}>
        <span class=${'box ' + (c[k] ? (k === 'pain' ? 'bad' : 'on') : '')}>${c[k] && html`<${Ic} n="check" s=${14}/>`}</span><span class="text-sm text-left">${l}</span></button>`)}</div>
    </div>
    ${touched && html`<div class="mt-3 space-y-2">${tips.map(([ic, col, t], k) => html`<div key=${k} class="card p-3 flex gap-3 items-start fade"><span class="shrink-0 mt-0.5" style=${{ color: col }}><${Ic} n=${ic} s=${18}/></span><span class="text-sm" style=${{ color: C.soft }}>${t}</span></div>`)}</div>`}
    <button class="btn btn-pri w-full mt-6" onClick=${() => { if (touched && res.id) onChk(res.id, c); onClose(); }}>${touched ? 'Guardar y terminar' : 'Listo'}</button>
    ${touched && html`<button class="w-full text-sm mut py-3 mt-1" onClick=${onClose}>Omitir evaluación</button>`}
  </div>`;
}

function Player({ ph, name, cfg, upd, onEnd, onChk, onClose, ask, hoy, goal }) {
  const [i, setI] = useState(0), [t, setT] = useState(0), [run, setRun] = useState(true), [fin, setFin] = useState(null), [res, setRes] = useState(null);
  const R = useRef({ i: 0, t: 0, run: true, done: false });
  const cum = useMemo(() => { let a = 0; return ph.map(p => (a += p.d)); }, [ph]);
  const total = cum[cum.length - 1] || 1;
  const st = () => { const { i, t } = R.current; let s = t, cn = 0; for (let k = 0; k < i && k < ph.length; k++) { s += ph[k].d; if (ph[k].c) cn++; } return { s, cn }; };
  const finish = kind => {
    const r = R.current; if (r.done) return;
    r.done = true; r.run = false;
    if (kind === 'full') { r.i = ph.length; r.t = 0; }
    lsDel(KP);
    if (kind === 'full') cue({ k: 'done' }, cfg);
    const x = st();
    const id = onEnd(x, kind === 'part', name);
    setRun(false); setRes({ ...x, id }); setFin(kind);
  };
  const savePending = () => { const r = R.current; if (r.done) return; const x = st(); if (x.s >= 20) lsSet(KP, JSON.stringify({ d: dk(), ts: Date.now(), nm: name, s: Math.round(x.s), c: x.cn })); };

  useEffect(() => {
    let last = performance.now();
    const id = setInterval(() => {
      const n = performance.now(), dt = Math.min((n - last) / 1000, .5); last = n;
      const r = R.current; if (!r.run || r.done) return;
      r.t += dt;
      while (r.t >= ph[r.i].d) { r.t -= ph[r.i].d; r.i++; if (r.i >= ph.length) { finish('full'); return; } }
      setI(r.i); setT(r.t);
    }, 100);
    return () => clearInterval(id);
  }, []);
  useEffect(() => { if (!R.current.done && R.current.run) cue(ph[i], cfg); }, [i]);
  /* Pantalla encendida, pausa automática al bloquear y recuperación */
  useEffect(() => {
    let wl = null, alive = true;
    const req = () => {
      try {
        if (navigator.wakeLock && document.visibilityState === 'visible' && !R.current.done)
          navigator.wakeLock.request('screen').then(x => { if (alive) wl = x; else x.release().catch(() => { }); }).catch(() => { });
      } catch (e) { }
    };
    const onVis = () => {
      if (document.visibilityState === 'hidden') { const r = R.current; if (!r.done) { r.run = false; setRun(false); savePending(); } }
      else { lsDel(KP); req(); }
    };
    req();
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', savePending);
    return () => { alive = false; document.removeEventListener('visibilitychange', onVis); window.removeEventListener('pagehide', savePending); try { wl && wl.release().catch(() => { }); } catch (e) { } };
  }, []);

  const toggle = () => { const r = R.current; if (r.done) return; ensure(cfg.silent); r.run = !r.run; setRun(r.run); if (r.run) lsDel(KP); };
  const skip = () => { const r = R.current; if (r.done) return; if (r.run) ensure(cfg.silent); r.t = 0; r.i++; if (r.i >= ph.length) { finish('full'); return; } setI(r.i); setT(0); };
  const exit = () => {
    const r = R.current; if (r.done) { onClose(); return; }
    const was = r.run; r.run = false; setRun(false);
    const x = st();
    const resume = () => { if (was && !R.current.done) { ensure(cfg.silent); R.current.run = true; setRun(true); } };
    const quit = () => { lsDel(KP); onClose(); };
    if (x.s < 20) { ask({ t: '¿Salir de la sesión?', m: 'Llevas menos de 20 segundos, así que no se guardará.', x: resume, a: [{ l: 'Seguir entrenando', k: 'pri', on: resume }, { l: 'Salir', k: 'danger', on: quit }] }); return; }
    ask({ t: '¿Terminar ahora?', m: 'Llevas ' + durTxt(x.s) + ' y ' + x.cn + ' ' + pl(x.cn, 'contracción', 'contracciones') + '.', x: resume, a: [{ l: 'Seguir entrenando', k: 'pri', on: resume }, { l: 'Terminar y guardar', on: () => finish('part') }, { l: 'Salir sin guardar', k: 'danger', on: quit }] });
  };

  if (fin) { const shown = res || { ...st(), id: null }; return html`<div class="ov"><${Done} res=${shown} part=${fin === 'part'} hoy=${hoy} goal=${goal} onChk=${onChk} onClose=${onClose}/></div>`; }

  const p = ph[i], CL = PCOL[p.k], disc = cfg.disc;
  const tr = d => 'transform ' + d + 's cubic-bezier(.45,0,.2,1)';
  const dd = p.k === 'contract' ? Math.min(p.d, 1) : p.d;
  const el = Math.min(total, (i > 0 ? cum[i - 1] : 0) + t);
  return html`<div class="ov"><div class="w-full max-w-md mx-auto h-full px-5 flex flex-col">
    <div class="flex items-center justify-between py-3">
      <button class="ib mut" aria-label="Salir" onClick=${exit}><${Ic} n="x"/></button>
      <div class="text-center min-w-0 px-2">${!disc && html`<div class="text-sm font-semibold truncate">${p.n}</div><div class="text-xs mut truncate">${p.rep ? 'Repetición ' + p.rep + (p.bn > 1 ? ' · Parte ' + p.bi + '/' + p.bn : '') : name}</div>`}</div>
      <div class="flex">
        <button class="ib mut" aria-label=${disc ? 'Mostrar textos' : 'Modo discreto'} onClick=${() => upd({ disc: !disc })}><${Ic} n=${disc ? 'eyeoff' : 'eye'}/></button>
        <button class="ib" style=${{ color: cfg.sound ? C.sage : 'var(--mut)' }} aria-label=${cfg.sound ? 'Silenciar' : 'Activar sonido'} onClick=${() => { if (!cfg.sound) ensure(cfg.silent); upd({ sound: !cfg.sound }); }}><${Ic} n=${cfg.sound ? 'vol' : 'mute'}/></button>
        ${VIB && html`<button class="ib" style=${{ color: cfg.vib ? C.sage : 'var(--mut)' }} aria-label="Vibración" onClick=${() => upd({ vib: !cfg.vib })}><${Ic} n="vib"/></button>`}
      </div>
    </div>
    <div class="flex-1 flex flex-col items-center justify-center">
      <div class="relative" style=${{ width: 220, height: 220, opacity: run ? 1 : .45, transition: 'opacity .3s' }}>
        ${p.d >= 2 && run && html`<div key=${i} class="rip" style=${{ borderColor: CL }}></div>`}
        ${[[1.12, .45, 0], [1.24, .28, .07], [1.36, .14, .14]].map(([m, o, dl], k) => html`<div key=${k} class="absolute inset-0 rounded-full" style=${{ border: '1.5px solid ' + CL, opacity: o, transform: 'scale(' + (p.s * m) + ')', transition: tr(dd) + ' ' + dl + 's,border-color .6s' }}></div>`)}
        <div class=${'absolute inset-0 ' + (p.k === 'hold' && run ? 'trem' : '')}><div class="w-full h-full rounded-full" style=${{ transform: 'scale(' + p.s + ')', transition: tr(dd) + ',background-color .7s,box-shadow .7s', backgroundColor: CL + 'cc', backgroundImage: 'radial-gradient(circle at 35% 30%,rgba(255,255,255,.35),rgba(255,255,255,0) 60%)', boxShadow: '0 0 70px ' + CL + '55' }}></div></div>
        <div class="absolute inset-0 grid place-items-center pointer-events-none"><span class="font-light tabular-nums" style=${{ fontSize: 64, color: C.bg, opacity: .85 }}>${Math.max(1, Math.ceil(p.d - t))}</span></div>
      </div>
      <div class="mt-10 text-center h-28" aria-live="polite">${!run ? html`<div><div class="text-3xl font-semibold" style=${{ color: C.sand }}>En pausa</div><div class="mut text-sm mt-1">Toca el botón para continuar</div></div>` : !disc && html`<div><div class="text-3xl font-semibold" style=${{ color: CL, transition: 'color .6s' }}>${p.t}</div><div class="mut text-sm mt-1">${p.sub}</div><div class="text-xs mt-3" style=${{ color: C.sand, opacity: p.k === 'relax' && p.d >= 3 ? .8 : 0, transition: 'opacity .5s' }}>${MSG[Math.floor(i / 2) % MSG.length]}</div></div>`}</div>
    </div>
    <div class="pb-6">
      <div class="h-1 rounded-full overflow-hidden" style=${{ background: C.line }}><div class="h-full" style=${{ width: (el / total * 100) + '%', background: C.sage, transition: 'width .1s linear' }}></div></div>
      <div class="flex items-center justify-between text-xs mut mt-2 tabular-nums"><span>${mmss(el)}</span><span>-${mmss(total - el)}</span></div>
      <div class="flex items-center justify-center gap-6 mt-4">
        <span class="w-12 h-12"></span>
        <button class="w-16 h-16 rounded-full grid place-items-center" style=${{ background: C.sage, color: C.dark }} aria-label=${run ? 'Pausar' : 'Reanudar'} onClick=${toggle}><${Ic} n=${run ? 'pause' : 'play'} s=${26}/></button>
        <button class="w-12 h-12 rounded-full grid place-items-center card mut" aria-label="Siguiente fase" onClick=${skip}><${Ic} n="skip" s=${18}/></button>
      </div>
    </div>
  </div></div>`;
}

/* ---------- Editor de rutinas ---------- */
function Editor({ init, q, onSave, onDel, onClose, ask }) {
  const [nm, setNm] = useState(init.nm || '');
  const [b, setB] = useState(init.b);
  const orig = useRef(JSON.stringify({ nm: init.nm || '', b: init.b }));
  const isNew = !init.id;
  const ub = (k, o) => setB(x => x.map((y, j) => j === k ? { ...y, ...o } : y));
  const mv = (k, dir) => setB(x => { const j = k + dir; if (j < 0 || j >= x.length) return x; const y = [...x];[y[k], y[j]] = [y[j], y[k]]; return y; });
  const rm = k => setB(x => x.filter((_, j) => j !== k));
  const add = () => setB(x => x.length >= MAXB ? x : [...x, defBlock('hold', q, x.length ? x[x.length - 1].p : 'sentado')]);
  const save = () => { const r = cleanRt({ id: init.id || uid(), nm: nm.trim() || 'Mi rutina', b }); if (r) onSave(r); };
  const close = () => {
    if (JSON.stringify({ nm, b }) === orig.current) { onClose(); return; }
    ask({ t: '¿Descartar cambios?', m: 'No se guardarán los cambios de esta rutina.', a: [{ l: 'Seguir editando', k: 'pri' }, { l: 'Descartar', k: 'danger', on: onClose }] });
  };
  const del = () => ask({ t: '¿Eliminar rutina?', m: '«' + (init.nm || 'Mi rutina') + '» se borrará. Tu historial no se modifica.', a: [{ l: 'Cancelar', k: 'sec' }, { l: 'Eliminar', k: 'danger', on: () => onDel(init.id) }] });
  return html`<div class="ov"><div class="w-full max-w-md mx-auto h-full flex flex-col">
    <div class="flex items-center justify-between px-5 py-3">
      <div><div class="font-semibold">${isNew ? 'Nueva rutina' : 'Editar rutina'}</div><div class="text-xs mut">${b.length ? '≈ ' + mins(b) + ' min · ' + b.length + ' ' + pl(b.length, 'ejercicio', 'ejercicios') : 'Agrega al menos un ejercicio'}</div></div>
      <button class="ib mut" aria-label="Cerrar editor" onClick=${close}><${Ic} n="x"/></button>
    </div>
    <div class="flex-1 overflow-y-auto px-5 pb-6 space-y-3">
      <label class="block"><span class="text-xs mut">Nombre</span>
        <input class="inp mt-1" value=${nm} maxlength="40" enterKeyHint="done" placeholder="Ej. Mi rutina de la mañana" onKeyDown=${e => { if (e.key === 'Enter') e.currentTarget.blur(); }} onInput=${e => setNm(e.target.value)}/></label>
      ${b.map((y, k) => html`<div key=${k} class="card p-4">
        <div class="flex items-center justify-between mb-2">
          <div class="text-sm font-semibold">${k + 1}. ${TN[y.t]}</div>
          <div class="flex gap-1">
            <button class="ib-s" aria-label="Subir" disabled=${k === 0} onClick=${() => mv(k, -1)}><${Ic} n="chevup" s=${18}/></button>
            <button class="ib-s" aria-label="Bajar" disabled=${k === b.length - 1} onClick=${() => mv(k, 1)}><${Ic} n="chevdown" s=${18}/></button>
            <button class="ib-s" style=${{ color: C.red }} aria-label="Quitar ejercicio" onClick=${() => rm(k)}><${Ic} n="trash" s=${17}/></button>
          </div>
        </div>
        <div class="flex gap-2 mb-2 flex-wrap">${TYPES.map(tt => html`<${Ch} key=${tt} on=${y.t === tt} onClick=${() => y.t !== tt && ub(k, defBlock(tt, q, y.p))}>${tt === 'elev' ? 'Elevador' : tt === 'inv' ? 'Inverso' : TN[tt]}<//>`)}</div>
        <div class="flex gap-2 mb-2 flex-wrap">${Object.keys(PO).map(pp => html`<${Ch} key=${pp} on=${y.p === pp} onClick=${() => ub(k, { p: pp })}>${PO[pp]}<//>`)}</div>
        <${St} l="Repeticiones" v=${y.n} mn=${1} mx=${60} on=${v => ub(k, { n: v })}/>
        ${(y.t === 'flick' || y.t === 'hold') && html`
          <${St} l="Contracción" v=${y.c} u="s" mn=${1} mx=${30} sp=${.5} on=${v => ub(k, { c: v })}/>
          <${St} l="Descanso" v=${y.r} u="s" mn=${1} mx=${30} sp=${.5} on=${v => ub(k, { r: v })}/>`}
        ${y.t === 'elev' && html`<p class="text-xs mut mt-1">Sube en 3 pisos (2 s cada uno), baja controlado y relaja.</p>`}
        ${y.t === 'inv' && html`<p class="text-xs mut mt-1">Inhala 4 s soltando el suelo pélvico y exhala 5 s sin empujar.</p>`}
      </div>`)}
      ${b.length < MAXB ? html`<button class="dash w-full" onClick=${add}><${Ic} n="plus" s=${18}/>Agregar ejercicio</button>` : html`<p class="text-xs mut text-center">Máximo ${MAXB} ejercicios por rutina.</p>`}
      <button class="btn btn-pri w-full" disabled=${!b.length} onClick=${save}>Guardar rutina</button>
      ${!isNew && html`<button class="btn btn-danger w-full" onClick=${del}>Eliminar rutina</button>`}
    </div>
  </div></div>`;
}

/* ---------- Pestaña Entrenar ---------- */
function Today({ D }) {
  const H = D.hist, n = todayOf(H), g = D.cfg.goal, s = streakOf(H), ok = n >= g;
  return html`<div class="card p-4 flex items-center gap-4">
    <div class="flex gap-1.5" aria-hidden="true">${[...Array(g)].map((_, k) => html`<span key=${k} class="w-3 h-3 rounded-full" style=${{ background: k < n ? C.sage : C.line }}></span>`)}</div>
    <div class="flex-1 min-w-0"><div class="text-sm font-semibold">${ok ? 'Meta de hoy cumplida' : 'Hoy: ' + n + ' de ' + g + ' ' + pl(g, 'sesión', 'sesiones')}</div>
      <div class="text-xs mut">${ok ? (n > g ? n + ' sesiones hoy. ¡Excelente!' : 'Bien hecho, vuelve mañana.') : n === 0 ? 'Una rutina corta basta para empezar.' : 'Te ' + pl(g - n, 'falta 1 sesión', 'faltan ' + (g - n) + ' sesiones') + '.'}</div></div>
    <div class="text-center shrink-0" style=${{ color: s ? C.sand : 'var(--mut)' }}><${Ic} n="flame" s=${20}/><div class="text-xs tabular-nums">${s} ${pl(s, 'día', 'días')}</div></div>
  </div>`;
}
function RtCard({ ic, col, nm, sub, tg, onPlay, onEdit }) {
  return html`<div class="card p-4 flex items-center gap-3">
    <button class="flex-1 flex items-center gap-4 text-left min-w-0" onClick=${onPlay}>
      <${Badge} ic=${ic} col=${col}/>
      <div class="flex-1 min-w-0"><div class="font-semibold truncate">${nm}</div><div class="text-xs mut mt-0.5 truncate">${sub}</div>${tg && html`<div class="text-xs mt-1 truncate" style=${{ color: C.tur }}>${tg}</div>`}</div>
    </button>
    ${onEdit && html`<button class="ib mut" aria-label=${'Editar ' + nm} onClick=${onEdit}><${Ic} n="edit" s=${18}/></button>`}
    <button class="w-10 h-10 rounded-full grid place-items-center shrink-0" style=${{ background: C.sage, color: C.dark }} aria-label=${'Iniciar ' + nm} onClick=${onPlay}><${Ic} n="play" s=${18}/></button>
  </div>`;
}
function Train({ D, go, upd, edit, showInstall, showHelp }) {
  const q = D.cfg.hold, f = D.cfg.free;
  const fb = [{ t: f.t, nm: TN[f.t], c: f.c, r: f.r, n: f.n, p: f.p }];
  const sf = o => upd({ free: { ...f, ...o } });
  const setType = t => { if (t === f.t) return; const d = defBlock(t, q, f.p); sf({ t, c: d.c, r: d.r, n: d.n }); };
  const needInstall = IOS && !isStandalone();
  return html`<div class="px-5 pb-8 space-y-3 fade">
    <${Hd} t="Entrenar" s="Elige una rutina y sigue el círculo." right=${html`<button class="ib mut mt-1" aria-label="Cómo funciona" onClick=${showHelp}><${Ic} n="help"/></button>`}/>
    ${needInstall && html`<button class="card w-full p-3 flex items-center gap-3 text-left" style=${{ borderColor: C.tur + '66' }} onClick=${showInstall}>
      <span style=${{ color: C.tur }}><${Ic} n="phone" s=${20}/></span><span class="flex-1 text-sm">Instálala en tu iPhone para usarla como app y sin conexión</span><span class="mut"><${Ic} n="chevright" s=${18}/></span></button>`}
    <${Today} D=${D}/>
    ${RT(q).map(r => html`<${RtCard} key=${r.id} ic=${r.ic} col=${C.sage} nm=${r.nm} sub=${mins(r.b) + ' min · ' + r.po} tg=${r.tg} onPlay=${() => go(r.b, r.nm)}/>`)}
    <div class="flex items-center justify-between pt-3"><h2 class="sec-t mb-0">Mis rutinas</h2>${D.rt.length < MAXR && html`<button class="text-sm font-semibold flex items-center gap-1" style=${{ color: C.tur }} onClick=${() => edit({ nm: '', b: [defBlock('hold', q)] })}><${Ic} n="plus" s=${16}/>Crear</button>`}</div>
    ${D.rt.length ? D.rt.map(r => html`<${RtCard} key=${r.id} ic="list" col=${C.tur} nm=${r.nm} sub=${mins(r.b) + ' min · ' + r.b.length + ' ' + pl(r.b.length, 'ejercicio', 'ejercicios')} tg=${r.b.map(x => x.t === 'elev' ? 'Elevador' : x.t === 'inv' ? 'Inverso' : TN[x.t]).join(' · ')} onPlay=${() => go(r.b, r.nm)} onEdit=${() => edit(r)}/>`)
      : html`<button class="dash w-full" onClick=${() => edit({ nm: '', b: [defBlock('hold', q)] })}><${Ic} n="plussq" s=${18}/>Crea tu propia rutina con tus ejercicios favoritos</button>`}
    <div class="card p-4 mt-3">
      <div class="flex items-center gap-3 mb-3"><${Badge} ic="sliders" col=${C.sand}/><div class="flex-1"><div class="font-semibold">Modo Libre</div><div class="text-xs mut">${mins(fb)} min · ${PO[f.p]}</div></div></div>
      <div class="flex gap-2 mb-2"><${Ch} on=${f.t === 'hold'} onClick=${() => setType('hold')}>Holds<//><${Ch} on=${f.t === 'flick'} onClick=${() => setType('flick')}>Flicks<//></div>
      <div class="flex gap-2 mb-2 flex-wrap">${Object.keys(PO).map(k => html`<${Ch} key=${k} on=${f.p === k} onClick=${() => sf({ p: k })}>${PO[k]}<//>`)}</div>
      <${St} l="Contracción" v=${f.c} u="s" mn=${1} mx=${30} sp=${.5} on=${v => sf({ c: v })}/>
      <${St} l="Descanso" v=${f.r} u="s" mn=${1} mx=${30} sp=${.5} on=${v => sf({ r: v })}/>
      <${St} l="Repeticiones" v=${f.n} mn=${1} mx=${60} on=${v => sf({ n: v })}/>
      <button class="btn w-full mt-3" style=${{ background: C.sand, color: '#2a2205' }} onClick=${() => go(fb, 'Modo Libre')}>Comenzar</button>
      ${D.rt.length < MAXR && html`<button class="w-full text-sm py-2.5 mt-1" style=${{ color: C.tur }} onClick=${() => edit({ nm: 'Mi ' + TN[f.t].toLowerCase(), b: fb })}>Guardar como rutina</button>`}
    </div>
  </div>`;
}

/* ---------- Pestaña Ejercicios ---------- */
const GD = {
  flick: { err: ['Apretar glúteos o abdomen para ayudarte.', 'Contener la respiración durante el pulso.', 'No soltar del todo entre pulsos.'], dose: '10 a 15 pulsos por serie; 2 o 3 series con 30 s de pausa.' },
  hold: { err: ['Subir de golpe en lugar de hacerlo gradual.', 'Contener el aire mientras sostienes.', 'Descansar menos tiempo del que contrajiste.'], dose: '8 a 10 repeticiones de 5 a 10 s, una vez al día. Sube 1 o 2 s por semana.' },
  post: { err: ['Empezar de pie sin dominar el nivel acostado.', 'Inclinar la pelvis hacia delante o atrás al sentarte.', 'Cargar el peso en un solo pie al estar de pie.'], dose: 'Domina cada postura durante una semana antes de pasar a la siguiente.' },
  elev: { err: ['Saltarte pisos o subir de golpe.', 'Soltar de golpe al bajar.', 'Perder el control al llegar al 100 %.'], dose: '3 a 5 repeticiones por sesión.' },
  inv: { err: ['Empujar hacia abajo al exhalar.', 'Subir los hombros en lugar de expandir el abdomen.', 'Hacerlo con prisa.'], dose: '6 a 8 respiraciones lentas, al terminar la rutina o al final del día.' }
};
const LOC = 'Para ubicarlo, imagina que detienes el flujo de orina y retienes un gas al mismo tiempo: el movimiento es hacia adentro y hacia arriba. Úsalo solo para identificar el músculo; no lo practiques orinando.';
const MD = {
  flick: { dur: '2.5s', f: [160, 118, 160], k: '0;.4;1' },
  hold: { dur: '10s', f: [160, 118, 118, 160, 160], k: '0;.1;.5;.6;1' },
  elev: { dur: '13s', f: [160, 148, 134, 118, 134, 148, 160], k: '0;.154;.308;.462;.615;.769;1' },
  inv: { dur: '9s', f: [150, 176, 150], k: '0;.444;1', d: [26, 40, 26] }
};
const Diag = ({ m }) => {
  const M = MD[m] || MD.hold, ks = Array(M.f.length - 1).fill('.4 0 .2 1').join(';');
  const an = v => '<animate attributeName="d" dur="' + M.dur + '" repeatCount="indefinite" calcMode="spline" keyTimes="' + M.k + '" keySplines="' + ks + '" values="' + v + '"/>';
  const fl = M.f.map(c => 'M72 128 Q120 ' + c + ' 168 128').join(';');
  const dp = M.d ? M.d.map(c => 'M72 44 Q120 ' + c + ' 168 44').join(';') : '';
  const lv = m === 'elev' ? [[138, '30 %'], [131, '60 %'], [123, '100 %']].map(([y, t]) => '<line x1="72" x2="168" y1="' + y + '" y2="' + y + '" stroke="#FDE68A" stroke-dasharray="3 3" opacity=".55"/><text x="176" y="' + (y + 3) + '" font-size="9" fill="#FDE68A">' + t + '</text>').join('') : '';
  const sv = '<path d="M72 44C60 70 60 100 72 128M168 44C180 70 180 100 168 128" fill="none" stroke="#2a3d44" stroke-width="3" stroke-linecap="round"/><circle cx="120" cy="88" r="15" fill="none" stroke="#2a3d44" stroke-dasharray="3 4"/>' + lv
    + '<path d="M72 44 Q120 ' + (M.d ? M.d[0] : 24) + ' 168 44" fill="none" stroke="#2DD4BF" stroke-width="3.5" stroke-linecap="round">' + (dp ? an(dp) : '') + '</path>'
    + '<path d="M72 128 Q120 ' + M.f[0] + ' 168 128" fill="none" stroke="#6EE7B7" stroke-width="5" stroke-linecap="round">' + an(fl) + '</path>'
    + '<circle cx="72" cy="128" r="5" fill="#FDE68A"/><circle cx="168" cy="128" r="5" fill="#FDE68A"/>'
    + '<text x="66" y="158" font-size="9" fill="#8AA19B" text-anchor="end">Cóccix</text><text x="174" y="158" font-size="9" fill="#8AA19B">Pubis</text>'
    + '<text x="120" y="12" font-size="9" fill="#2DD4BF" text-anchor="middle">Diafragma</text><text x="120" y="182" font-size="9" fill="#6EE7B7" text-anchor="middle">Suelo pélvico</text>';
  return h('svg', { viewBox: '0 0 240 190', width: '100%', role: 'img', 'aria-label': 'Esquema animado del suelo pélvico', dangerouslySetInnerHTML: { __html: sv } });
};
const Pos = () => h('svg', { viewBox: '0 0 240 84', width: '100%', role: 'img', 'aria-label': 'Posturas: acostado, sentado y de pie', dangerouslySetInnerHTML: { __html: '<g fill="none" stroke="#6EE7B7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="46" r="6"/><path d="M22 50H58L68 36L76 50"/><circle cx="126" cy="14" r="6"/><path d="M126 22V46H148V62"/><circle cx="200" cy="14" r="6"/><path d="M200 22V46M200 46L193 64M200 46L207 64"/></g><g stroke="#2a3d44" stroke-width="2" stroke-linecap="round"><path d="M8 58H84M104 62H156M178 64H222"/></g><g font-size="9" fill="#8AA19B" text-anchor="middle"><text x="46" y="78">Acostado</text><text x="130" y="78">Sentado</text><text x="200" y="78">De pie</text></g>' } });
function Guide({ e, go, onClose }) {
  const g = GD[e.id];
  return html`<div class="ov"><div class="w-full max-w-md mx-auto h-full flex flex-col">
    <div class="flex items-center justify-between px-5 py-3"><div><div class="font-semibold">${e.nm}</div><div class="text-xs mut">${e.sub}</div></div><button class="ib mut" aria-label="Cerrar guía" onClick=${onClose}><${Ic} n="x"/></button></div>
    <div class="flex-1 overflow-y-auto px-5 pb-6 space-y-4">
      <div class="card p-4">${e.id === 'post' && html`<${Pos}/>`}<${Diag} m=${e.id === 'post' ? 'hold' : e.id}/><p class="text-xs mut text-center mt-1">La línea verde es el suelo pélvico: sube al contraer y baja al relajar.</p></div>
      <${Sec} t="Qué trabaja"><p class="text-sm" style=${{ color: C.soft }}>${e.tx}</p><//>
      <${Sec} t="Cómo ubicar el músculo"><p class="text-sm mut">${LOC}</p><//>
      <${Sec} t="Paso a paso"><ol class="space-y-2">${e.how.map((x, k) => html`<li key=${k} class="flex gap-3"><span class="w-6 h-6 rounded-full text-xs grid place-items-center shrink-0" style=${{ background: C.sage + '1f', color: C.sage }}>${k + 1}</span><span class="text-sm">${x}</span></li>`)}</ol><//>
      <${Sec} t="Mantén relajados"><p class="text-sm mut">Glúteos, abdomen, muslos, mandíbula y hombros. Si notas que se mueven, reduce la intensidad.</p><//>
      <${Sec} t="Errores comunes"><ul class="space-y-1.5">${g.err.map((x, k) => html`<li key=${k} class="text-sm mut flex gap-2"><span style=${{ color: C.sand }}>·</span><span>${x}</span></li>`)}</ul><//>
      <${Sec} t="Dosis sugerida"><p class="text-sm mut">${g.dose}</p><//>
      ${e.b && html`<button class="btn btn-pri w-full" onClick=${() => { onClose(); go([e.b], e.nm); }}>Practicar ahora</button>`}
    </div></div></div>`;
}
function Ejer({ D, go }) {
  const [g, setG] = useState(null);
  return html`<div class="px-5 pb-8 space-y-3 fade">
    <${Hd} t="Ejercicios" s="Aísla el suelo pélvico: sin activar glúteos, abdomen ni muslos."/>
    ${EX(D.cfg.hold).map(e => html`<div key=${e.id} class="card p-4">
      <div class="flex items-center gap-3"><${Badge} ic=${e.ic} col=${C.tur} s=${44}/>
        <div class="flex-1"><div class="font-semibold leading-tight">${e.nm}</div><div class="text-xs mut">${e.sub}</div></div><span class="text-xs px-2 py-1 rounded-full" style=${{ background: C.sand + '1a', color: C.sand }}>${e.lv}</span></div>
      <p class="text-sm mt-3" style=${{ color: C.soft }}>${e.tx}</p>
      <ul class="mt-2 space-y-1.5">${e.how.map((x, k) => html`<li key=${k} class="text-sm mut flex gap-2"><span style=${{ color: C.sage }}>·</span><span>${x}</span></li>`)}</ul>
      <button class="w-full mt-3 py-2.5 rounded-xl text-sm font-semibold card" style=${{ color: C.tur }} onClick=${() => setG(e)}>Leer guía con ilustración</button>
      <div class="flex gap-2 mt-3 flex-wrap">${e.ps ? e.ps.map(([p, l]) => html`<button key=${p} class="flex-1 py-2.5 rounded-xl text-sm font-semibold" style=${{ background: C.sage, color: C.dark }} onClick=${() => go([{ t: 'hold', nm: 'Kegel ' + PO[p].toLowerCase(), c: D.cfg.hold, r: D.cfg.hold, n: 10, p }], 'Kegel por postura')}>${PO[p]}<span class="block text-xs font-normal opacity-70">${l}</span></button>`)
        : html`<button class="w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2" style=${{ background: C.sage, color: C.dark }} onClick=${() => go([e.b], e.nm)}><${Ic} n="play" s=${16}/>Practicar · ${mins([e.b])} min</button>`}</div>
    </div>`)}
    ${g && ReactDOM.createPortal(html`<${Guide} e=${g} go=${go} onClose=${() => setG(null)}/>`, document.body)}
    <p class="text-xs mut px-1 pt-1">Si sientes dolor o tensión al practicar, detente y consulta a un especialista en suelo pélvico.</p>
  </div>`;
}

/* ---------- Pestaña Progreso ---------- */
function Prog({ D, upd, delSess, ask }) {
  const [all, setAll] = useState(false);
  const H = D.hist, q = D.cfg.hold, td = dk();
  const streak = streakOf(H);
  const tc = H.reduce((a, s) => a + s.c, 0), tm = H.reduce((a, s) => a + s.s, 0) / 60;
  const wk = [...Array(7)].map((_, k) => { const d = back(6 - k), key = dk(d); return { l: 'DLMMJVS'[d.getDay()], m: H.filter(s => s.d === key).reduce((a, s) => a + s.s, 0) / 60, now: k === 6 }; });
  const act = wk.filter(x => x.m > 0).length;
  const lastD = H.reduce((m, s) => s.d > m ? s.d : m, '');
  const gap = lastD ? Math.max(0, dayDiff(lastD, td)) : 0;
  const due = act >= 5 && q < 10 && (!D.cfg.bumped || dayDiff(D.cfg.bumped, td) >= 7);
  const nq = Math.min(10, q + (act >= 7 ? 2 : 1));
  let ev;
  if (!H.length) ev = ['leaf', C.tur, 'Aún no hay sesiones', 'Empieza con «Despertar Rápido»: dura unos 2 minutos.'];
  else if (gap >= 3) ev = ['alert', C.sand, 'Retoma hoy', 'Llevas ' + gap + ' días sin practicar. Una sesión corta basta para recuperar el ritmo.'];
  else if (act >= 5) ev = ['check', C.sage, 'Vas muy bien', act + ' de 7 días con práctica. Mantén este ritmo: la constancia es lo que da resultados.'];
  else if (act >= 3) ev = ['trend', C.tur, 'Vas bien', act + ' de 7 días con práctica. Intenta llegar a 5 o más días por semana.'];
  else ev = ['zap', C.sand, 'Buen comienzo', act + ' de 7 días con práctica. Lo ideal es practicar casi a diario.'];
  /* Técnica: últimas 10 evaluaciones */
  const ck = H.filter(s => s.chk).slice(-10).map(s => s.chk);
  const pct = k => ck.length ? Math.round(ck.filter(c => c[k]).length / ck.length * 100) : 0;
  const pain = ck.slice(-5).some(c => c.pain);
  const weakest = ck.length ? ['mus', 'resp', 'rel'].map(k => [k, pct(k)]).sort((a, b) => a[1] - b[1])[0] : null;
  const WT = { mus: 'Repasa cómo ubicar el músculo y practica acostado.', resp: 'Concéntrate en exhalar al contraer; no retengas el aire.', rel: 'Baja la intensidad para no compensar con glúteos o abdomen.' };
  const list = [...H].reverse().slice(0, all ? H.length : 8);
  const del = s => ask({ t: '¿Borrar esta sesión?', m: dLabel(s.d) + ' · ' + s.nm + ' · ' + durTxt(s.s), a: [{ l: 'Cancelar', k: 'sec' }, { l: 'Borrar', k: 'danger', on: () => delSess(s.id) }] });
  return html`<div class="px-5 pb-8 space-y-3 fade">
    <${Hd} t="Progreso" s="Tu constancia, guardada en este dispositivo."/>
    <div class="card p-4 flex gap-3 items-start"><${Badge} ic=${ev[0]} col=${ev[1]} s=${44}/><div><div class="font-semibold">${ev[2]}</div><p class="text-sm mut mt-0.5">${ev[3]}</p></div></div>
    ${pain && html`<div class="card p-4 flex gap-3 items-start" style=${{ borderColor: C.red + '66' }}><span style=${{ color: C.red }}><${Ic} n="alert" s=${20}/></span><p class="text-sm" style=${{ color: C.soft }}>Reportaste dolor o molestia recientemente. Baja la intensidad, prioriza el Kegel inverso y, si continúa, consulta a un fisioterapeuta de suelo pélvico.</p></div>`}
    <div class="grid grid-cols-2 gap-3"><${Tl} v=${streak} l=${'Racha (' + pl(streak, 'día', 'días') + ')'} ic="flame"/><${Tl} v=${H.length} l="Sesiones" ic="check"/><${Tl} v=${fm(+tm.toFixed(1))} l="Minutos" ic="clock"/><${Tl} v=${tc} l="Contracciones" ic="bars"/></div>
    <div class="card p-4"><div class="text-sm font-semibold mb-3">Últimos 7 días</div>
      <div class="flex justify-between">${wk.map((x, k) => { const op = Math.min(1, .25 + x.m / 6); return html`<div key=${k} class="flex flex-col items-center gap-2"><div class="w-9 h-9 rounded-xl grid place-items-center text-xs tabular-nums" style=${{ background: x.m > 0 ? 'rgba(110,231,183,' + op + ')' : C.line, color: op >= .65 ? C.dark : '#E6F1EE', outline: x.now ? '1.5px solid ' + C.sand : 'none', outlineOffset: 2 }}>${x.m > 0 ? Math.max(1, Math.round(x.m)) : ''}</div><span class="text-xs mut">${x.l}</span></div>`; })}</div>
      <p class="text-xs mut mt-3">${act} de 7 días con práctica. El número indica los minutos de cada día.</p></div>
    <div class="card p-4"><div class="text-sm font-semibold">¿Lo estoy haciendo bien?</div>
      ${ck.length ? html`<div class="mt-3 space-y-2.5">${[['mus', 'Sientes el músculo'], ['resp', 'Respiras con normalidad'], ['rel', 'Sin compensar con otros músculos']].map(([k, l]) => html`<div key=${k}><div class="flex justify-between text-xs mb-1"><span>${l}</span><span class="tabular-nums mut">${pct(k)} %</span></div><div class="h-1.5 rounded-full overflow-hidden" style=${{ background: C.line }}><div class="h-full rounded-full" style=${{ width: pct(k) + '%', background: pct(k) >= 70 ? C.sage : C.sand }}></div></div></div>`)}</div>
        <p class="text-xs mut mt-3">Según tus últimas ${ck.length} ${pl(ck.length, 'evaluación', 'evaluaciones')}. ${weakest && weakest[1] < 70 ? 'Consejo: ' + WT[weakest[0]] : 'Tu técnica va muy bien.'}</p>`
      : html`<p class="text-sm mut mt-1">Al terminar cada sesión responde «¿Cómo te fue?». Aquí verás si tu técnica es correcta y qué mejorar.</p>`}
    </div>
    <div class="card p-4"><div class="text-sm font-semibold">Progresión de Holds</div>
      <p class="text-sm mut mt-1">Duración base actual: ${q} s. ${due ? 'Completaste una semana constante; puedes subir a ' + nq + ' s.' : 'Con 5 o más días de práctica en una semana se sugiere sumar 1 o 2 s.'}</p>
      ${due && html`<button class="btn btn-pri mt-3 px-5" onClick=${() => upd({ hold: nq, bumped: td })}>Subir a ${nq} s</button>`}</div>
    <div class="card p-4"><div class="text-sm font-semibold mb-1">Historial</div>
      ${!H.length ? html`<p class="text-sm mut">Tus sesiones aparecerán aquí.</p>` : html`<div>${list.map(s => html`<div key=${s.id} class="flex items-center gap-3 py-2.5 border-t first:border-t-0" style=${{ borderColor: C.line }}>
        <div class="flex-1 min-w-0"><div class="text-sm truncate">${s.nm}${s.part ? html`<span class="mut"> · parcial</span>` : ''}</div><div class="text-xs mut">${dLabel(s.d)}${s.ts ? ' · ' + hhmm(s.ts) : ''} · ${durTxt(s.s)} · ${s.c} contr.</div></div>
        ${s.chk && html`<span title="Evaluación" style=${{ color: s.chk.pain ? C.red : (s.chk.mus && s.chk.resp && s.chk.rel) ? C.sage : C.sand }}><${Ic} n=${s.chk.pain ? 'alert' : 'target'} s=${16}/></span>`}
        <button class="ib-s mut" aria-label="Borrar sesión" onClick=${() => del(s)}><${Ic} n="trash" s=${16}/></button></div>`)}
        ${H.length > 8 && html`<button class="w-full text-sm py-2 mt-1" style=${{ color: C.tur }} onClick=${() => setAll(!all)}>${all ? 'Ver menos' : 'Ver todo (' + H.length + ')'}</button>`}</div>`}
    </div>
  </div>`;
}

/* ---------- Pestaña Ajustes ---------- */
function Ajustes({ D, upd, setD, ask, say, showHelp, showInstall, swW }) {
  const fi = useRef(null), c = D.cfg;
  const onFile = e => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    if (f.size > 5e6) { say('El archivo es demasiado grande'); return; }
    const rd = new FileReader();
    rd.onload = () => {
      const nd = parseBackup(String(rd.result || ''));
      if (!nd) { say('Ese archivo no es un respaldo válido'); return; }
      ask({ t: '¿Restaurar respaldo?', m: 'Se reemplazarán tus datos actuales por los del respaldo: ' + nd.hist.length + ' ' + pl(nd.hist.length, 'sesión', 'sesiones') + ' y ' + nd.rt.length + ' ' + pl(nd.rt.length, 'rutina', 'rutinas') + '.', a: [{ l: 'Cancelar', k: 'sec' }, { l: 'Restaurar', k: 'pri', on: () => { setD({ ...nd, cfg: { ...nd.cfg, onb: true } }); say('Respaldo restaurado'); } }] });
    };
    rd.onerror = () => say('No se pudo leer el archivo');
    rd.readAsText(f);
  };
  return html`<div class="px-5 pb-8 space-y-3 fade">
    <${Hd} t="Ajustes" s="Personaliza la app y protege tus datos."/>
    ${swW && html`<div class="card p-4 flex items-center gap-3" style=${{ borderColor: C.sage + '66' }}><span style=${{ color: C.sage }}><${Ic} n="refresh" s=${20}/></span><div class="flex-1 text-sm">Hay una nueva versión lista.</div><button class="btn btn-pri px-4 py-2" onClick=${applyUpdate}>Actualizar</button></div>`}
    <div class="card px-4 py-1.5">
      <${Row} l="Sonido guía" s="Un tono distinto para cada fase."><${Sw} on=${c.sound} label="Sonido guía" set=${v => { if (v) ensure(c.silent); upd({ sound: v }); }}/><//>
      ${c.sound && IOS && html`<${Row} l="Sonar con el iPhone en silencio" s="Si lo activas, puede pausar tu música mientras entrenas."><${Sw} on=${c.silent} label="Sonar en modo silencio" set=${v => { ensure(v); upd({ silent: v }); }}/><//>`}
      ${VIB && html`<${Row} l="Vibración"><${Sw} on=${c.vib} label="Vibración" set=${v => upd({ vib: v })}/><//>`}
      <${Row} l="Modo discreto" s="Oculta los textos durante la sesión."><${Sw} on=${c.disc} label="Modo discreto" set=${v => upd({ disc: v })}/><//>
    </div>
    <div class="card px-4 py-2">
      <${St} l="Meta diaria (sesiones)" v=${c.goal} mn=${1} mx=${3} on=${v => upd({ goal: v })}/>
      <${St} l="Duración base de Holds" v=${c.hold} u="s" mn=${2} mx=${15} on=${v => upd({ hold: v })}/>
      <p class="text-xs mut pb-2">La duración base se usa en las rutinas predefinidas y en Ejercicios.</p>
    </div>
    <h2 class="sec-t pt-2">Respaldo</h2>
    <div class="card p-4">
      <p class="text-sm mut">Tus datos viven solo en este dispositivo. Guarda una copia de vez en cuando (por ejemplo, en Archivos o iCloud Drive).</p>
      <div class="grid grid-cols-2 gap-2 mt-3">
        <button class="btn btn-sec flex items-center justify-center gap-2" onClick=${() => exportData(D, say)}><${Ic} n="download" s=${18}/>Exportar</button>
        <button class="btn btn-sec flex items-center justify-center gap-2" onClick=${() => fi.current && fi.current.click()}><${Ic} n="upload" s=${18}/>Importar</button>
      </div>
      <input ref=${fi} type="file" accept=".json,application/json,text/plain" class="hidden" onChange=${onFile}/>
    </div>
    <h2 class="sec-t pt-2">Ayuda</h2>
    <div class="card px-2 py-1">
      <button class="w-full flex items-center gap-3 px-2 py-3 text-left" onClick=${showHelp}><span style=${{ color: C.tur }}><${Ic} n="help" s=${20}/></span><span class="flex-1 text-sm">Cómo funciona la app</span><span class="mut"><${Ic} n="chevright" s=${18}/></span></button>
      <button class="w-full flex items-center gap-3 px-2 py-3 text-left border-t" style=${{ borderColor: C.line }} onClick=${showInstall}><span style=${{ color: C.tur }}><${Ic} n="phone" s=${20}/></span><span class="flex-1 text-sm">Instalar en el iPhone</span><span class="mut"><${Ic} n="chevright" s=${18}/></span></button>
    </div>
    <h2 class="sec-t pt-2">Borrar datos</h2>
    <div class="card p-4 space-y-2">
      <button class="btn btn-sec w-full" disabled=${!D.hist.length} onClick=${() => ask({ t: '¿Borrar todo el historial?', m: 'Se eliminarán ' + D.hist.length + ' ' + pl(D.hist.length, 'sesión', 'sesiones') + '. Tus rutinas y ajustes se conservan. Esta acción no se puede deshacer.', a: [{ l: 'Cancelar', k: 'sec' }, { l: 'Borrar historial', k: 'danger', on: () => { setD(d => ({ ...d, hist: [] })); say('Historial borrado'); } }] })}>Borrar historial</button>
      <button class="btn btn-danger w-full" onClick=${() => ask({ t: '¿Restablecer todo?', m: 'Se borrarán historial, rutinas y ajustes. Te recomendamos exportar un respaldo antes.', a: [{ l: 'Cancelar', k: 'sec' }, { l: 'Restablecer todo', k: 'danger', on: () => { setD(() => { const d = cleanData({}); d.cfg.onb = true; return d; }); say('La app se restableció'); } }] })}>Restablecer todo</button>
    </div>
    <p class="text-xs mut text-center pt-2">Kegel · versión ${APP_VERSION}${isStandalone() ? ' · instalada' : ''}</p>
    <p class="text-xs mut text-center px-4">Esta app es una guía de ejercicios y no sustituye la valoración de un profesional de la salud.</p>
  </div>`;
}

/* ---------- Bienvenida y guía de instalación ---------- */
const InstallSteps = () => html`<ol class="space-y-3 text-sm">
  <li class="flex gap-3"><span class="num">1</span><span>Abre esta página en <b>Safari</b>.</span></li>
  <li class="flex gap-3"><span class="num">2</span><span>Toca el botón <b>Compartir</b> <span class="inline-block align-middle" style=${{ color: C.tur }}><${Ic} n="share" s=${16}/></span> (si no lo ves, toca primero <b>···</b>).</span></li>
  <li class="flex gap-3"><span class="num">3</span><span>Elige <b>Agregar a pantalla de inicio</b>. Si aparece la opción <b>Abrir como app web</b>, déjala activada.</span></li>
  <li class="flex gap-3"><span class="num">4</span><span>Toca <b>Agregar</b> y abre la app desde el ícono <b>Kegel</b>.</span></li>
</ol>`;
function Install({ onClose }) {
  return html`<div class="sheet-bg" onClick=${onClose}><div class="sheet" role="dialog" aria-modal="true" aria-label="Instalar en el iPhone" onClick=${e => e.stopPropagation()}>
    <div class="flex items-center justify-between mb-3"><div class="text-lg font-semibold">Instalar en el iPhone</div><button class="ib mut" aria-label="Cerrar" onClick=${onClose}><${Ic} n="x"/></button></div>
    ${isStandalone() ? html`<p class="text-sm" style=${{ color: C.sage }}>Ya estás usando la app instalada.</p>` : html`<${InstallSteps}/>`}
    <p class="text-xs mut mt-4">Importante: la app instalada guarda sus datos aparte de Safari. Si ya entrenaste en Safari, exporta un respaldo allí e impórtalo en la app instalada.</p>
    <button class="btn btn-pri w-full mt-4" onClick=${onClose}>Entendido</button>
  </div></div>`;
}
function Intro({ onDone }) {
  const [k, setK] = useState(0);
  const legend = [[C.tur, 'Turquesa', 'Prepárate o inhala'], [C.sage, 'Verde', 'Contrae y mantén (el círculo se encoge)'], [C.sand, 'Amarillo', 'Relaja por completo (el círculo crece)']];
  const S = [
    { ic: 'leaf', t: 'Bienvenido', b: html`<p class="text-sm" style=${{ color: C.soft }}>Entrena tu suelo pélvico en pocos minutos al día, guiado por un círculo, sonidos y textos.</p><p class="text-sm mut mt-3">Usa las rutinas listas, practica cada ejercicio por separado o crea tus propias rutinas.</p>` },
    { ic: 'target', t: 'Ubica el músculo', b: html`<p class="text-sm" style=${{ color: C.soft }}>${LOC}</p><p class="text-sm mut mt-3">Glúteos, abdomen y muslos se quedan relajados. Respira con normalidad.</p>` },
    { ic: 'play', t: 'Sigue el círculo', b: html`<div class="space-y-3">${legend.map(([col, n, d]) => html`<div key=${n} class="flex items-center gap-3"><span class="w-5 h-5 rounded-full shrink-0" style=${{ background: col }}></span><span class="text-sm"><b>${n}:</b> <span class="mut">${d}</span></span></div>`)}</div><p class="text-sm mut mt-4">El número indica los segundos de cada fase. Si bloqueas la pantalla, la sesión se pausa sola.</p>` },
    { ic: 'trend', t: 'Revisa si vas bien', b: html`<p class="text-sm" style=${{ color: C.soft }}>Al terminar, responde «¿Cómo te fue?». En Progreso verás tu constancia, tu técnica y consejos para mejorar.</p><p class="text-sm mut mt-3">Todo se guarda en este dispositivo. Haz un respaldo de vez en cuando desde Ajustes.</p>${IOS && !isStandalone() && html`<div class="card p-3 mt-4"><div class="text-sm font-semibold mb-2">Instálala en tu iPhone</div><${InstallSteps}/></div>`}` }
  ];
  const s = S[k], last = k === S.length - 1;
  return html`<div class="ov"><div class="w-full max-w-md mx-auto h-full flex flex-col px-6">
    <div class="flex justify-end py-3"><button class="text-sm mut px-2 py-2" onClick=${onDone}>Saltar</button></div>
    <div class="flex-1 overflow-y-auto fade" key=${k}>
      <div class="w-16 h-16 rounded-2xl grid place-items-center mb-5 mt-4" style=${{ background: C.sage + '1f', color: C.sage }}><${Ic} n=${s.ic} s=${30}/></div>
      <h2 class="text-2xl font-semibold mb-3">${s.t}</h2>${s.b}
    </div>
    <div class="pb-6 pt-3">
      <div class="flex justify-center gap-2 mb-4">${S.map((_, j) => html`<span key=${j} class="h-1.5 rounded-full" style=${{ width: j === k ? 22 : 6, background: j === k ? C.sage : C.line, transition: 'width .3s' }}></span>`)}</div>
      <div class="flex gap-2">${k > 0 && html`<button class="btn btn-sec flex-1" onClick=${() => setK(k - 1)}>Atrás</button>`}<button class="btn btn-pri flex-1" onClick=${() => last ? onDone() : setK(k + 1)}>${last ? 'Empezar' : 'Siguiente'}</button></div>
    </div>
  </div></div>`;
}

/* ---------- Manejo de errores ---------- */
class EB extends React.Component {
  constructor(p) { super(p); this.state = { e: null }; }
  static getDerivedStateFromError(e) { return { e }; }
  componentDidCatch(e) { try { console.error(e); } catch (_) { } }
  render() {
    if (!this.state.e) return this.props.children;
    const raw = lsGet(K) || '{}';
    return html`<div class="h-full flex flex-col items-center justify-center text-center px-8">
      <div style=${{ color: C.sand }}><${Ic} n="alert" s=${40}/></div>
      <h1 class="text-xl font-semibold mt-4">Algo salió mal</h1>
      <p class="text-sm mut mt-2">Tus datos siguen guardados. Recarga la app; si el problema continúa, descarga un respaldo.</p>
      <button class="btn btn-pri w-full mt-6" onClick=${() => location.reload()}>Recargar</button>
      <button class="btn btn-sec w-full mt-2" onClick=${() => download(raw, 'pelvicfloor-respaldo-' + dk() + '.json', () => { })}>Descargar respaldo</button>
    </div>`;
  }
}

/* ---------- App ---------- */
function App() {
  const [D, setD] = useState(load);
  const [tab, setTab] = useState('train');
  const [S, setS] = useState(null), [ed, setEd] = useState(null), [sheet, setSheet] = useState(null);
  const [toast, setToast] = useState(null), [intro, setIntro] = useState(() => !D.cfg.onb), [inst, setInst] = useState(false), [swW, setSwW] = useState(swWaiting);
  const scr = useRef(null);
  const say = m => setToast({ m, k: uid() });
  const ask = o => setSheet(o);

  useEffect(() => { if (!lsSet(K, JSON.stringify(D))) say('No se pudo guardar. Revisa el espacio del dispositivo.'); }, [D]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 2800); return () => clearTimeout(id); }, [toast]);
  useEffect(() => { const f = w => setSwW(w); swSubs.add(f); return () => { swSubs.delete(f); }; }, []);
  useEffect(() => { if (RECOVERED) { RECOVERED = false; say('Se guardó una sesión que quedó interrumpida.'); } window.__appReady = true; const b = document.getElementById('boot'); if (b) b.className = 'off'; }, []);
  useEffect(() => { if (scr.current) scr.current.scrollTop = 0; }, [tab]);

  const upd = p => setD(d => ({ ...d, cfg: { ...d.cfg, ...p } }));
  const go = (bs, name) => { ensure(D.cfg.silent); const clean = bs.map(cleanBlock).filter(Boolean); if (!clean.length) return; setS({ ph: build(clean), name, k: uid() }); };
  const onEnd = (x, part, name) => {
    const id = uid(), s = { id, d: dk(), ts: Date.now(), nm: str(name, 'Sesión'), s: Math.round(x.s), c: x.cn };
    if (part) s.part = true;
    setD(d => ({ ...d, hist: [...d.hist, s].slice(-MAXH) }));
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } catch (e) { }
    return id;
  };
  const onChk = (id, chk) => setD(d => ({ ...d, hist: d.hist.map(s => s.id === id ? { ...s, chk: cleanChk(chk) } : s) }));
  const delSess = id => { setD(d => ({ ...d, hist: d.hist.filter(s => s.id !== id) })); say('Sesión borrada'); };
  const saveRt = r => { setD(d => { const ex = d.rt.some(x => x.id === r.id); return { ...d, rt: ex ? d.rt.map(x => x.id === r.id ? r : x) : [...d.rt, r].slice(0, MAXR) }; }); setEd(null); say('Rutina guardada'); };
  const delRt = id => { setD(d => ({ ...d, rt: d.rt.filter(x => x.id !== id) })); setEd(null); say('Rutina eliminada'); };
  const endIntro = () => { setIntro(false); upd({ onb: true }); };

  const NV = [['train', 'Entrenar', 'play'], ['ex', 'Ejercicios', 'layers'], ['prog', 'Progreso', 'trend'], ['set', 'Ajustes', 'gear']];
  const view = tab === 'train' ? html`<${Train} D=${D} go=${go} upd=${upd} edit=${setEd} showInstall=${() => setInst(true)} showHelp=${() => setIntro(true)}/>`
    : tab === 'ex' ? html`<${Ejer} D=${D} go=${go}/>`
      : tab === 'prog' ? html`<${Prog} D=${D} upd=${upd} delSess=${delSess} ask=${ask}/>`
        : html`<${Ajustes} D=${D} upd=${upd} setD=${setD} ask=${ask} say=${say} swW=${swW} showHelp=${() => setIntro(true)} showInstall=${() => setInst(true)}/>`;
  return html`<div class="h-full flex flex-col max-w-md mx-auto w-full">
    <main ref=${scr} class="flex-1 overflow-y-auto scroller">${view}</main>
    <nav class="flex border-t shrink-0" style=${{ borderColor: C.line, background: C.bg }}>${NV.map(([id, l, ic]) => html`<button key=${id} class="flex-1 py-2.5 flex flex-col items-center gap-1 text-xs" aria-current=${tab === id ? 'page' : undefined} style=${{ color: tab === id ? C.sage : 'var(--mut)' }} onClick=${() => setTab(id)}><${Ic} n=${ic} s=${20}/>${l}</button>`)}</nav>
    ${swW && !S && tab !== 'set' && html`<div class="upd-bar"><span class="flex-1 text-sm">Nueva versión disponible</span><button class="text-sm font-semibold px-3 py-1.5 rounded-full" style=${{ background: C.sage, color: C.dark }} onClick=${applyUpdate}>Actualizar</button></div>`}
    ${S && html`<${Player} key=${S.k} ph=${S.ph} name=${S.name} cfg=${D.cfg} upd=${upd} onEnd=${onEnd} onChk=${onChk} onClose=${() => setS(null)} ask=${ask} hoy=${todayOf(D.hist)} goal=${D.cfg.goal}/>`}
    ${ed && html`<${Editor} key=${ed.id || 'new'} init=${ed} q=${D.cfg.hold} onSave=${saveRt} onDel=${delRt} onClose=${() => setEd(null)} ask=${ask}/>`}
    ${intro && html`<${Intro} onDone=${endIntro}/>`}
    ${inst && html`<${Install} onClose=${() => setInst(false)}/>`}
    ${sheet && html`<${Sheet} o=${sheet} close=${() => setSheet(null)}/>`}
    ${toast && html`<div key=${toast.k} class="toast" role="status">${toast.m}</div>`}
  </div>`;
}

ReactDOM.createRoot(document.getElementById('root')).render(h(EB, null, h(App)));
})();
