// Çocukların ortak aksesuarları (insan.js araçlarıyla): fiyonk, beyzbol şapkası, yıldız…
// Fiyonk: iki kabarık kumaş kulp, ortada düğüm, iki kuyruk. Önü -z; en: iki kulbun toplam eni.
export function fiyonk(B, { en, renk, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, kuyruk = 0.8, tur = "triko" }) {
  const h = B.yeniAg(), e = en / 2, V = B.V3, { PI } = B;
  for (const s of [-1, 1]) {
    // kulp: ortadan çıkıp geri dönen kumaş (yassı boru), içi dolgun
    const nu = B.adet(18, 14, 10), nv = B.adet(16, 12, 8), c = new B.C3(renk), kd = B.I.yuzKod(tur), q = B.yeniAg();
    for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const f = j / nv, a = i / nu * PI * 2, g = 0.16 + 0.84 * Math.pow(Math.sin(Math.min(1, f * 1.04) * PI * 0.56 + 0.06), 0.9) * (f > 0.86 ? 1 - Math.pow((f - 0.86) / 0.14, 2) * 0.72 : 1), Y = Math.sin(a) * e * 0.52 * g, Z = Math.cos(a) * e * 0.24 * g * (1 + 0.16 * Math.cos(3 * a + f * 3)), kr = 1 - 0.10 * Math.cos(5 * a) * (1 - f);
      q.P.push(s * (0.06 + f * 0.94) * e, Y * kr + f * e * 0.10, Z); const k = 0.72 + 0.28 * B.yum(0.05, 0.4, f); q.C.push(c.r * k, c.g * k, c.b * k); q.Y.push(...kd); q.U.push(0, 0); }
    const N = B.I.izgaraNormal(q.P, nu, nv + 1, true, s > 0); B.I.izgaraDizin(q.I, nu, nv + 1, true, s > 0); q.N = Array.from(N); q.n = nu * (nv + 1); B.agEkle(h, q);
    const n = new V(0, 0.15, -1).normalize(); if (kuyruk) B.agEkle(h, B.serit([[0.04, -0.04, 0.02], [0.24, -0.42, 0.03], [0.40, -0.78, 0], [0.50, -1.12 * (0.6 + kuyruk * 0.5), 0.05]].map(([a, b, d]) => ({ x: s * a * e, y: b * e, z: d * e, n })), e * 0.34, 0.006, renk, tur));
  }
  B.agEkle(h, B.boru({ kesit: [[e * 0.21, 0, 0, e * 0.10, e * 0.12], [e * 0.13, 0, 0, e * 0.17, e * 0.24], [0, 0, 0, e * 0.155, e * 0.25], [-e * 0.13, 0, 0, e * 0.17, e * 0.24], [-e * 0.21, 0, 0, e * 0.10, e * 0.12]], seg: 16, hal: 9, renk, tur, kivrim: a => 0.004 * Math.cos(9 * a) }));
  return B.I.tasi(h, x, y, z, rx, ry, rz);
}

// Beyzbol şapkası: altı dilimli kumaş kubbe, kavisli siperlik, dikişler, tepe düğmesi. Bas uzayı; ters: siperlik arkada.
// dik: ön panel yüksekliği; egim: öne arkaya yatış. Dönen gruba arma takılır.
export function sapka(B, { renk, koyu, siper = renk, ters = false, egim = 0.10, arma }) {
  const { PI, yum, adet, V3, C3 } = B, g = B.grup(B.bas, 0, 0.115, 0.022); g.rotation.set(egim, ters ? PI : 0, 0);
  const RX = 0.302, RZ = 0.326, RY = 0.232, h = B.yeniAg(), c0 = new C3(renk), kd = B.I.yuzKod("triko"), nu = adet(66, 48, 30), nv = adet(16, 12, 8);
  const nokta = (a, v) => { const e = v * PI / 2, on = 0.5 + 0.5 * Math.cos(a), dil = Math.abs(Math.sin(3 * a)), y = Math.sin(e) * RY * (1 + 0.10 * on * Math.cos(e)), k = Math.pow(Math.cos(e), 0.78) * (1 + 0.012 * Math.min(1, dil * 3) - 0.012 * Math.max(0, 1 - dil * 9)); return [Math.sin(a) * RX * k, y, -Math.cos(a) * RZ * k]; };
  for (let j = -1; j <= nv; j++) for (let i = 0; i < nu; i++) { const a = i / nu * PI * 2, v = Math.max(0, j) / nv, q = nokta(a, Math.min(0.999, v)); if (j < 0) { q[0] *= 0.965; q[2] *= 0.965; q[1] = 0.012; } h.P.push(...q); const dik = Math.max(0, 1 - Math.abs(Math.sin(3 * a)) * 14), k = (j < 0 ? 0.45 : 1) * (1 - 0.24 * dik) * (j === 0 ? 0.8 : 1); h.C.push(c0.r * k, c0.g * k, c0.b * k); h.Y.push(...kd); h.U.push(0, 0); }
  const N = B.I.izgaraNormal(h.P, nu, nv + 2, true, false); let t = N[(2 * nu) * 3 + 2]; h.N = Array.from(t > 0 ? N.map(v => -v) : N); B.I.izgaraDizin(h.I, nu, nv + 2, true, false); B.I.yonDuzelt(h, nu * 6 * 3); h.n = nu * (nv + 2);
  // siperlik: üst + alt yüz tek kapalı levha
  const s = B.yeniAg(), nx = adet(30, 22, 14), nz = 9, cs = new C3(siper), ck = new C3(koyu), W = 0.98;
  for (let yuz = 0; yuz < 2; yuz++) for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx * 2 - 1, v = (yuz ? nz - j : j) / nz, a = u * W, uz = 0.205 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.62), k = v, x = Math.sin(a) * (RX + 0.002) * (1 + k * uz * 0.5), z = -Math.cos(a) * (RZ + 0.002) - k * uz, y = 0.006 - k * 0.030 - 0.075 * (Math.sin(a) ** 2) * k - (yuz ? 0.010 : 0) + (v > 0.97 ? (yuz ? 0.004 : -0.002) : 0);
    s.P.push(x, y, z); const q = yuz ? ck : cs, dik = !yuz && (j === 3 || j === 6) ? 0.86 : 1; s.C.push(q.r * dik, q.g * dik, q.b * dik); s.Y.push(...kd); s.U.push(0, 0); }
  const nn = 2 * (nz + 1); let M = B.I.izgaraNormal(s.P, nx + 1, nn, false, false); if (M[(3 * (nx + 1) + (nx >> 1)) * 3 + 1] < 0) M = M.map(v => -v); s.N = Array.from(M); B.I.izgaraDizin(s.I, nx + 1, nn, false, false); B.I.yonDuzelt(s, (2 * nx + (nx >> 1)) * 6); s.n = (nx + 1) * nn;
  B.agEkle(h, s); B.kepEkle(B.hamAg(h, g)); B.kepEkle(B.ag([B.p(B.kure(12), koyu, 0, RY * 1.0, 0, 0, 0, 0, 0.022, 0.010, 0.022)], g));
  g.userData.yuzey = (a, y) => { let v = Math.asin(Math.min(0.99, y / (RY * 1.09))) / (PI / 2); const q = nokta(a, v), q2 = nokta(a, v + 0.02), q3 = nokta(a + 0.02, v), A = new V3(...q2).sub(new V3(...q)), C = new V3(...q3).sub(new V3(...q)), n = A.cross(C).normalize(); if (n.z > 0 && Math.abs(a) < 1.5) n.negate(); return { p: new V3(...q), n }; };
  return g;
}
// Düz yıldız / kalp / daire arma: kabartma kumaş ya da baskı için 2B yol
export const yildizYol = (r, ic = 0.46, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * ic : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
export const kalpYol = r => Array.from({ length: 40 }, (_, i) => { const t = i / 40 * Math.PI * 2; return [r * 0.98 * Math.pow(Math.sin(t), 3), r * (0.82 * Math.cos(t) - 0.31 * Math.cos(2 * t) - 0.12 * Math.cos(3 * t) - 0.05 * Math.cos(4 * t) + 0.05)]; });
export function yolCiz(x, yol, renk, cx = 0, cy = 0, kenar, kal = 0.004) { x.beginPath(); yol.forEach(([a, b], i) => i ? x.lineTo(cx + a, cy + b) : x.moveTo(cx + a, cy + b)); x.closePath(); x.fillStyle = "#" + renk.toString(16).padStart(6, "0"); x.lineJoin = "round"; if (kenar !== undefined) { x.strokeStyle = "#" + kenar.toString(16).padStart(6, "0"); x.lineWidth = kal * 2; x.stroke(); } x.fill(); }
export const css = r => "#" + r.toString(16).padStart(6, "0");
export const doldur = (x, renk) => { x.fillStyle = css(renk); x.fillRect(-3, -3, 6, 6); };
// Kabartma arma: 2B yolu kalınlıklı levha yapar (yüzü -z)
export function levha(B, yol, kal, renk, tur = "triko") {
  const h = B.yeniAg(), c = new B.C3(renk), n = yol.length, kd = B.I.yuzKod(tur); let mx = 0, my = 0; for (const [a, b] of yol) { mx += a / n; my += b / n; }
  h.P.push(mx, my, -kal); h.N.push(0, 0, -1); for (const [a, b] of yol) { h.P.push(mx + (a - mx) * 0.94, my + (b - my) * 0.94, -kal); h.N.push(0, 0, -1); }
  for (const e of [0, 1]) for (const [a, b] of yol) { const L = Math.hypot(a - mx, b - my); h.P.push(mx + (a - mx) * (e ? 1 : 0.95), my + (b - my) * (e ? 1 : 0.95), e ? 0.002 : -kal * 0.95); h.N.push((a - mx) / L, (b - my) / L, -0.5); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; h.I.push(0, 1 + i, 1 + j); const a = 1 + n + i, b = 1 + n + j; h.I.push(a, a + n, b, b, a + n, b + n); } h.n = 1 + 3 * n; for (let i = 0; i < h.n; i++) { h.C.push(c.r, c.g, c.b); h.Y.push(...kd); h.U.push(0, 0); }
  B.I.yonDuzelt(h, 0); return h;
}
// Kolsuz üst için kol oyuğu biyesi; y0: oyuğun ortası, r: yarı yükseklik, ek: kumaş payı
export function kolBiye(B, h, renk, { y0 = 0.420, r = 0.082, ek = 0.012, en = 0.022, tur = "triko" } = {}) {
  const X = 0.208 * (1 + (B.GG - 1)), z0 = 0.086 * (1 + (B.KG - 1) * 0.6);
  for (const s of [-1, 1]) B.agEkle(h, B.serit(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI * 2, c = Math.cos(a); return { x: s * (X - 0.030 * Math.max(0, c) + ek), y: y0 + r * c, z: Math.sin(a) * z0 + 0.004, n: new B.V3(s, 0.25 * c, 0.3 * Math.sin(a)).normalize() }; }), en, 0.012, renk, tur));
}
// Şort yan şeridi (bacakla birlikte döner); uc: şortun alt ucu
export function yanSerit(B, renk, uc, en = 0.034) {
  for (const [u, s] of [[B.K.solKalca, -1], [B.K.sagKalca, 1]]) { const g = B.yeniAg(); B.agEkle(g, B.serit([[0.111, -0.03], [0.115, -0.10], [0.118, -0.17], [0.118, uc]].map(([x, y]) => ({ x: s * (x * B.BG + 0.001 - 0.034 * B.can(y, 0.17)), y, z: 0, n: new B.V3(s, 0, 0) })), en, 0.006, renk, "triko")); B.hamAg(g, u); }
}
// Kısa, kabarık oğlan saçı: tepeden öne ve yana savrulan kalın tutamlar, alna düşen perçem, kısa yanlar.
// yon: savrulduğu yan (+1 karakterin sağı); kabar: hacim; dik: kökten kalkma; dalga / bukle: dalgalı ya da kıvırcık doku
export function kabarikSac(B, { yon = 1, kabar = 1, dik = 1, dalga = 0, bukle = 0, boy = 1, tohum = 3, percem = 1, yan = true } = {}) {
  const { R, dok, kar, PI } = B, h = B.yeniAg(), ren = r => { const q = r(); return q < 0.26 ? R.sacAcik : q > 0.88 ? R.sacKoyu : R.sac; };
  const doku = r => bukle ? { bukle: [bukle * (0.8 + r() * 0.4), 1.0 + r() * 0.5, r() * 6], adim: B.adet(16, 13, 10) } : dalga ? { dalga: [dalga, 1.1 + r() * 0.5, r() * 6], adim: 12 } : { adim: 11 };
  const tutam = (r, o) => ({ dilim: B.adet(5, 4, 3), uc: 0.05, incel: 1.35, renk: ren(r), renkUc: r() < 0.5 ? R.sacAcik : R.sac, ...doku(r), ...o });
  B.sacTaban(h, { renk: R.sacKoyu, kat: 0.016 });
  if (yan) for (const s of [-1, 1]) for (const [e0, b] of [[0.46, 0.21], [0.16, 0.15]]) dok(h, { n: 8, az: [s * 0.98, s * 2.05], el: a => Math.max(B.sacCizgi(a) + 0.13, e0), tohum: tohum + 21 + s + e0 * 10, ayar: (u, az, r) => tutam(r, { yon: [s * 0.15, -1, 0.75], boy: (b + r() * 0.03) * boy, kat: 0.022, kalk: 0.4, yer: 0.7, en: 0.082, kal: 0.022 }) });
  for (const [e0, b, n] of [[0.95, 0.32, 9], [0.58, 0.29, 12], [0.20, 0.24, 13], [-0.20, 0.19, 13], [-0.56, 0.13, 11]]) dok(h, { n, az: [1.80, 4.48], el: [e0, e0 + 0.14], tohum: tohum + 31 + e0 * 10, ayar: (u, az, r) => tutam(r, { yon: [(r() - 0.5) * 0.6 + yon * 0.2, -1, 0.1], boy: b * boy, kat: 0.030, kalk: 0.6, en: 0.100, kal: 0.028 }) });
  // tepe: arkadan öne, sonra yana dökülen katlar. Savrulduğu yandaki kökler dikilmez, aşağı akar.
  const akis = (az, r) => { const q = Math.max(0, Math.sin(az) * yon); return { x: yon * (0.85 + r() * 0.45) * (1 - 0.55 * q), y: 0.15 - 0.9 * q, k: 1 - 0.62 * q - 0.50 * Math.max(0, -Math.sin(az) * yon) }; };
  for (const [e0, e1, n, b, k, ka] of [[1.18, 1.36, 8, 0.36, 0.062, 0.9], [0.98, 1.14, 11, 0.33, 0.066, 1.15], [0.76, 0.92, 11, 0.29, 0.060, 1.3]]) dok(h, { n, az: [-1.45, 1.45], el: [e0, e1], tohum: tohum + e0 * 10, ayar: (u, az, r) => { const q = akis(az, r); return tutam(r, { yon: [q.x, q.y, -0.75 + 0.35 * r()], boy: (b + r() * 0.05) * boy, kat: k * kabar, kalk: ka * dik * q.k, yer: 1.1, en: 0.118, kal: 0.044 }); } });
  // saç çizgisi: alnı yumuşatan kısa tutamlar, üstünde kalkıp yana düşen perçem
  dok(h, { n: 15, az: [-1.0, 1.0], el: a => B.sacCizgi(a) + 0.045, tohum: tohum + 5, sac: 0.7, ayar: (u, az, r) => tutam(r, { yon: [yon * (0.7 + r() * 0.7), -0.5 - r() * 0.4, -0.5], boy: (0.11 + r() * 0.05) * boy, kat: 0.026, kalk: 0.7, yer: 1.2, en: 0.062, kal: 0.020 }) });
  if (percem) dok(h, { n: 11, az: [-0.98, 0.98], el: a => B.sacCizgi(a) + 0.15, tohum: tohum + 7, sac: 0.5, ayar: (u, az, r) => { const q = akis(az, r); return tutam(r, { yon: [q.x * 1.15, -0.2 - r() * 0.3 + q.y * 0.5, -0.7], boy: kar(0.20, 0.25, r()) * boy * percem, kat: 0.044 * kabar, kalk: 1.1 * dik * q.k, yer: 1.6, en: 0.084, kal: 0.030 }); } });
  B.sacAg(h);
}
