// sayfaya eklenen ölçüm aleti
(() => {
const H = window.__H, T = H.THREE, O = H.O; let simT = 1000; performance.now = () => simT;
const gercekRnd = Math.random; let toh = 7; const rnd = () => ((toh = toh * 16807 % 2147483647) / 2147483647);
let sonKam = null, kareKam = 0; H.cizer.render = (sh, k) => { if (sh === H.sahne && kareKam !== simT) { kareKam = simT; sonKam = k; } }; H.cizer.compile = () => {}; window.setTimeout0 = window.setTimeout;
Object.defineProperty(H.video, "videoWidth", { get: () => 640 }); Object.defineProperty(H.video, "videoHeight", { get: () => 480 });
Object.defineProperty(H.video, "readyState", { get: () => 4 });
const ORAN = 640 / 480;
// g: { egim, elY, elX, tekY, dir, comel, kay } -1..1 ; ölçek k, orta cx
function kukla(v, o, g, cx, k, t, gur, adim) {
  const OM = .15 * k, GV = .27 * k, eg = (g.egim || 0) * .3, c = (g.comel || 0), kay = (g.kay || 0) * .07 * k, n = () => (gur ? (rnd() * 2 - 1) * gur : 0);
  const kx = cx + kay, ky = .60 + c * .10 * k, sx = kx + Math.sin(eg) * GV / ORAN, sy = ky - Math.cos(eg) * GV;
  const y = (i, x, yy, gg = .95) => { v[o + i] = 1 - x + n(); v[o + i + 1] = yy + n(); v[o + i + 2] = gg; };
  y(0, sx + Math.sin(eg) * .1, sy - .13 * k);
  const sL = [sx - OM / 2, sy - Math.sin(-eg) * -OM / 2 * ORAN], sR = [sx + OM / 2, sy + Math.sin(eg) * OM / 2 * ORAN];
  sL[1] = sy - Math.sin(eg) * OM / 2 * ORAN; y(3, ...sL); y(6, ...sR);
  let wL, wR;
  if (g.dir !== undefined) { const d = g.dir * .55, r = OM * .6; wL = [sx - Math.cos(d) * r, sy + .1 * k - Math.sin(d) * r * ORAN]; wR = [sx + Math.cos(d) * r, sy + .1 * k + Math.sin(d) * r * ORAN]; }
  else if (g.elY !== undefined) { const q = sy + .02 * k - g.elY * .2 * k; wL = [sx - OM * .95, q]; wR = [sx + OM * .95, q]; }
  else if (g.tekY !== undefined) { const q = sy + .02 * k - g.tekY * .2 * k; wL = [sx - OM * .75, ky - .02]; wR = [sx + OM * .95, q]; }
  else if (g.acik !== undefined) { const a = .2 + g.acik * 1.3, R = .2 * k; wL = [sx - OM / 2 - Math.sin(a) * R / ORAN, sy + Math.cos(a) * R]; wR = [sx + OM / 2 + Math.sin(a) * R / ORAN, sy + Math.cos(a) * R]; }
  else if (g.savur !== undefined) { const q = sy - .15 * k + g.savur * .3 * k; wL = [sx - OM * .8, q]; wR = [sx + OM * .8, q]; }
  else if (g.elX !== undefined) { const q = sy + .06 * k; wL = [sx - OM * .6 + g.elX * .09 * k, q]; wR = [sx + OM * .6 + g.elX * .09 * k, q]; }
  else { wL = [sx - OM * .75, ky - .02]; wR = [sx + OM * .75, ky - .02]; }
  y(9, (sL[0] + wL[0]) / 2 - .02 * k, (sL[1] + wL[1]) / 2 + .02 * k); y(12, (sR[0] + wR[0]) / 2 + .02 * k, (sR[1] + wR[1]) / 2 + .02 * k);
  y(15, ...wL); y(18, ...wR); y(21, kx - OM * .33, ky); y(24, kx + OM * .33, ky);
  const a = adim ? Math.max(0, Math.sin(t * 9.4)) * .07 * k : 0, b = adim ? Math.max(0, -Math.sin(t * 9.4)) * .07 * k : 0, ac = g.gaz ? .11 * k : 0;
  y(36, kx - OM * .3, ky + .17 * k - c * .03 * k - a); y(39, kx + OM * .3 + ac / 2, ky + .17 * k - c * .03 * k - b); y(42, kx - OM * .3, .60 + .33 * k - a); const tk = g.tekme === undefined ? 0 : -OM * .9 + g.tekme * OM * 1.8; y(45, kx + OM * .3 + ac + tk, .60 + .33 * k - b);
}
function kare(g, t, iki, gur, adim) { const v = new Float32Array(52 * (iki ? 2 : 1)); if (iki) { kukla(v, 0, g, .28, .72, t, gur, adim); kukla(v, 52, g, .72, .72, t, gur, adim); } else kukla(v, 0, g, .5, 1, t, gur, adim); return v; }
const _v = new T.Vector3(), _w = new T.Vector3(), SOND = [[-6, 2, -14], [6, 2, -14], [0, 6, -20], [0, .2, -9], [-3, 1, -5], [3, 1, -5]];
let sondalar = null;
function dugumler() { const L = []; const gez = n => { if (!n.visible) return; if (n.parent && !n.isLight) L.push(n); if (n.children.length < 400) n.children.forEach(gez); }; H.sahne.children.forEach(gez); return L.slice(0, 1600); }
function bak(L) {
  H.sahne.updateMatrixWorld(); const k = sonKam || H.kamera; k.updateMatrixWorld(); k.matrixWorldInverse.copy(k.matrixWorld).invert();
  const s = new Float32Array((SOND.length + L.length) * 2); let j = 0; const as = k.view && k.view.enabled ? k.view.width / k.view.height : k.aspect || 1.78;
  for (const q of sondalar) { _v.copy(q).project(k); s[j++] = _v.x * as; s[j++] = _v.y; }
  for (const n of L) { _v.set(.25, .35, .15).applyMatrix4(n.matrixWorld).project(k); if (_v.z > 1 || Math.abs(_v.x) > 1.3 || Math.abs(_v.y) > 1.3) { s[j++] = NaN; s[j++] = NaN; } else { s[j++] = _v.x * as; s[j++] = _v.y; } }
  return s;
}
let sonDamga = 100;
const FPS = 60;
H.kos = async function (id, ad, f, { sn = 2.5, isin = 2.4, kat = 1, kam = 30, gec = .06, gur = 0, L = null, adim = false } = {}) {
  const o = H.TUM.find(x => x.id === id); toh = 7; Math.random = rnd;
  H.set("kameraVar", true); H.set("pozDurum", "hazir"); H.modGec(o); 
  const iki = !!o.ikiKisi; const g0 = () => { const g = { gaz: 1 }; if (ad === "dir" || ad === "egim") g.dir = 0; if (ad) g[ad] = 0; return g; };
  const adimla = () => { const v = kare(g0(), 0, iki); const w = v.slice(0, 52); const ox = (w[3] + w[6]) / 2, oy = (w[4] + w[7]) / 2; Object.assign(H.temel, { x: ox, y: oy, gen: Math.abs(w[3] - w[6]), govde: Math.abs((w[22] + w[25]) / 2 - oy) }); };
  adimla(); const P = H.P; Object.assign(P, { tx: 1 - H.temel.x, ty: H.temel.y, tgen: H.temel.gen, tgovde: H.temel.govde });
  [H.PL, H.PR].forEach((q, i) => Object.assign(q, { tx: i ? .72 : .28, ty: H.temel.y, tgen: H.temel.gen, tgovde: H.temel.govde }));
  if (H.kb) H.kb({ kam: 1000 / kam, kisi: iki ? 2 : 1, sure: 20 });
  H.set("zaman", 50); H.oyunuBaslat(false); H.set("geriSayT", 0);
  const t0 = simT / 1000 , ISIN = isin, N = Math.round((ISIN + sn) * FPS); let kq = 0; const K = [], S = []; sondalar = null;
  if (H.sifirla) H.sifirla();
  for (let i = 0; i < N; i++) {
    simT += 1000 / FPS; const t = i / FPS;
    // kameranın kareleri: çekim kq/kam, sayfaya varış çekim + gec
    while (kq / kam + gec <= t + 1e-6) { const tc = kq / kam, g = g0(); let yr = adim; if (ad && f && tc > ISIN) { if (ad === 'yuru') yr = true; else g[ad] = f < 0 ? Math.min(1, (tc - ISIN) / .12) * kat : Math.sin(2 * Math.PI * f * (tc - ISIN)); } const v = kare(g, tc, iki, gur, yr); H.set("sonGorulme", simT); H.pozIsle(H.kisiAyir(v, iki ? 2 : 1), t0 + tc + H.kamPay(kam)); kq++; }
    sonDamga += 1000 / FPS; H.dongu(sonDamga);
    if (t >= ISIN - 1e-6) { if (!sondalar) { const k0 = sonKam || H.kamera; k0.updateMatrixWorld(); sondalar = SOND.map(s => new T.Vector3(...s).applyMatrix4(k0.matrixWorld)); L ||= dugumler(); } S.push(bak(L)); }
  }
  const d = H.get("durum"); Math.random = gercekRnd; return { S, L, d };
};
function uydur(A, B, f, bas = 0) {      // fark sinyaline sin/cos uydur → her nokta için genlik ve faz
  const n = A[0].length, N = A.length, R = []; const w = 2 * Math.PI * f;
  for (let j = 0; j < n; j++) { let a11 = 0, a12 = 0, a13 = 0, a22 = 0, a23 = 0, a33 = 0, b1 = 0, b2 = 0, b3 = 0, yy = 0, ym = 0, ok = true;
    for (let i = Math.round(N * .15); i < N; i++) { const y = A[i][j] - B[i][j]; if (!(y === y)) { ok = false; break; } const t = i / 60, s = Math.sin(w * t), c = Math.cos(w * t); a11 += s * s; a12 += s * c; a13 += s; a22 += c * c; a23 += c; a33++; b1 += y * s; b2 += y * c; b3 += y; yy += y * y; ym += y; }
    if (!ok) { R.push(null); continue; }
    const M = new T.Matrix3().set(a11, a12, a13, a12, a22, a23, a13, a23, a33).invert(), v = new T.Vector3(b1, b2, b3).applyMatrix3(M); const top = yy - ym * ym / a33, ac = v.x * b1 + v.y * b2 + v.z * b3 - ym * ym / a33;
    R.push({ g: Math.hypot(v.x, v.y), fa: Math.atan2(v.y, v.x), r2: top > 1e-9 ? ac / top : 0 }); }
  return R;
}
const ISINMA = { gokart: 4.4, gokart2: 4.4, sumo: 4.2, sumo2: 4.2, okcu: 3 };
const maske = (A, B) => { const n = A[0].length, m = new Uint8Array(n); for (let i = 0; i < Math.min(A.length, B.length); i++) for (let j = 0; j < n; j++) { const d = Math.abs(A[i][j] - B[i][j]); if (!(d < .004)) m[j] = 1; } return m; };
H.olc = async function (id, ad) {
  const ek = { isin: ISINMA[id] || 2.4 }; const b = await H.kos(id, ad, 0, ek), b2 = await H.kos(id, ad, 0, { ...ek, L: b.L }), M = maske(b2.S, b.S), F1 = .4, F2 = .8, a1 = await H.kos(id, ad, F1, { ...ek, L: b.L }), a2 = await H.kos(id, ad, F2, { ...ek, L: b.L });
  const r1 = uydur(a1.S, b2.S, F1), r2 = uydur(a2.S, b2.S, F2), C = [];
  r1.forEach((p, j) => { const q = r2[j]; if (!p || !q || p.g < .012 || q.g < .008 || p.r2 < .7 || q.r2 < .7) return; let d = q.fa - p.fa; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const gr = -d / (2 * Math.PI * (F2 - F1)) * 1000; if (gr < -150 || gr > 900) return; C.push({ ms: gr + 22, g: p.g, kam: j < SOND.length * 2 }); });
  const say = l => { if (!l.length) return null; l.sort((a, b) => a.ms - b.ms); const top = l.reduce((a, b) => a + b.g, 0), at = o => { let t = 0; for (const x of l) { t += x.g; if (t >= top * o) return Math.round(x.ms); } }; return [at(.1), at(.5), l.length]; };
  return { id, ad, kam: say(C.filter(c => c.kam)), nes: say(C.filter(c => !c.kam)), bos: 1 - M.reduce((a, b) => a + b, 0) / M.length };
};
// basamak: hareket 0,12 sn'de biter; görüntüde ilk belirgin fark hareketin yarısından kaç ms sonra
H.bas = async function (id, tur) {
  const T = { yana: ["kay", -1.9], zipla: ["comel", 1], comel: ["comel", -1], kol: ["elY", -1], tekel: ["tekY", -1.4], yuru: ["yuru", -1], acik: ['acik', -1], savur: ['savur', -1], yat: ['egim', -1], tekme: ['tekme', -1] }[tur], ek = { isin: ISINMA[id] || 2.4, sn: 1.6 };
  const b = await H.kos(id, T[0], 0, ek), b2 = await H.kos(id, T[0], 0, { ...ek, L: b.L }), M = maske(b2.S, b.S), s = await H.kos(id, T[0], -1, { ...ek, L: b.L, kat: -T[1] });
  for (let i = 0; i < s.S.length; i++) { let c = 0; const A = s.S[i], B = b2.S[i]; for (let j = 0; j < A.length; j++) if (!M[j] && Math.abs(A[j] - B[j]) > .025) c++; if (c >= 2) return { id, tur, ms: Math.round(i / 60 * 1000 - 60 + 22) }; }
  return { id, tur, ms: null };
};
H.titre = async function (id, ad = "egim", gur = .0025) { const a = await H.kos(id, ad, 0, { gur, sn: 3 }), b = await H.kos(id, ad, 0, { sn: 3, L: a.L }); let e = [], n = a.S[0].length; for (let j = 0; j < n; j++) { let s = 0, c = 0; for (let i = 2; i < a.S.length; i++) { const d = (a.S[i][j] - b.S[i][j]) - (a.S[i - 1][j] - b.S[i - 1][j]); if (d === d) { s += d * d; c++; } } if (c > 60) e.push(Math.sqrt(s / c)); } const kam = e.slice(0, 12); e.sort((x, y) => x - y); return { id, kam: +(1000 * kam.reduce((x, y) => x + y, 0) / kam.length).toFixed(2), p90: +(1000 * e[Math.floor(e.length * .9)]).toFixed(2) }; };
})();
