// Interactive Game — İNSAN YAPIM SETİ (v6.1): çocuk karakterlerin gerçekçi gövdesi için ortak araçlar.
//   yüz heykeli (yuz*)   : kafa, burun, göz çukuru, yanak, çene tek örtük yüzeyden; göz kapağı ve dudak bu yüzeye dikişsiz oturan halkalar
//   boru(...)            : kesitlerden akan tek parça kol, bacak, gövde, kumaş; eklemde kemik ağırlığıyla bükülür (iskelet derisi)
//   tel(...)             : kafa derisinden akan saç tutamı (yerçekimi, dalga, bukle, kafaya ve omza çarpma)
//   yama / serit         : gövde yüzeyine oturan cep, yaka, askı, düğme hattı
//   malzemeler           : cilt (ışık geçirgen), giysi (yuzey.js türleri), saç (tel boyunca parıltı), göz
// Ölçü birimi ve eksenler cocuk.js ile aynı: önü -z, karakterin solu -x.
import { YUZ } from "./yuzey.js";

export const KEMIK = ["kalca", "govde", "bas", "solOmuz", "sagOmuz", "solDirsek", "sagDirsek", "solKalca", "sagKalca", "solDiz", "sagDiz", "solAra", "sagAra"];      // Ara: omuzun yarısı kadar dönen yardımcı kemik (kol kalkınca omuz incelmesin)
export const [KALCA, GOVDE, BAS, OMUZ_L, OMUZ_R, DIR_L, DIR_R, KAL_L, KAL_R, DIZ_L, DIZ_R, ARA_L, ARA_R] = KEMIK.map((_, i) => i);

export default function insanKur(T) {
  const { THREE, PI, ayrinti = 1, yuzeyli, yuzeyDoku, grafikDuzeyi } = T;
  const V3 = THREE.Vector3, C3 = THREE.Color, PI2 = PI * 2;
  const yum = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const kar = (a, b, t) => a + (b - a) * t;
  const can = (x, s) => Math.exp(-(x / s) * (x / s));
  const rast = tohum => { let t = tohum >>> 0 || 1; return () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296; };
  const adet = (y, o, d) => ayrinti > 1 ? y : ayrinti > 0 ? o : d;      // High / Medium / Low

  // ------------------------------------------------------------------ AĞ: ham dizilerden geometri
  const yeniAg = () => ({ P: [], N: [], U: [], C: [], Y: [], S: [], W: [], T: [], I: [], n: 0 });
  function agEkle(h, k) { const o = h.n; for (const a of ["P", "N", "U", "C", "Y", "S", "W", "T"]) for (let i = 0; i < k[a].length; i++) h[a].push(k[a][i]); for (let i = 0; i < k.I.length; i++) h.I.push(k.I[i] + o); h.n += k.n; return h; }
  function geoYap(h) {
    const g = new THREE.BufferGeometry(), F = (ad, d, b) => d.length && g.setAttribute(ad, new THREE.BufferAttribute(new Float32Array(d), b));
    g.setIndex(new THREE.BufferAttribute(h.n < 65536 ? new Uint16Array(h.I) : new Uint32Array(h.I), 1));
    F("position", h.P, 3); F("normal", h.N, 3); F("uv", h.U, 2); F("color", h.C, 3); F("tel", h.T, 3);
    if (h.Y.length) g.setAttribute("yuz", new THREE.BufferAttribute(new Uint8Array(h.Y), 4, true));
    if (h.S.length) { g.setAttribute("skinIndex", new THREE.BufferAttribute(new Uint8Array(h.S), 4)); F("skinWeight", h.W, 4); }
    g.computeBoundingSphere(); return g;
  }
  // Izgara normali (sarma: u yönü kapalı halka)
  function izgaraNormal(P, nu, nv, sarma, ters) {
    const N = new Float32Array(P.length), al = (i, j) => { j = Math.min(nv - 1, Math.max(0, j)); i = sarma ? (i + nu) % nu : Math.min(nu - 1, Math.max(0, i)); return (j * nu + i) * 3; };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = al(i - 1, j), b = al(i + 1, j), c = al(i, j - 1), d = al(i, j + 1), q = (j * nu + i) * 3;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[d] - P[c], wy = P[d + 1] - P[c + 1], wz = P[d + 2] - P[c + 2];
      let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; const l = (Math.hypot(x, y, z) || 1) * (ters ? -1 : 1); N[q] = x / l; N[q + 1] = y / l; N[q + 2] = z / l;
    }
    return N;
  }
  const izgaraDizin = (I, nu, nv, sarma, ters, o = 0) => { const n = sarma ? nu : nu - 1; for (let j = 0; j < nv - 1; j++) for (let i = 0; i < n; i++) { const a = o + j * nu + i, b = o + j * nu + (i + 1) % nu, c = a + nu, d = b + nu; if (ters) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); } };
  // Üçgen sırasını normallere uydur (k: sınanacak üçgenin dizindeki yeri)
  function yonDuzelt(h, k = 0) { const [a, b, c] = [h.I[k], h.I[k + 1], h.I[k + 2]].map(i => i * 3), P = h.P, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wy = P[c + 1] - P[a + 1], wz = P[c + 2] - P[a + 2];
    if ((uy * wz - uz * wy) * h.N[a] + (uz * wx - ux * wz) * h.N[a + 1] + (ux * wy - uy * wx) * h.N[a + 2] < 0) for (let i = 0; i < h.I.length; i += 3) { const t = h.I[i + 1]; h.I[i + 1] = h.I[i + 2]; h.I[i + 2] = t; } }
  const yuzKod = (tur, lif = 127) => { const [r, m, k] = YUZ[tur]; return [r * 255, m * 255, k, lif]; };

  // ------------------------------------------------------------------ BORU: kesitlerden akan yüzey
  // kesit: [[y, x, z, rx, rzOn, rzArka = rzOn, us = 2], ...] yukarıdan aşağıya. eksen "z" ise y yerine z boyunca akar (kesit düzlemi x-y; rzOn alt, rzArka üst).
  // renk: sayı | (a, t, P) => Color; kivrim(a, t, y) → yarıçapa eklenen; agirlik(P, a, t) → [[kemik, w], ...]; agiz: uçta içe dönen kumaş kalınlığı
  const _c = new C3();
  function boru(o) {
    const { kesit, seg = 24, hal = 20, tur = "triko", renk = 0xffffff, kivrim, agirlik, agiz = 0, eksen = "y", olcek = 1, uv } = o;
    const nk = kesit.length, al = (i, k) => { const q = kesit[Math.min(nk - 1, Math.max(0, i))]; return q[k] === undefined ? (k === 5 ? q[4] : 2) : q[k]; };
    const boy = [0]; for (let i = 1; i < nk; i++) boy.push(boy[i - 1] + Math.hypot(al(i, 0) - al(i - 1, 0), al(i, 1) - al(i - 1, 1), al(i, 2) - al(i - 1, 2), al(i, 3) - al(i - 1, 3)));
    const L = boy[nk - 1], q = new Array(7), h = yeniAg(); let R = [];
    const oku = s => { let i = 0; while (i < nk - 2 && boy[i + 1] < s) i++; const t = Math.min(1, Math.max(0, (s - boy[i]) / (boy[i + 1] - boy[i] || 1)));
      for (let k = 0; k < 7; k++) { const a = al(i - 1, k), b = al(i, k), c = al(i + 1, k), d = al(i + 2, k); let v = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); const lo = Math.min(b, c), hi = Math.max(b, c), p = (hi - lo) * 0.15; v = Math.min(hi + p, Math.max(lo - p, v)); q[k] = v; } };
    const S = []; for (let j = 0; j < hal; j++) S.push(j / (hal - 1) * L);
    if (agiz) for (let e = 0; e < 3; e++) S.push([L + 0.001, L + 0.002, L + 0.003][e]);
    const nv = S.length, uz = uv ? seg + 1 : seg, aci = i => uv ? i / seg * PI2 - PI : i / seg * PI2;      // baskılı kumaşta dikiş sırtta: ilk ve son sütun ayrı
    for (let j = 0; j < nv; j++) {
      const ic = Math.max(0, j - hal + 1), s = Math.min(L, S[j]), t = s / L; oku(s);
      const daral = ic ? [0, agiz * 0.55, agiz, agiz * 1.05][ic] : 0, geri = ic ? [0, 0, agiz * 0.35, agiz * 3][ic] : 0;
      for (let i = 0; i < uz; i++) {
        const a = aci(i), sn = Math.sin(a), cs = -Math.cos(a), us = q[6];      // a = 0 ön (-z), a = π/2 karakterin sağı (+x)
        const k = us === 2 ? 1 : Math.pow(Math.pow(Math.abs(sn), us) + Math.pow(Math.abs(cs), us), -1 / us);
        const e = (kivrim ? kivrim(a, t, q[0]) : 0) - daral, X = q[1] + sn * k * (q[3] + e), Z = q[2] + cs * k * ((cs < 0 ? q[4] : q[5]) + e), Y = q[0] + geri;
        if (eksen === "z") h.P.push(X, -Z + 2 * q[2], Y); else h.P.push(X * olcek, Y * olcek, Z * olcek);
        if (uv) { const w = uv(a, s, t, q[0]); h.U.push(w[0], w[1]); } else h.U.push(a / PI2, s);
      }
    }
    const say = nv * uz, asagi = eksen === "z" ? kesit[nk - 1][0] > kesit[0][0] : kesit[nk - 1][0] < kesit[0][0], ters = asagi;
    { let N = izgaraNormal(h.P, uz, nv, !uv, ters), top = 0; const e = eksen === "z" ? 1 : 2, j = Math.floor(hal / 2), q = (j * uz + (uv ? seg >> 1 : 0)) * 3, r = (j * uz + (uv ? 0 : seg >> 1)) * 3;
      if (uv) for (let k = 0; k < nv; k++) { const a = k * uz * 3, b = a + seg * 3; for (let c = 0; c < 3; c++) N[a + c] = N[b + c] = (N[a + c] + N[b + c]) / 2; }
      top = N[q + e] * (h.P[q + e] - h.P[r + e]); const dis = top > 0; if (!dis) N = N.map(v => -v); h.N = Array.from(N);      // normaller her zaman dışa
      izgaraDizin(h.I, uz, nv, !uv, false); yonDuzelt(h, j * seg * 6); }
    const kd = yuzKod(tur, eksen === "z" ? 255 : 127), P = new V3();
    for (let j = 0; j < nv; j++) for (let i = 0; i < uz; i++) {
      const n = (j * uz + i) * 3; P.fromArray(h.P, n); const a = aci(i), t = Math.min(1, S[j] / L), r = typeof renk === "function" ? renk(a, t, P) : _c.set(renk), ic = j >= hal ? [0.8, 0.45, 0.3][j - hal] : 1, golge = 1 - 0.12 * Math.max(0, -h.N[n + 1]);
      h.C.push(r.r * ic * golge, r.g * ic * golge, r.b * ic * golge); h.Y.push(...kd);
      if (agirlik) agirlikYaz(h, agirlik(P, a, t));
    }
    h.n = say; return h;
  }
  function agirlikYaz(h, l) { let s = 0; for (const [, w] of l) s += w; for (let k = 0; k < 4; k++) { h.S.push(l[k] ? l[k][0] : 0); h.W.push(l[k] ? l[k][1] / s : 0); } }
  // Kapalı uç (parmak ucu, omuz tepesi): kesit yarıçapını yarım küre gibi kapatır
  const kubbe = (y, r, yon, n = 4, rz = r, x = 0, z = 0, us = 2) => Array.from({ length: n }, (_, i) => { const a = (i + 0.0) / n * PI / 2; return [y + yon * r * Math.cos(a), x, z, Math.max(0.0004, r * Math.sin(a)), Math.max(0.0004, rz * Math.sin(a)), undefined, us]; });
  const tasi = (h, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { const m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(s, s, s)), v = new V3(); for (let i = 0; i < h.P.length; i += 3) { v.fromArray(h.P, i).applyMatrix4(m).toArray(h.P, i); v.fromArray(h.N, i).transformDirection(m).toArray(h.N, i); } return h; };

  // ------------------------------------------------------------------ KAFA HEYKELİ (bas uzayı)
  const GX = 0.107, GY = -0.022, AY = -0.156;      // göz merkezi, ağız çizgisi
  const elips = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = Math.sqrt(a * a + b * b + d * d), e = a / r[0], f = b / r[1], g = d / r[2], k1 = Math.sqrt(e * e + f * f + g * g); return k0 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1; };
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const kaps = (x, y, z, a, b, r0, r1) => { const ax = x - a[0], ay = y - a[1], az = z - a[2], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], t = Math.min(1, Math.max(0, (ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(ax - bx * t, ay - by * t, az - bz * t) - kar(r0, r1, t); };
  const KS = [[0, 0.050, 0.026], [0.266, 0.258, 0.290]];      // kafatası (saç da bunun üstünde akar)
  function kafaF(x0, y, z) {
    const x = Math.abs(x0);
    let d = elips(x, y, z, ...KS);
    d = smin(d, elips(x, y, z, [0, -0.040, -0.052], [0.232, 0.182, 0.216]), 0.09);      // yüzün ortası: yuvarlak, çocuk oranı (çene kısa, alın geniş)
    d = smin(d, elips(x, y, z, [0, -0.134, -0.098], [0.126, 0.100, 0.144]), 0.10);      // çene kemiği
    d = smin(d, elips(x, y, z, [0, -0.216, -0.160], [0.050, 0.027, 0.044]), 0.090);      // çene ucu: küçük, yumuşak
    d = smin(d, elips(x, y, z, [0.110, -0.102, -0.158], [0.086, 0.068, 0.078]), 0.09);      // yanak
    d = smin(d, elips(x, y, z, [0.095, 0.082, -0.188], [0.100, 0.044, 0.046]), 0.10);
    d = smin(d, elips(x, y, z, [0, -0.150, -0.200], [0.078, 0.042, 0.046]), 0.075);      // ağız çevresi (diş kavsi)
    { const c = -elips(x, y, z, [GX, GY, -0.310], [0.082, 0.068, 0.046]), k = 0.062, h = Math.max(k - Math.abs(d - c), 0) / k; d = Math.max(d, c) + h * h * k * 0.25; }
    d = smin(d, kaps(x, y, z, [0, -0.030, -0.238], [0, -0.082, -0.270], 0.008, 0.014), 0.060);
    d = smin(d, Math.hypot(x, (y + 0.090) * 1.08, z + 0.284) - 0.0205, 0.026);
    d = smin(d, Math.hypot((x - 0.0155) * 1.05, (y + 0.095) * 1.1, z + 0.271) - 0.0105, 0.020);
    return d;
  }
  const egimF = (x, y, z, N) => { const e = 0.0015, a = kafaF(x + e, y, z) - kafaF(x - e, y, z), b = kafaF(x, y + e, z) - kafaF(x, y - e, z), c = kafaF(x, y, z + e) - kafaF(x, y, z - e), l = Math.hypot(a, b, c) || 1; N[0] = a / l; N[1] = b / l; N[2] = c / l; return N; };
  const onZbellek = new Map();
  function onZ(x, y) { const an = Math.round(Math.abs(x) * 4000) * 8192 + Math.round((y + 0.5) * 4000), v = onZbellek.get(an); if (v !== undefined) return v; let z = -0.45; for (let i = 0; i < 48; i++) { const d = kafaF(x, y, z); if (d < 1e-4 || z > 0) break; z += d * 0.8; } onZbellek.set(an, z); return z; }

  const OV = { gA: 0.100, gB: 0.092, aA: 0.086, aB: 0.049 };      // göz ve ağız halkasının dış sınırı
  let kafaBellek = null;
  function kafaIzgara() {
    if (kafaBellek) return kafaBellek;
    const nu = adet(128, 100, 68), nv = adet(100, 78, 54), P = new Float32Array(nu * nv * 3), N = new Float32Array(nu * nv * 3), O = [0, -0.05, -0.03], g = [0, 0, 0];
    for (let j = 0; j < nv; j++) {
      const s = j / (nv - 1) * 2 - 1, w = 0.60 * s + 0.40 * s * s * s, el = -0.10 + (w < 0 ? w * (PI / 2 + 0.10 - 0.0) : w * (PI / 2 - 0.10)) * -1;      // üstten alta, yüz hizasında sık
      for (let i = 0; i < nu; i++) {
        const u = (i / nu) * 2 - 1, az = PI * (0.42 * u + 0.58 * u * u * u) , e = Math.max(-PI / 2, Math.min(PI / 2, el)), dx = Math.sin(az) * Math.cos(e), dy = Math.sin(e), dz = -Math.cos(az) * Math.cos(e);
        let t = 0.5; for (let k = 0; k < 44; k++) { const d = kafaF(O[0] + dx * t, O[1] + dy * t, O[2] + dz * t); if (Math.abs(d) < 1e-4) break; t -= d * 0.85; }
        let x = O[0] + dx * t, y = O[1] + dy * t, z = O[2] + dz * t; egimF(x, y, z, g); const q = (j * nu + i) * 3;
        if (z < -0.1) {      // göz ve ağız oyukları: halkaların altında geri çekilir
          const eg = Math.hypot((Math.abs(x) - GX) / OV.gA, (y - GY) / OV.gB), ea = Math.hypot(x / OV.aA, (y - AY) / OV.aB);
          z += 0.075 * (1 - yum(0.74, 0.93, eg)) + 0.07 * (1 - yum(0.72, 0.92, ea));
        }
        P[q] = x; P[q + 1] = y; P[q + 2] = z; N[q] = g[0]; N[q + 1] = g[1]; N[q + 2] = g[2];
      }
    }
    return kafaBellek = { nu, nv, P, N };
  }

  // Yüz kişiselleştirmesi: aynı heykel küçük oranlarla değişir (burun eni, yanak dolgunluğu, çene). Bütün yüz parçalarına aynı uygulanır → dikiş açılmaz.
  function yuzBuk(Y) {
    const { burun = 1, burunBoy = 1, yanak = 0, cene = 0, uzun = 0 } = Y;      // uzun: yüzün alt yarısı uzar (yetişkin)
    return (P, i) => {
      const x = P[i], y = P[i + 1], z = P[i + 2]; if (z > -0.02) return;
      const on = yum(-0.02, -0.16, z), bn = can(x, 0.05) * can(y + 0.095, 0.036) * yum(-0.240, -0.270, z);
      P[i] = x * (1 + (burun - 1) * bn * 1.25) + Math.sign(x) * on * (yanak * 0.02 * can(Math.abs(x) - 0.16, 0.09) * can(y + 0.12, 0.08) + cene * 0.02 * can(y + 0.2, 0.07) * Math.min(1, Math.abs(x) / 0.08));
      P[i + 1] = y - uzun * on * 0.045 * yum(-0.04, -0.26, y);
      P[i + 2] = z - (burunBoy - 1) * 0.03 * bn - yanak * 0.012 * can(Math.abs(x) - 0.135, 0.06) * can(y + 0.115, 0.055);
    };
  }

  // Cilt rengi: yanak alı, burun ucu, göz çevresi, kulak, alın — konumdan hesaplanır, bütün parçalar aynı kuralı kullanır
  function tenBoya(R, Y) {
    const ten = new C3(R.ten), sicak = new C3(R.tenGolge), al = new C3(R.yanak), sakal = new C3(R.sakal ?? 0x5b4a48), koyu = ten.r * 0.3 + ten.g * 0.6 + ten.b * 0.1 < 0.3, c = new C3();
    return (x, y, z) => {
      c.copy(ten); if (z > 0.05) return c;
      const X = Math.abs(x), on = yum(0.02, -0.12, z), yan = can(X - 0.150, 0.066) * can(y + 0.112, 0.052), burun = can(X, 0.034) * can(y + 0.095, 0.026), goz = Math.exp(-(((X - GX) / 0.078) ** 2 + ((y - GY) / 0.05) ** 2));
      c.lerp(al, on * (yan * (0.35 + 0.65 * (Y.al ?? 0.5)) * 1.0 + burun * 0.62 + 0.06)).lerp(sicak, on * ((koyu ? 0.06 : 0.16) * goz + 0.3 * can(X, 0.02) * can(y + 0.123, 0.013) + 0.22 * can(X - 0.043, 0.012) * can(y + 0.104, 0.02)));
      c.multiplyScalar(1 - on * ((Y.iri === 0 ? 0.30 : 0.10) * can(X - 0.0145, 0.0068) * can(y + 0.1165, 0.0052) + 0.05 * can(X, 0.05) * can(y + 0.196, 0.014) + (koyu ? 0.0 : 0.05) * yum(-0.22, -0.30, y)));
      if (Y.sakal) { const u = -0.112 + 0.055 * yum(0.12, 0.20, X); c.lerp(sakal, Y.sakal * yum(u, u - 0.034, y) * yum(0.05, -0.03, z) * (1 - 0.7 * can(X, 0.055) * can(y - AY, 0.024))); }      // tıraş gölgesi
      return c;
    };
  }

  // ---- Göz: gerçek göz yuvarı + yuvara oturan kapaklar (açık ve kapalı hâl iki şekil; kırpma şekil geçişiyle)
  const YR = 0.0960;
  function gozOlcu(Y) { const zE = onZ(GX, GY) + 0.0065 + YR, b = Y.iri ?? 1; return { gx: (Y.gozEn ?? 0.060) * kar(1.06, 1.14, b), ust: kar((Y.gozUst ?? 0.040) * 0.93, 0.028 + (Y.gozUst ?? 0.040) * 0.80, b), alt: kar((Y.gozAlt ?? 0.024) * 1.02, 0.024 + (Y.gozAlt ?? 0.024) * 0.80, b), egim: (Y.gozEgim ?? 0.05) * kar(1, 0.8, b), tepe: Y.gozTepe ?? -0.12, zE }; }
  // t ∈ [-1, 1]: -1 burun tarafı, +1 şakak tarafı. ust: üst kapak mı; kapali: 0..1
  function kapakEgri(G, t, ust, kapali) {
    const e = Math.max(0, 1 - Math.pow(Math.abs(t - G.tepe * (1 - t * t)), 2.1)), a = Math.pow(e, 0.62), yU = G.ust * a, yA = -G.alt * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.3)), 0.68);
    return [t * G.gx, (ust ? kar(yU, yA + 0.002, kapali) : yA) + G.egim * t * G.gx * 1.0 + (t < 0 ? -0.004 * t * t : 0.0)];
  }
  const topZ = (G, dx, dy, r) => G.zE - Math.sqrt(Math.max(1e-5, r * r - dx * dx - dy * dy));
  function gozKapak(Y, R, boya, s, kapali, kiz) {
    const G = gozOlcu(Y), nu = adet(48, 40, 28), VK = [0, 0.05, 0.11, 0.20, 0.30, 0.40, 0.52, 0.66, 0.82, 1], nv = VK.length, h = yeniAg(), g = [0, 0, 0];
    for (let j = 0; j < nv; j++) { const v = VK[j]; for (let i = 0; i < nu; i++) {
      const th = i / nu * PI2, t = Math.cos(th), ust = Math.sin(th) >= 0, [ex, ey] = kapakEgri(G, t, ust, kapali), ox = Math.cos(th) * OV.gA, oy = Math.sin(th) * OV.gB, w = Math.pow(v, 0.9), dx = kar(ex, ox, w), dy = kar(ey, oy, w);
      const zT = topZ(G, dx * 0.985, dy * 0.985, YR), zF = onZ(GX + dx, GY + dy), sn = Math.abs(Math.sin(th));
      const kal = j === 0 ? -0.001 : j === 1 ? 0.0042 : 0.0058;      // kapak kenarı kalınlığı
      const kapak = zT - kal, yz = smin(kapak, zF, 0.016); let z = kar(kapak, yz, yum(0.04, 0.34, v)); z = kar(z, zF, yum(0.55, 1, v));
      if (ust) z += 0.0036 * can(v - 0.40, 0.085) * Math.pow(sn, 0.6) * (Y.kivrim ?? 1) * (1 - kapali * 0.7); else z += 0.0004 * can(v - 0.45, 0.12) * sn;
      h.P.push(s * (GX + dx), GY + dy, z);
    } }
    const N = izgaraNormal(h.P, nu, nv, true, s > 0 ? true : false); izgaraDizin(h.I, nu, nv, true, s > 0);
    // yön: dışa (-z) baksın
    let top = 0; for (let i = 2; i < N.length; i += 3) top += N[i]; if (top > 0) { for (let i = 0; i < N.length; i++) N[i] = -N[i]; for (let i = 0; i < h.I.length; i += 3) { const q = h.I[i + 1]; h.I[i + 1] = h.I[i + 2]; h.I[i + 2] = q; } }
    const kir = new C3(R.kirpik);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const q = (j * nu + i) * 3, x = h.P[q], y = h.P[q + 1], v = VK[j], k = yum(0.7, 1, v); egimF(x, y, onZ(x, y), g);
      const a = N[q] * (1 - k) + g[0] * k, b = N[q + 1] * (1 - k) + g[1] * k, c = N[q + 2] * (1 - k) + g[2] * k, l = Math.hypot(a, b, c); h.N.push(a / l, b / l, c / l);
      const r = boya(x, y, h.P[q + 2]), ust = Math.sin(i / nu * PI2) >= 0, sn = Math.abs(Math.sin(i / nu * PI2));
      if (j < 2) { if (ust) r.lerp(kir, kiz ? 0.92 : 0.78); else r.lerp(_c.set(0xd98f86), 0.35).multiplyScalar(0.92); } else if (j === 2 && ust) r.lerp(kir, (kiz ? 0.62 : 0.30) * sn + 0.06);
      r.multiplyScalar(1 - (ust ? 0.14 * can(v - 0.40, 0.09) * sn : 0.02 * can(v - 0.42, 0.14)));
      h.C.push(r.r, r.g, r.b); h.U.push(0, 0);
    }
    h.n = nu * nv; return h;
  }
  function kirpikler(Y, R, s, kapali, kiz) {
    const G = gozOlcu(Y), h = yeniAg(), n = kiz ? adet(26, 20, 12) : adet(18, 14, 8), c = new C3(R.kirpik), r = rast(77);
    const tel = (t, ust, boy, kal) => {
      const [ex, ey] = kapakEgri(G, t, ust, kapali), z0 = topZ(G, ex * 0.985, ey * 0.985, YR) - 0.0045, yan = t * 0.75 + (r() - 0.5) * 0.18, yk = ust ? kar(1, -0.45, kapali) : -0.55, o = h.n;
      for (let k = 0; k < 4; k++) { const f = k / 3, x = ex + yan * boy * f * 0.62, y = ey + (ust ? boy * (yk * f * f * 0.95 + (kapali ? -0.1 : -0.05) * f * (1 - f)) : -boy * f * 0.7), z = z0 - boy * (ust ? 0.95 * Math.sin(f * 1.5) : 0.6 * f), w = kal * (1 - f * 0.88);
        h.P.push(s * (GX + x - w), GY + y, z, s * (GX + x + w), GY + y, z); h.N.push(0, 0.3, -0.95, 0, 0.3, -0.95); h.C.push(c.r, c.g, c.b, c.r, c.g, c.b); h.U.push(0, 0, 0, 0); if (k) { const a = o + k * 2; h.I.push(a - 2, a - 1, a, a - 1, a + 1, a, a - 2, a, a - 1, a - 1, a, a + 1); } }
      h.n += 8;
    };
    for (let i = 0; i < n; i++) { const t = -0.86 + 1.82 * i / (n - 1); tel(t, true, (kiz ? 0.026 : 0.0125) * (0.62 + 0.38 * yum(-0.8, 0.7, t)) * (0.9 + r() * 0.2), 0.0017); }
    if (kiz) for (let i = 0; i < n * 0.45; i++) tel(-0.5 + 1.35 * i / (n * 0.45 - 1), false, 0.0085, 0.0008);
    return h;
  }
  function gozYuvar(Y, s) {      // öne bakan kapak; doku düzlemsel izdüşüm
    const G = gozOlcu(Y), h = yeniAg(), nr = adet(12, 9, 7), na = adet(32, 26, 18), bk = -s * 0.0035;
    h.P.push(s * GX, GY, G.zE - YR); h.N.push(0, 0, -1); h.U.push(0.5, 0.5); h.C.push(1, 1, 1);
    for (let j = 1; j <= nr; j++) for (let i = 0; i < na; i++) { const e = j / nr * 1.22, a = i / na * PI2, x = Math.sin(e) * Math.cos(a), y = Math.sin(e) * Math.sin(a), z = -Math.cos(e); h.P.push(s * GX + x * YR, GY + y * YR, G.zE + z * YR); h.N.push(x, y, z); h.U.push(0.5 - (x - bk / YR) * 0.5, 0.5 + y * 0.5);
      const g = 1 - 0.55 * yum(0.12, 0.56, y - G.egim * s * x) - 0.22 * yum(0.45, 0.85, Math.abs(x)) - 0.16 * yum(-0.12, -0.4, y); h.C.push(g, g, g * 1.01); }
    for (let i = 0; i < na; i++) h.I.push(0, 1 + (i + 1) % na, 1 + i);
    for (let j = 0; j < nr - 1; j++) for (let i = 0; i < na; i++) { const a = 1 + j * na + i, b = 1 + j * na + (i + 1) % na; h.I.push(a, b, a + na, b, b + na, a + na); }
    h.n = 1 + nr * na; return h;
  }
  // İris dokusu: lifli, koyu çevreli, alttan ışık alan; göz akı hafif sıcak ve damarlı
  function gozDoku(renk, tohum = 5) {
    const N = 256, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"), r = rast(tohum * 991 + 7), m = N / 2, IR = N * 0.272;
    x.fillStyle = "#f4efe9"; x.fillRect(0, 0, N, N);
    let g = x.createRadialGradient(m, m, IR, m, m, N * 0.5); g.addColorStop(0, "rgba(255,255,255,.5)"); g.addColorStop(0.55, "rgba(236,214,204,.25)"); g.addColorStop(1, "rgba(206,140,128,.65)"); x.fillStyle = g; x.fillRect(0, 0, N, N);
    x.lineCap = "round"; for (let i = 0; i < 16; i++) { let a = r() * PI2, q = N * 0.5; x.strokeStyle = `rgba(196,92,84,${0.08 + r() * 0.12})`; x.lineWidth = 0.6 + r() * 0.7; x.beginPath(); x.moveTo(m + Math.cos(a) * q, m + Math.sin(a) * q); while (q > N * (0.33 + r() * 0.05)) { q -= 7; a += (r() - 0.5) * 0.12; x.lineTo(m + Math.cos(a) * q, m + Math.sin(a) * q); } x.stroke(); }
    const C = new C3(renk), hsl = {}; C.getHSL(hsl, THREE.SRGBColorSpace); const ton = (dl, ds = 0, dh = 0) => "#" + new C3().setHSL((hsl.h + dh + 1) % 1, Math.min(1, Math.max(0, hsl.s + ds)), Math.min(0.95, Math.max(0.02, hsl.l + dl)), THREE.SRGBColorSpace).getHexString();
    g = x.createRadialGradient(m, m, IR * 0.3, m, m, IR); g.addColorStop(0, ton(0.0)); g.addColorStop(0.45, ton(0.10)); g.addColorStop(0.8, ton(0.02)); g.addColorStop(0.93, ton(-0.18)); g.addColorStop(1, ton(-0.3, -0.2)); x.fillStyle = g; x.beginPath(); x.arc(m, m, IR, 0, PI2); x.fill();
    x.save(); x.beginPath(); x.arc(m, m, IR * 0.97, 0, PI2); x.clip();
    for (let i = 0; i < 230; i++) { const a = r() * PI2, i0 = IR * (0.36 + r() * 0.14), i1 = IR * (0.62 + r() * 0.36), k = r(); x.strokeStyle = k < 0.52 ? ton(0.18 + r() * 0.16, -0.05, 0.01) : ton(-0.12 - r() * 0.1); x.globalAlpha = 0.16 + r() * 0.34; x.lineWidth = 0.7 + r() * 1.1; x.beginPath(); x.moveTo(m + Math.cos(a) * i0, m + Math.sin(a) * i0); x.quadraticCurveTo(m + Math.cos(a + 0.05) * (i0 + i1) / 2, m + Math.sin(a + 0.05) * (i0 + i1) / 2, m + Math.cos(a) * i1, m + Math.sin(a) * i1); x.stroke(); }
    x.globalAlpha = 1; g = x.createRadialGradient(m, m, IR * 0.34, m, m, IR * 0.62); g.addColorStop(0, ton(0.12, 0.05, -0.045)); g.addColorStop(1, "rgba(0,0,0,0)"); x.globalAlpha = 0.5; x.fillStyle = g; x.fillRect(0, 0, N, N); x.globalAlpha = 1;
    g = x.createLinearGradient(0, m - IR, 0, m + IR); g.addColorStop(0, "rgba(0,0,0,.52)"); g.addColorStop(0.5, "rgba(0,0,0,.06)"); g.addColorStop(1, "rgba(255,240,210,.24)"); x.fillStyle = g; x.fillRect(0, 0, N, N); x.restore();
    g = x.createRadialGradient(m, m, IR * 0.42, m, m, IR * 0.51); g.addColorStop(0, "#07060a"); g.addColorStop(0.72, "#0b090c"); g.addColorStop(1, "rgba(8,6,9,0)"); x.fillStyle = g; x.beginPath(); x.arc(m, m, IR * 0.52, 0, PI2); x.fill();
    x.fillStyle = "rgba(255,255,255,.95)"; x.beginPath(); x.ellipse(m - IR * 0.36, m - IR * 0.38, IR * 0.17, IR * 0.2, 0.5, 0, PI2); x.fill(); x.fillStyle = "rgba(255,255,255,.4)"; x.beginPath(); x.arc(m + IR * 0.36, m + IR * 0.42, IR * 0.085, 0, PI2); x.fill();
    const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d;
  }

  // ---- Ağız: dudak halkası (dış kenarı yüze dikişsiz), ağız içi, dişler, dil
  function agizOlcu(Y) { const b = Y.iri ?? 1; return { en: (Y.agizEn ?? 0.064) * kar(1, 0.86, b), ac: (Y.agizAc ?? 0.021) * kar(1, 0.10, b), gul: (Y.gulus ?? 0.017) * kar(1, 1.10, b), ustK: (Y.dudakUst ?? 0.0115) * kar(1, 0.46, b), altK: (Y.dudakAlt ?? 0.0165) * kar(1, 0.58, b), kal: kar(1, 0.36, b), sap: Y.gulusEgim ?? 0 }; }
  function agizHalka(Y, R, boya) {
    const M = agizOlcu(Y), nu = adet(52, 44, 30), VK = [-0.6, 0, 0.35, 0.7, 1, 1.12, 1.32, 1.6, 2], nv = VK.length, h = yeniAg(), g = [0, 0, 0], du = new C3(R.dudak), ic = new C3(R.agizIc);
    const cizgi = t => M.gul * Math.pow(Math.abs(t), 2) - M.gul * 0.45 + M.sap * t;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const th = i / nu * PI2, t = Math.cos(th), ust = Math.sin(th) >= 0, e = Math.pow(Math.max(0, 1 - t * t), 0.62), v = VK[j];
      const yay = ust ? 1 - 0.32 * can(t, 0.16) + 0.10 * can(Math.abs(t) - 0.26, 0.16) : 1;      // üst dudakta Cupid yayı
      const x0 = t * M.en, y0 = cizgi(t) + (ust ? M.ac * 0.20 * e : -M.ac * 0.80 * e), x1 = t * (M.en + 0.0045), y1 = y0 + (ust ? M.ustK * yay : -M.altK) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 3)), 0.8), x2 = t * OV.aA, y2 = Math.sin(th) * OV.aB;
      let x, y; if (v <= 1) { const k = Math.max(0, v); x = kar(x0, x1, k); y = kar(y0, y1, k); } else { const k = v - 1; x = kar(x1, x2, k); y = kar(y1, y2, k); }
      const zF = onZ(x, y + AY), kos = Math.pow(Math.abs(t), 6), dol = (1 - kos);
      let z = zF; if (v < 0) z = zF + 0.020; else if (v <= 1) z = zF - dol * (0.0015 + M.kal * (ust ? 0.0085 : 0.0105) * Math.sin(Math.min(1, v * 0.92 + 0.08) * PI * 0.92)) + (v === 0 ? 0.0035 : 0); else z = zF - dol * 0.0015 * Math.max(0, 1 - (v - 1) * 4);
      z += (Y.iri === 0 ? 0.0065 : 0.0028) * can(Math.abs(t) - 1, 0.12) * (1 - yum(1, 1.8, v)) * (v < 0 ? 0 : 1);
      h.P.push(x, y + AY, z);
    }
    let N = izgaraNormal(h.P, nu, nv, true, false); izgaraDizin(h.I, nu, nv, true, false); { let top = 0; for (let i = 2; i < N.length; i += 3) top += N[i]; if (top > 0) { N = N.map(v => -v); for (let i = 0; i < h.I.length; i += 3) { const q = h.I[i + 1]; h.I[i + 1] = h.I[i + 2]; h.I[i + 2] = q; } } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const q = (j * nu + i) * 3, x = h.P[q], y = h.P[q + 1], v = VK[j], k = yum(1.25, 1.8, v), ust = Math.sin(i / nu * PI2) >= 0, t = Math.cos(i / nu * PI2); egimF(x, y, onZ(x, y), g);
      const a = N[q] * (1 - k) + g[0] * k, b = N[q + 1] * (1 - k) + g[1] * k, c = N[q + 2] * (1 - k) + g[2] * k, l = Math.hypot(a, b, c); h.N.push(a / l, b / l, c / l);
      const r = boya(x, y, h.P[q + 2]); if (v < 0) r.copy(ic).multiplyScalar(0.7); else { const w = v <= 0.7 ? 1 : v <= 1 ? 0.78 : v < 1.2 ? 0.16 : 0; r.lerp(du, w * (ust ? 0.72 : 0.60)); if (v === 0) r.multiplyScalar(0.72); r.multiplyScalar(1 - 0.16 * can(Math.abs(t) - 1, 0.1) * (v < 1.4 ? 1 : 0)); }
      h.C.push(r.r, r.g, r.b); h.U.push(v >= 0 && v <= 1 ? 1 : 0, 0);
    }
    h.n = nu * nv; return h;
  }
  function agizIc(Y, R) {
    const M = agizOlcu(Y), h = yeniAg(), nu = 21, levha = (yU, yA, z, renk, nv = 4) => { const s = yeniAg(); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const t = i / (nu - 1) * 2 - 1, v = j / (nv - 1), x = t * M.en * 1.02, y = kar(yU(t), yA(t), v) + AY; s.P.push(x, y, onZ(x, y) + z(t, v)); const c = renk(t, v); s.C.push(c.r, c.g, c.b); s.U.push(0, 0); s.N.push(-t * 0.5, 0.15 - v * 0.4, -0.85); } izgaraDizin(s.I, nu, nv, false, true); const o = s.I.length; for (let i = 0; i < o; i += 3) s.I.push(s.I[i], s.I[i + 2], s.I[i + 1]); s.n = nu * nv; agEkle(h, s); };
    const cz = t => M.gul * t * t - M.gul * 0.45 + M.sap * t, e = t => Math.pow(Math.max(0, 1 - t * t), 0.62), ic = new C3(R.agizIc), dis = new C3(0xf6f0e4), dil = new C3(0xd9727a), k = new C3();
    levha(t => cz(t) + M.ac * 0.5 * e(t) + 0.004, t => cz(t) - M.ac * 1.1 * e(t) - 0.004, () => 0.030, () => k.copy(ic).multiplyScalar(0.55));
    const disX = t => { const a = Math.abs(t) * 5.1, f = a - Math.floor(a); return Math.min(f, 1 - f); };      // diş aralığı
    levha(t => cz(t) + M.ac * 0.20 * e(t) + 0.006, t => cz(t) + M.ac * 0.20 * e(t) - Math.min(0.0125, M.ac * 0.62) * Math.pow(e(t), 0.5) * (0.86 + 0.14 * yum(0, 0.3, disX(t))), (t) => 0.0125 + 0.010 * t * t, (t, v) => k.copy(dis).multiplyScalar((0.80 + 0.2 * yum(0.0, 0.16, disX(t))) * (1 - 0.35 * Math.pow(Math.abs(t), 3)) * (v < 0.2 ? 0.8 : 1)));
    if (M.ac > 0.018) levha(t => cz(t) - M.ac * 0.42 * e(t) - 0.002 * Math.abs(t), t => cz(t) - M.ac * 0.95 * e(t), (t, v) => 0.020 - 0.004 * v + 0.012 * t * t, () => k.copy(dil).multiplyScalar(0.8));
    return h;
  }

  // ---- Kulak: kıvrımlı kepçe (kabartma ızgarası), kulak memesi
  function kulak(R, s) {
    const nr = adet(12, 10, 7), na = adet(30, 24, 18), h = yeniAg(), ten = new C3(R.ten), sic = new C3(R.tenGolge), al = new C3(R.yanak), c = new C3();
    const dis = a => { const y = Math.sin(a), z = Math.cos(a); return (0.066 + 0.012 * yum(0.1, 0.9, y)) * (1 - 0.20 * yum(-0.1, -0.95, y)) * (1 - 0.12 * Math.max(0, -z)); };      // z: arkaya
    for (let yuz = 0; yuz < 2; yuz++) for (let j = 0; j <= nr; j++) for (let i = 0; i < na; i++) {
      const p = yuz ? 1 - j / nr : j / nr, a = i / na * PI2, r = dis(a) * p, y = Math.sin(a) * r, z = Math.cos(a) * r * 0.62, ust = yum(-0.75, -0.2, Math.sin(a));
      let k = 0.010 + 0.016 * can(p - 0.90, 0.11) * ust + 0.010 * can(p - 0.55, 0.12) * ust * yum(-0.4, 0.5, Math.cos(a)) - 0.022 * can(p - 0.18, 0.26) * (Math.sin(a) > -0.6 ? 1 : 0.4) + 0.006 * can(p - 0.5, 0.4) * yum(-0.4, -0.9, Math.sin(a)) + 0.014 * can(p - 0.62, 0.16) * can(a - PI, 0.42);
      if (yuz) k = -0.008 * Math.sqrt(Math.max(0, 1 - p * p)) - 0.002; if (j === (yuz ? 0 : nr)) k = 0.006 * ust;
      h.P.push(s * (0.246 + (k + Math.max(0, z) * 0.80) * 1.18), (y + z * -0.12) * 1.18 - 0.062, z * 1.12 + 0.018);
      c.copy(ten).lerp(sic, yuz ? 0.25 : 0.55 * can(p - 0.25, 0.3) + 0.15).lerp(al, 0.16 * p); if (!yuz) c.multiplyScalar(1 - 0.35 * can(p - 0.12, 0.2) - 0.14 * can(p - 0.74, 0.07) * ust); h.C.push(c.r, c.g, c.b); h.U.push(0, 0);
    }
    const nv = (nr + 1) * 2; let N = izgaraNormal(h.P, na, nv, true, false); izgaraDizin(h.I, na, nv, true, false);
    const orta = na * Math.round(nr * 0.5) * 3; if (N[orta] * s < 0) { N = N.map(v => -v); for (let i = 0; i < h.I.length; i += 3) { const q = h.I[i + 1]; h.I[i + 1] = h.I[i + 2]; h.I[i + 2] = q; } }
    h.N = Array.from(N); h.n = na * nv; return h;
  }

  function kafa(Y, R, kiz) {      // yüz + göz kapağı + dudak + kulak: tek cilt ağı; kirpikler ayrı (saydam değil, koyu)
    const boya = tenBoya(R, Y), buk = yuzBuk(Y), K = kafaIzgara(), h = yeniAg(); h.P = Array.from(K.P); h.N = Array.from(K.N); h.n = K.nu * K.nv;
    for (let i = 0; i < h.P.length; i += 3) { const c = boya(h.P[i], h.P[i + 1], h.P[i + 2]); h.C.push(c.r, c.g, c.b); h.U.push(0, 0); }
    izgaraDizin(h.I, K.nu, K.nv, true, false); { const q = (Math.floor(K.nv / 2) * K.nu + Math.floor(K.nu / 2)), [a, b, c] = [q, q + 1, q + K.nu].map(i => new V3().fromArray(h.P, i * 3)); if (b.sub(a).cross(c.sub(a)).z > 0) for (let i = 0; i < h.I.length; i += 3) { const t = h.I[i + 1]; h.I[i + 1] = h.I[i + 2]; h.I[i + 2] = t; } }
    const kap = yeniAg(), kapK = yeniAg(); agEkle(h, agizHalka(Y, R, boya)); for (const s of [-1, 1]) { agEkle(h, kulak(R, s)); agEkle(kap, gozKapak(Y, R, boya, s, 0, kiz)); agEkle(kapK, gozKapak(Y, R, boya, s, 1, kiz)); }
    for (const q of [h, kap, kapK]) for (let i = 0; i < q.P.length; i += 3) buk(q.P, i);
    return { ten: h, kapak: kap, kapakK: kapK, buk, boya };
  }

  // Kaş: yüze oturan dolgun, yumuşak kaş (burun tarafı kalın, şakağa doğru incelir); üst kenarında ince tel izi
  function kaslar(Y, R, buk) {
    const h = yeniAg(), n = adet(26, 20, 12), m = 5, c0 = new C3(R.kas), c = new C3(), en = (Y.kasEn ?? 0.062), y0 = GY + (Y.kasY ?? 0.112), kal = (Y.kasKal ?? 0.0125) * kar(1, 1.12, Y.iri ?? 1), kv = Y.kasKavis ?? 0.017, eg = Y.kasEgim ?? -0.11, N = [0, 0, 0];
    for (const s of [-1, 1]) {
      const o = h.n;
      for (let i = 0; i <= n; i++) {
        const t = -1 + 2 * i / n, w = kal * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 6)), 0.5) * kar(1, 0.42, yum(-0.5, 1, t)), cx = GX - 0.002 + t * en, cy = y0 + kv * (1 - (t - 0.15) ** 2 * 1.1) + eg * t * en, a = Math.atan2(-kv * 2.2 * (t - 0.15) + eg * en, en);
        for (let k = 0; k <= m; k++) { const v = k / m * 2 - 1, x = cx - Math.sin(a) * v * w, y = cy + Math.cos(a) * v * w, z0 = onZ(x, y), q = Math.sqrt(Math.max(0, 1 - v * v)); egimF(x, y, z0, N); const nx = N[0] - Math.sin(a) * v * 0.6, ny = N[1] + Math.cos(a) * v * 0.6, l = Math.hypot(nx, ny, N[2]);
          h.P.push(s * x, y, z0 + 0.0015 - 0.0068 * q); h.N.push(s * nx / l, ny / l, N[2] / l); const g = 0.9 + 0.16 * Math.sin(t * 41 + v * 3) * q; c.copy(c0).multiplyScalar(g); h.C.push(c.r, c.g, c.b); h.U.push(0, 0); }
      }
      for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = o + i * (m + 1) + k, b = a + 1, d = a + m + 1, e = d + 1; h.I.push(a, b, d, b, e, d); }
      h.n += (n + 1) * (m + 1);
    }
    for (let i = 0; i < h.P.length; i += 3) buk(h.P, i); return h;
  }
  function ciller(R, buk) { const h = yeniAg(), r = rast(1234), c = new C3(R.cil), t = new C3(R.ten), N = [0, 0, 0]; for (let i = 0; i < 46; i++) { const s = r() < 0.5 ? -1 : 1, x = s * (i % 5 === 0 ? r() * 0.03 : 0.05 + 0.13 * Math.pow(r(), 0.8)), y = -0.082 - 0.045 * (r() + r() - 1) - Math.abs(x) * 0.12 + 0.01, b = 0.0017 + r() * 0.0022, z = onZ(x, y), o = h.n; egimF(x, y, z, N); const q = c.clone().lerp(t, 0.25 + r() * 0.4); for (let k = 0; k < 6; k++) { const a = k / 6 * PI2, X = x + Math.cos(a) * b, Y = y + Math.sin(a) * b * 0.9; h.P.push(X, Y, onZ(X, Y) - 0.0009); h.N.push(...N); h.C.push(q.r, q.g, q.b); h.U.push(0, 0); if (k > 1) h.I.push(o, o + k, o + k - 1); } h.n += 6; } for (let i = 0; i < h.P.length; i += 3) buk(h.P, i); return h; }

  // ------------------------------------------------------------------ SAÇ
  const ustNokta = (az, el, pay = 0) => { const [c, r] = KS, x = Math.sin(az) * Math.cos(el), y = Math.sin(el), z = -Math.cos(az) * Math.cos(el); return new V3(c[0] + x * (r[0] + pay), c[1] + y * (r[1] + pay), c[2] + z * (r[2] + pay)); };
  const sacCizgi = (az, k = 0) => { const a = Math.abs(az); return kar(kar(kar(0.60, 0.34, yum(0.35, 1.02, a)), kar(0.04, -0.42, yum(1.5, 2.0, a)), yum(0.95, 1.45, a)), -0.92, yum(1.9, 2.6, a)) + k; };      // alın → şakak → kulak → ense
  const ENGEL = [[KS[0], [0.268, 0.260, 0.292]], [[0, -0.10, -0.035], [0.212, 0.205, 0.222]], [[0, -0.40, 0.01], [0.115, 0.22, 0.105]], [[0, -0.80, 0.0], [0.40, 0.36, 0.235]]];
  // o: { kok: V3 | [az, el], yon: [x, y, z] ya da "asagi", boy, en, kal, kat (yüzeyden yükseklik), kalk (kökte dikleşme), yer (yerçekimi), adim, dalga: [genlik, sıklık, faz], bukle: [yarıçap, tur, faz], uc (uç inceliği), renk, renkUc, ton }
  function telYolu(o) {
    const n = o.adim || 10, kat = o.kat ?? 0.02, pos = Array.isArray(o.kok) ? ustNokta(o.kok[0], o.kok[1], 0.004) : o.kok.clone(), ds = o.boy / (n - 1), yol = [pos.clone()], nr = [], g = new V3(), d = new V3(...(o.yon || [0, -1, 0])).normalize();
    const norm = (p, v) => { const [c, r] = KS; return v.set((p.x - c[0]) / r[0] ** 2, (p.y - c[1]) / r[1] ** 2, (p.z - c[2]) / r[2] ** 2).normalize(); };
    norm(pos, g); const teg = d.clone().addScaledVector(g, -d.dot(g)); if (teg.lengthSq() > 1e-4 && !o.serbest) d.copy(teg.normalize()).addScaledVector(g, o.kalk || 0).normalize(); nr.push(g.clone());
    for (let i = 1; i < n; i++) {
      d.y -= (o.yer ?? 1) * ds * 6; if (o.ic && i / n > 0.62) d.add(g.set(-pos.x, 0, -pos.z + 0.02).normalize().multiplyScalar(ds * o.ic)); if (o.hedef) d.addScaledVector(g.set(...o.hedef), ds * 5); d.normalize(); pos.addScaledVector(d, ds);
      const f = i / (n - 1), pay = kat * Math.min(1, f * 3 + 0.25);
      if (!o.serbest) for (let e = 0; e < ENGEL.length; e++) { const [c, r] = ENGEL[e], k = e === 0 ? pay : e < 3 ? pay * 0.7 : pay * 0.5, x = (pos.x - c[0]) / (r[0] + k), y = (pos.y - c[1]) / (r[1] + k), z = (pos.z - c[2]) / (r[2] + k), m = Math.sqrt(x * x + y * y + z * z);
        if (m < 1) { pos.set(c[0] + x / m * (r[0] + k), c[1] + y / m * (r[1] + k), c[2] + z / m * (r[2] + k)); g.set(x / (r[0] + k), y / (r[1] + k), z / (r[2] + k)).normalize(); const q = d.dot(g); if (q < 0) d.addScaledVector(g, -q * 0.9).normalize(); } }
      yol.push(pos.clone()); const q = pos.y < -0.06 ? new V3(pos.x, 0, pos.z - 0.02).normalize() : norm(pos, new V3()); nr.push(nr[i - 1].clone().lerp(q, 0.5).normalize());
    }
    return { yol, nr };
  }
  // Taranmış saç: kökten varış noktasına kafa üstünde yay (örgü, topuz, atkuyruğu dibi, yana taranmış perçem)
  function tara(o) {
    const n = o.adim || 9, d = ([a, e]) => new V3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)), A = d(o.kok), Bv = d(o.varis), ac = Math.acos(Math.min(1, Math.max(-1, A.dot(Bv)))), yol = [], nr = [], [c, r] = KS, kat = o.kat ?? 0.02;
    for (let i = 0; i < n; i++) { const f = i / (n - 1), q = A.clone().multiplyScalar(Math.sin((1 - f) * ac) / Math.sin(ac)).addScaledVector(Bv, Math.sin(f * ac) / Math.sin(ac)).normalize(), h = kat * (o.kabar ? 0.25 + Math.sin(Math.min(1, f * 1.15) * PI) * o.kabar : Math.min(1, 0.2 + f * 3)) + (o.sarkma ? 0 : 0);
      q.y -= (o.sarkma || 0) * Math.sin(f * PI); q.normalize(); yol.push(new V3(c[0] + q.x * (r[0] + h), c[1] + q.y * (r[1] + h), c[2] + q.z * (r[2] + h))); nr.push(new V3(q.x / r[0], q.y / r[1], q.z / r[2]).normalize()); }
    return { yol, nr };
  }
  // Dök: bir bölgeye tutam ek. n adet; az / el aralığı ya da el(az); ayar(u, az, r) → tel ayarları (varis verirse taranır)
  function dok(h, o) {
    const r = rast(o.tohum || 7), n = Math.max(3, Math.round(o.n * adet(1, 0.8, 0.55))), genis = Math.sqrt(o.n / n);
    for (let i = 0; i < n; i++) { const u = n === 1 ? 0.5 : (i + (r() - 0.5) * (o.sac ?? 0.6)) / (n - 1), az = kar(o.az[0], o.az[1], u), el = typeof o.el === "function" ? o.el(az, r) : kar(o.el[0], o.el[1], r()), a = { kok: [az, el], ton: (r() - 0.5) * 0.24, uk: r(), ...o.ayar(u, az, r) }; a.en = (a.en || 0.04) * genis; if (a.varis) { const t = tara(a); a.yol = t.yol; a.nr = t.nr; } tel(h, a); }
    return h;
  }
  function tel(h, o) {
    const { yol, nr } = o.yol ? { yol: o.yol, nr: o.nr } : telYolu(o), n = yol.length, m = o.dilim || 4, en = o.en || 0.04, kal = o.kal ?? en * 0.32, T = new V3(), B = new V3(), N = new V3(), P = new V3(), c0 = new C3(o.renk), c1 = new C3(o.renkUc ?? o.renk), c = new C3(), ton = 1 + (o.ton || 0), uk = o.uk ?? Math.random(), bas = h.n, uc = o.uc ?? 0.12, kok = o.dip ?? 0.7;
    const Q = [];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1); T.subVectors(yol[Math.min(n - 1, i + 1)], yol[Math.max(0, i - 1)]).normalize(); B.crossVectors(T, nr[i]).normalize(); N.crossVectors(B, T).normalize(); P.copy(yol[i]);
      if (o.dalga) { const w = Math.sin(f * o.dalga[1] * PI2 + (o.dalga[2] || 0)) * o.dalga[0] * Math.min(1, f * 2.5); P.addScaledVector(B, w).addScaledVector(N, Math.cos(f * o.dalga[1] * PI2 + (o.dalga[2] || 0)) * o.dalga[0] * 0.35 * Math.min(1, f * 2.5)); }
      if (o.bukle) { const a = f * o.bukle[1] * PI2 + (o.bukle[2] || 0), r = o.bukle[0] * Math.min(1, f * 3 + 0.15) * (1 - 0.25 * f); P.addScaledVector(B, Math.cos(a) * r).addScaledVector(N, Math.sin(a) * r + r * 0.6); }
      Q.push({ P: P.clone(), N: N.clone(), f });
    }
    for (let i = 0; i < n; i++) {
      const { P, N: N0, f } = Q[i]; T.subVectors(Q[Math.min(n - 1, i + 1)].P, Q[Math.max(0, i - 1)].P).normalize(); B.crossVectors(T, N0).normalize(); N.crossVectors(B, T).normalize();
      if (o.burk) { const a = o.burk * f; const b2 = B.clone().multiplyScalar(Math.cos(a)).addScaledVector(N, Math.sin(a)); N.crossVectors(b2, T).normalize(); B.copy(b2); }
      const w = en * (f < 0.35 ? kar(kok, 1, yum(0, 0.35, f)) : kar(1, uc, Math.pow((f - 0.35) / 0.65, o.incel ?? 1.5))) * 0.5, k = kal * (f < 0.35 ? 1 : kar(1, 0.25, (f - 0.35) / 0.65)); c.copy(c0).lerp(c1, f);
      for (let j = 0; j <= m; j++) { const u = j / m * 2 - 1, q = Math.sqrt(Math.max(0, 1 - u * u * 0.92)); h.P.push(P.x + B.x * u * w + N.x * q * k, P.y + B.y * u * w + N.y * q * k, P.z + B.z * u * w + N.z * q * k);
        const a = u * 0.95, x = B.x * Math.sin(a) + N.x * Math.cos(a), y = B.y * Math.sin(a) + N.y * Math.cos(a), z = B.z * Math.sin(a) + N.z * Math.cos(a); h.N.push(x, y, z); h.T.push(T.x, T.y, T.z); h.U.push(uk * 8 + (u + 1) * 0.5 * Math.max(0.25, en * 9), f + (o.uclu === false ? -10 : 0));
        const g = ton * (0.78 + 0.22 * q) * (0.80 + 0.20 * Math.min(1, f * 4)); h.C.push(c.r * g, c.g * g, c.b * g); }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = bas + i * (m + 1) + j, b = a + 1, d = a + m + 1, e = d + 1; h.I.push(a, b, d, b, e, d); }
    h.n += n * (m + 1); return h;
  }
  // Kafa derisini örten saç tabanı: saç çizgisinde tel tel biter (altından deri görünür), üstündeki tutamlara zemin olur
  function sacTaban(h, o) {
    const nu = adet(56, 44, 32), nv = adet(16, 13, 10), c = new C3(o.renk), kat = o.kat ?? 0.012, bas = h.n, ciz = o.cizgi || sacCizgi, P = new V3(), Q = new V3(), N = new V3();
    for (let j = 0; j < nv; j++) for (let i = 0; i <= nu; i++) {
      const az = i / nu * PI2 - PI, e0 = ciz(az), v = j / (nv - 1), el = kar(e0, PI / 2 - 0.002, v); P.copy(ustNokta(az, el, kat * yum(0, 0.16, v) + 0.0015)); Q.copy(ustNokta(az, el + 0.02, kat)).sub(P).normalize();
      N.set((P.x - KS[0][0]) / KS[1][0] ** 2, (P.y - KS[0][1]) / KS[1][1] ** 2, (P.z - KS[0][2]) / KS[1][2] ** 2).normalize(); h.P.push(P.x, P.y, P.z); h.N.push(N.x, N.y, N.z); h.T.push(-Q.x, -Q.y, -Q.z); h.U.push(i / nu * 26, v < 0.12 ? 1 - v * 3.2 : 0.4); const g = 0.86 + 0.14 * v; h.C.push(c.r * g, c.g * g, c.b * g);
    }
    for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu; i++) { const a = bas + j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; h.I.push(a, d, b, b, d, e); }
    h.n += nv * (nu + 1); return h;
  }
  // Örgü: üç tutamın dolandığı gerçek örgü (yol boyunca), lastik altında püskül
  function orgu(h, o) {
    const { yol, r = 0.04, tur = 5, renk, renk2 } = o, egri = new THREE.CatmullRomCurve3(yol.map(a => new V3(...a))), n = Math.round(tur * adet(13, 11, 8)), L = egri.getLength(), A = new V3(0, 0, 1);
    for (let k = 0; k < 3; k++) { const pts = [], nr = []; for (let i = 0; i < n; i++) { const f = i / (n - 1), P = egri.getPointAt(f), T = egri.getTangentAt(f), B = new V3().crossVectors(T, o.on ? new V3(...o.on) : A).normalize(), N = new V3().crossVectors(B, T).normalize(), a = f * tur * PI2 + k * PI2 / 3, R = r * kar(1, o.ince ?? 0.7, f), x = Math.sin(a) * R * 0.72, z = Math.sin(a * 2) * R * 0.34; pts.push(P.addScaledVector(B, x).addScaledVector(N, z)); nr.push(N.clone().multiplyScalar(0.8).addScaledVector(B, Math.sin(a) * 0.6).normalize()); }
      for (const yan of [1, -1]) tel(h, { yol: pts, nr: nr.map(q => q.clone().multiplyScalar(yan)), en: r * 1.45, kal: r * 0.55, uc: o.ince ?? 0.7, dip: 1, incel: 1, dilim: 5, renk: k === 1 ? renk2 ?? renk : renk, uclu: false, uk: k * 0.31 }); }
    const u = egri.getPointAt(1), t = egri.getTangentAt(1); for (let i = 0; i < 9; i++) { const a = i / 9 * PI2; tel(h, { kok: u.clone().add(new V3(Math.cos(a) * r * 0.25, 0, Math.sin(a) * r * 0.25)), serbest: true, yon: [t.x + Math.cos(a) * 0.35, t.y, t.z + Math.sin(a) * 0.35], boy: o.puskul ?? 0.1, en: r * 0.95, kal: r * 0.35, adim: 5, dilim: 3, yer: 1, renk: i % 2 ? renk : renk2 ?? renk }); }
    return { uc: u, L };
  }

  // ------------------------------------------------------------------ EL: avuç + eklemli parmaklar (dirsek uzayı; parmaklar -y)
  // kapali: hafif bükük, tutan el; değilse açık el
  function el(R, s, kapali) {
    const h = yeniAg(), ten = new C3(R.ten), sic = new C3(R.tenGolge), al = new C3(R.yanak), c = new C3(), seg = adet(10, 8, 6), W = 0;
    const boya = (g = 0) => (a, t, P) => c.copy(ten).lerp(sic, 0.10 + g * 0.25).lerp(al, 0.10 + 0.12 * yum(0.7, 1, t));
    // avuç: iç yüzü gövdeye (−s·x), başparmak öne (−z)
    agEkle(h, boru({ kesit: [[-0.188, 0, 0, 0.031, 0.036, 0.036], [-0.206, 0, 0, 0.029, 0.037, 0.036, 2.2], [-0.232, 0, -0.002, 0.029, 0.045, 0.042, 2.5], [-0.262, 0, -0.001, 0.026, 0.047, 0.046, 2.7], [-0.283, 0, 0, 0.021, 0.044, 0.044, 2.7], [-0.294, 0, 0, 0.010, 0.036, 0.036, 2.4], [-0.297, 0, 0, 0.001, 0.02, 0.02]], seg: adet(18, 14, 10), hal: adet(13, 10, 8), renk: boya(), tur: "deri" }));
    const parmak = (x, y, z, boy, r, acar, buk1, buk2, donY = 0) => {
      const g = yeniAg(), n = adet(9, 7, 5), pts = [], L = [0, 0.44, 0.76, 1].map(q => q * boy), aci = [buk1 * 0.35, buk1, buk1 + buk2], kes = [];
      // eğri yol: üç boğum
      let px = 0, py = 0; const yol = []; for (let i = 0; i <= n; i++) { const f = i / n, a = f < 0.44 ? kar(aci[0], aci[1], yum(0.2, 0.5, f)) : kar(aci[1], aci[2], yum(0.5, 0.8, f)); yol.push([px, py, a]); px += Math.sin(a) * boy / n; py -= Math.cos(a) * boy / n; }
      for (let i = 0; i <= n; i++) { const f = i / n, [qx, qy, a] = yol[i], kap = i === n ? 0.05 : f > 0.86 ? 0.8 : 1, rr = r * (1.06 - 0.24 * f + 0.07 * can(f - 0.46, 0.07) + 0.05 * can(f - 0.77, 0.06)) * kap;
        for (let k = 0; k < seg; k++) { const b = k / seg * PI2, u = Math.cos(b) * rr, w = Math.sin(b) * rr; g.P.push(qx + u * Math.cos(a), qy + u * Math.sin(a), w); g.U.push(0, 0);
          c.copy(ten).lerp(sic, 0.12 + 0.22 * (can(f - 0.46, 0.05) + can(f - 0.77, 0.05)) * (u < 0 ? 1 : 0.3)).lerp(al, 0.10 + 0.16 * yum(0.7, 1, f)); if (f > 0.82 && u < -rr * 0.35 && Math.abs(w) < rr * 0.8) c.lerp(_c.set(0xffe3da), 0.45); g.C.push(c.r, c.g, c.b); } }
      g.N = Array.from(izgaraNormal(g.P, seg, n + 1, true, false)); izgaraDizin(g.I, seg, n + 1, true, false); g.n = seg * (n + 1);
      { const o = seg * 2 * 3; if (g.N[o] * (g.P[o] - yol[2][0]) < 0) { g.N = g.N.map(v => -v); for (let i = 0; i < g.I.length; i += 3) { const t = g.I[i + 1]; g.I[i + 1] = g.I[i + 2]; g.I[i + 2] = t; } } }
      if (s > 0) { for (let i = 0; i < g.P.length; i += 3) { g.P[i] *= -1; g.N[i] *= -1; } for (let i = 0; i < g.I.length; i += 3) { const t = g.I[i + 1]; g.I[i + 1] = g.I[i + 2]; g.I[i + 2] = t; } }
      tasi(g, x, y, z, acar, donY, 0); agEkle(h, g);
    };      // yerel +x: avuç içine bükülür (solda +x gövde tarafı)
    const P4 = [[-0.0335, 0.066, 0.0125, 1], [-0.0115, 0.074, 0.0130, 0.35], [0.0110, 0.069, 0.0125, -0.35], [0.0325, 0.054, 0.0112, -1]];
    P4.forEach(([z, b, r, a], i) => parmak(0, -0.281 + (i === 3 ? 0.006 : i === 1 ? -0.003 : 0), z, b, r, a * (kapali ? 0.03 : 0.16), kapali ? 0.62 + i * 0.05 : 0.06, kapali ? 0.55 : 0.10));
    parmak(-s * 0.010, -0.222, -0.036, 0.066, 0.0145, kapali ? 0.62 : 0.85, kapali ? 0.35 : 0.1, 0.25, kapali ? -s * -0.5 : 0);
    h.Y.length = 0; return h;
  }

  // ------------------------------------------------------------------ MALZEMELER
  const bas3 = "#include <common>";
  function cilt() {      // cilt: ince gözenek, yağlı bölgeler, gölge sınırında kızıl geçiş (ışık geçirgenliği)
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, metalness: 0, envMapIntensity: 0.5 });
    m.onBeforeCompile = s => {
      s.uniforms.yzDoku = { value: yuzeyDoku }; s.uniforms.yzKalite = grafikDuzeyi;
      s.vertexShader = s.vertexShader.replace(bas3, bas3 + "\nvarying vec3 vCP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCP = position;");
      s.fragmentShader = s.fragmentShader.replace(bas3, bas3 + "\nvarying vec3 vCP; uniform sampler2D yzDoku; uniform float yzKalite; float cYuk;")
        .replace("#include <color_fragment>", `#include <color_fragment>
          cYuk = 0.0; vec3 cD = vec3(0.0);
          if (yzKalite < 1.5) { cD = texture2D(yzDoku, vec2(vCP.x + vCP.z * 0.7, vCP.y) * 2.3).rgb - 0.5; float yk = smoothstep(4.0, 1.2, vViewPosition.z); cYuk = (texture2D(yzDoku, vec2(vCP.x + vCP.z * 0.7, vCP.y) * 5.5).g - 0.5) * yk; diffuseColor.rgb *= 1.0 + cD.r * vec3(0.05, 0.10, 0.10) + cYuk * 0.05; }`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + cD.r * 0.16 + cYuk * 0.12, 0.2, 1.0);")
        .replace("#include <opaque_fragment>", `
          #if NUM_DIR_LIGHTS > 0
          if (yzKalite < 1.5) {
            float nl = dot(normal, directionalLights[0].direction), ak = smoothstep(-0.42, 0.08, nl) * (1.0 - smoothstep(0.05, 0.55, nl));
            outgoingLight += diffuseColor.rgb * directionalLights[0].color * ak * vec3(0.105, 0.034, 0.020);
            float kn = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0); outgoingLight += diffuseColor.rgb * vec3(1.0, 0.72, 0.62) * kn * kn * kn * 0.22 * smoothstep(-0.5, 0.6, normal.y);
          }
          #endif
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => "cilt61"; return m;
  }
  function giysi(ek = {}) { const m = yuzeyli(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, sheen: 0.24, sheenRoughness: 0.6, sheenColor: new C3(0xffffff), envMapIntensity: 0.42, ...ek })); return m; }
  const sacAlfa = `
    vec2 su = vUv2; float ucu = clamp(su.y, 0.0, 1.0); vec3 sD = texture2D(yzDoku, vec2(su.x * 0.42, su.y * 0.16 + su.x * 0.013)).rgb, sE = texture2D(yzDoku, vec2(su.x * 1.35, su.y * 0.10)).rgb;
    float tl = sD.b * 0.55 + sE.b * 0.45;`;
  function sacMal(ek = {}) {      // saç: tel dokusu, uçlarda seyrelme, tel boyunca iki katlı parıltı
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0, envMapIntensity: 0.46, side: THREE.DoubleSide, ...ek });
    m.onBeforeCompile = s => {
      s.uniforms.yzDoku = { value: yuzeyDoku }; s.uniforms.yzKalite = grafikDuzeyi;
      s.vertexShader = s.vertexShader.replace(bas3, bas3 + "\nattribute vec3 tel; varying vec2 vUv2; varying vec3 vTel;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvUv2 = uv; vTel = normalize(normalMatrix * tel);");
      s.fragmentShader = s.fragmentShader.replace(bas3, bas3 + "\nvarying vec2 vUv2; varying vec3 vTel; uniform sampler2D yzDoku; uniform float yzKalite; float sTl;")
        .replace("#include <color_fragment>", `#include <color_fragment>${sacAlfa}
          sTl = (tl - 0.5) * 0.55; diffuseColor.rgb *= 1.0 + sTl * 1.15; diffuseColor.a = 1.0;`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor - sTl * 0.35, 0.3, 1.0);")
        .replace("#include <opaque_fragment>", `
          #if NUM_DIR_LIGHTS > 0
          { vec3 L = directionalLights[0].direction, Vv = normalize(vViewPosition), H = normalize(L + Vv), Tn = normalize(vTel + normal * (sTl * 0.55 - 0.08)), T2 = normalize(vTel + normal * (sTl * 0.7 + 0.16));
            float a = dot(Tn, H), b = dot(T2, H), dn = smoothstep(-0.35, 0.55, dot(normal, L));
            float p1 = pow(max(0.0, 1.0 - a * a), 58.0), p2 = pow(max(0.0, 1.0 - b * b), 13.0);
            outgoingLight += directionalLights[0].color * dn * (p1 * (vec3(0.045) + diffuseColor.rgb * 0.16) + p2 * diffuseColor.rgb * 0.13) * (0.55 + tlP(sTl)); }
          #endif
          #include <opaque_fragment>`).replace("void main() {", "float tlP(float t) { return clamp(0.5 + t * 1.6, 0.0, 1.4); }\nvoid main() {");
    };
    m.customProgramCacheKey = () => "sac65"; return m;
  }
  const gozMal = doku => new THREE.MeshPhysicalMaterial({ map: doku, vertexColors: true, roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.75 });

  // ------------------------------------------------------------------ GİYSİ BASKISI: gövde dokusu (metre başına sabit piksel, önü ortada)
  function baski(en, boy, ciz) { const k = adet(720, 560, 360), c = document.createElement("canvas"); c.width = Math.round(en * k); c.height = Math.round(boy * k); const x = c.getContext("2d"); x.scale(k, k); ciz(x, en, boy); const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; d.flipY = false; d.wrapS = THREE.RepeatWrapping; return d; }

  return { yonDuzelt, yum, kar, can, rast, adet, yeniAg, agEkle, geoYap, boru, kubbe, tasi, agirlikYaz, izgaraNormal, izgaraDizin, yuzKod, onZ, kafa, kaslar, kirpikler, ciller, gozYuvar, gozDoku, agizIc, tel, telYolu, ustNokta, sacCizgi, sacTaban, orgu, dok, tara, el, cilt, giysi, sacMal, gozMal, baski, GX, GY, AY, KS };
}
