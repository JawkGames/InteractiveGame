// Interactive Game — çocuk karakterler (v6.1, oranlar v6.4: gerçekçi gövde, yüz ve saç; çocuklara uygun)
// Her çocuk karakterler/ klasöründe bir dosyadır (tanım). Bu dosya iskeleti, bedeni, giysi kalıplarını ve yüzü kurar (araçlar: insan.js);
// tanım renkleri, giysi türünü ve kumaşını, baskısını, saçını (sac) ve eklerini (ekle) verir.
// İskelet bütün oyunlarla aynıdır (aynı eklem yerleri). Kol, bacak ve giysi tek parçadır; eklemde kemik ağırlığıyla bükülür.
// Önü -z. Boy ≈ 2.0, kalça yüksekliği KALCA_Y (0.84). Bas uzayı BAS_OLCEK ile küçülür: saç / şapka / gözlük eski kafa ölçüleriyle yazılır.
import insanKur, { KEMIK, KALCA, GOVDE, BAS, OMUZ_L, OMUZ_R, DIR_L, DIR_R, KAL_L, KAL_R, DIZ_L, DIZ_R, ARA_L, ARA_R } from "./insan.js";

const BAS_Y = 0.898, BAS_OLCEK = 1.15, OMUZ_X = 0.240;

// Yüz profilleri: göz (en, üst, alt, eğim, tepe), kaş, burun, ağız. "kivrim" 0 = tek kapak.
const YUZ_PROFIL = {
  poncik: { gozEn: 0.060, gozUst: 0.043, gozAlt: 0.026, gozEgim: 0.03, burun: 0.94, burunBoy: 0.92, yanak: 0.9, al: 0.72, agizEn: 0.064, agizAc: 0.026, gulus: 0.020, kasKal: 0.0105 },
  zipir:  { gozEn: 0.059, gozUst: 0.041, gozAlt: 0.026, gozEgim: 0.02, burun: 1.06, burunBoy: 1.04, yanak: 0.5, al: 0.55, agizEn: 0.068, agizAc: 0.026, gulus: 0.020, kasKal: 0.0135 },
  elif:   { gozEn: 0.061, gozUst: 0.038, gozAlt: 0.022, gozEgim: 0.09, burun: 0.96, burunBoy: 0.96, yanak: 0.6, al: 0.55, agizEn: 0.062, agizAc: 0.018, gulus: 0.019, kasKal: 0.0112 },
  can:    { gozEn: 0.060, gozUst: 0.031, gozAlt: 0.019, gozEgim: 0.13, kivrim: 0.35, burun: 1.0, burunBoy: 0.86, yanak: 0.5, al: 0.45, agizEn: 0.066, agizAc: 0.021, gulus: 0.021, gulusEgim: -0.004, kasKal: 0.0140 },
  defne:  { gozEn: 0.061, gozUst: 0.043, gozAlt: 0.025, gozEgim: 0.06, burun: 1.22, burunBoy: 0.94, yanak: 0.7, al: 0.5, agizEn: 0.066, agizAc: 0.027, gulus: 0.020, dudakUst: 0.0145, dudakAlt: 0.0200, kasKal: 0.0112 },
  mert:   { gozEn: 0.057, gozUst: 0.039, gozAlt: 0.024, gozEgim: 0.02, burun: 0.95, burunBoy: 0.98, yanak: 0.6, al: 0.62, agizEn: 0.058, agizAc: 0.013, gulus: 0.017, kasKal: 0.0120 },
  zeynep: { gozEn: 0.061, gozUst: 0.036, gozAlt: 0.022, gozEgim: 0.11, burun: 0.96, burunBoy: 0.95, yanak: 0.6, al: 0.5, agizEn: 0.061, agizAc: 0.019, gulus: 0.020, kasKal: 0.0118 },
  emir:   { gozEn: 0.058, gozUst: 0.040, gozAlt: 0.025, gozEgim: 0.03, burun: 1.02, burunBoy: 1.0, yanak: 0.7, al: 0.66, agizEn: 0.066, agizAc: 0.024, gulus: 0.020, kasKal: 0.0130 },
  ada:    { gozEn: 0.060, gozUst: 0.043, gozAlt: 0.026, gozEgim: 0.04, burun: 0.88, burunBoy: 0.90, yanak: 0.9, al: 0.74, agizEn: 0.058, agizAc: 0.016, gulus: 0.017, kasKal: 0.0100 },
  kerem:  { gozEn: 0.060, gozUst: 0.037, gozAlt: 0.023, gozEgim: 0.07, burun: 1.2, burunBoy: 0.98, yanak: 0.3, al: 0.4, cene: 0.4, agizEn: 0.068, agizAc: 0.024, gulus: 0.020, dudakUst: 0.0145, dudakAlt: 0.0195, kasKal: 0.0140 },
  lina:   { gozEn: 0.060, gozUst: 0.031, gozAlt: 0.020, gozEgim: 0.12, kivrim: 0.25, burun: 0.90, burunBoy: 0.84, yanak: 1.0, al: 0.74, agizEn: 0.054, agizAc: 0.014, gulus: 0.016, kasKal: 0.0100 },
  ali:    { gozEn: 0.059, gozUst: 0.040, gozAlt: 0.025, gozEgim: 0.05, burun: 1.0, burunBoy: 0.98, yanak: 0.7, al: 0.58, agizEn: 0.064, agizAc: 0.023, gulus: 0.019, kasKal: 0.0130 }
};

// Beden kesitleri (govde uzayı): y → [rx, rz ön, rz arka, üs]
const BEDEN = [
  [0.640, 0.060, 0.058, 0.060, 2], [0.590, 0.063, 0.060, 0.064, 2], [0.562, 0.077, 0.066, 0.078, 2], [0.540, 0.118, 0.076, 0.092, 2], [0.520, 0.156, 0.084, 0.102, 2], [0.500, 0.184, 0.092, 0.109, 2.05], [0.478, 0.202, 0.102, 0.117, 2.1],
  [0.440, 0.205, 0.118, 0.129, 2.2], [0.370, 0.199, 0.134, 0.136, 2.25], [0.300, 0.195, 0.143, 0.136, 2.25], [0.225, 0.192, 0.148, 0.134, 2.2], [0.155, 0.194, 0.149, 0.136, 2.2], [0.080, 0.204, 0.150, 0.152, 2.2],
  [0.000, 0.219, 0.150, 0.170, 2.2], [-0.080, 0.214, 0.140, 0.170, 2.2], [-0.130, 0.190, 0.115, 0.145, 2.2]
];
function bedenHam(y) {
  const n = BEDEN.length; let i = 0; while (i < n - 2 && BEDEN[i + 1][0] > y) i++;
  const a = BEDEN[i], b = BEDEN[i + 1], t = Math.min(1, Math.max(0, (a[0] - y) / (a[0] - b[0]))), k = t * t * (3 - 2 * t) * 0.35 + t * 0.65; return [1, 2, 3, 4].map(q => a[q] + (b[q] - a[q]) * k);
}

export default function cocukKit(T) {
  const { THREE, p, birlestir, kure, sil, koni, kapsul, simit, yKutu, PI } = T;
  const I = insanKur({ THREE, PI, ayrinti: T.ayrinti, yuzeyli: T.yuzeyli, yuzeyDoku: T.yuzeyDoku, grafikDuzeyi: T.grafikDuzeyi });
  const { yum, kar, can, boru, yeniAg, agEkle, geoYap, adet } = I, PI2 = PI * 2, V3 = THREE.Vector3, C3 = THREE.Color;
  const M = { ten: I.cilt(), dokuma: I.giysi(), etek: I.giysi({ side: THREE.DoubleSide }), sac: I.sacMal(), kil: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, envMapIntensity: 0.25, side: THREE.DoubleSide }), kumas: T.mKumas, goz: T.mGoz, plastik: T.mPlastik, metal: T.mMetal, parlak: T.mParlak || T.mGoz };
  let camM = null; const camMal = () => camM ||= new THREE.MeshPhysicalMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false });      // gözlük camı
  const gc = {};
  const yarimKure = (seg = 22) => gc["y" + seg] || (gc["y" + seg] = new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.5)), 0, PI * 2, 0, PI / 2));
  const lathe = (noktalar, seg = 28) => new THREE.LatheGeometry(noktalar.map(a => new THREE.Vector2(a[0], a[1])), seg);

  // Göz kırpma: kapak ve kirpik ağlarının "kapalı" şekline geçiş
  function gozKirp(K, t) {
    if (!K.kapaklar) return;
    const faz = (t + K.kirpFaz) % K.kirpSure, k = 1 - Math.min(1, Math.abs(faz - 0.098) * 10.2);
    for (const m of K.kapaklar) m.morphTargetInfluences[0] = k;
  }

  // olcu: yetişkin / iri beden oranları (oyuncu çocuklarda boş): omuz, kalca (eklem x), govde, kol, bacak (kalınlık katı), bas (kafa ölçeği)
  function iskelet(tip, olcu = {}) {
    const OX = olcu.omuz ?? OMUZ_X, LX = olcu.kalca ?? 0.14, BO = olcu.bas ?? BAS_OLCEK;
    const kok = new THREE.Group(), kalca = new THREE.Group(), govde = new THREE.Group(), bas = new THREE.Group();
    kalca.position.y = T.KALCA_Y; bas.position.y = BAS_Y; bas.scale.setScalar(BO); kok.add(kalca); kalca.add(govde); govde.add(bas);
    const K = { tip, olcu, kok, kalca, govde, bas, anahtar: null, orguler: [], kep: null, cocuk: null };
    for (const s of [-1, 1]) {
      const omuz = new THREE.Group(); omuz.position.set(s * OX, 0.47, 0); govde.add(omuz);
      const dirsek = new THREE.Group(); dirsek.position.set(0, -0.3, 0); omuz.add(dirsek);
      const ara = new THREE.Group(); ara.position.copy(omuz.position); govde.add(ara); K[s < 0 ? "solAra" : "sagAra"] = ara;
      ara.updateMatrix = function () { this.position.copy(omuz.position); this.quaternion.identity().slerp(omuz.quaternion, 0.5); this.scale.setScalar(1).lerp(omuz.scale, 0.5); THREE.Object3D.prototype.updateMatrix.call(this); };
      const ust = new THREE.Group(); ust.position.set(s * LX, 0, 0); kalca.add(ust);
      const diz = new THREE.Group(); diz.position.set(0, -0.4, 0); ust.add(diz);
      if (s < 0) Object.assign(K, { solOmuz: omuz, solDirsek: dirsek, solKalca: ust, solDiz: diz });
      else Object.assign(K, { sagOmuz: omuz, sagDirsek: dirsek, sagKalca: ust, sagDiz: diz });
    }
    // Deri kemikleri = eklemler. Dinlenme duruşu burada sabittir; çocuk oyunda hangi pozdayken giydirilirse giydirilsin doğru bağlanır.
    const ky = T.KALCA_Y, yer = [[0, ky], [0, ky], [0, ky + BAS_Y], [-OX, ky + 0.47], [OX, ky + 0.47], [-OX, ky + 0.17], [OX, ky + 0.17], [-LX, ky], [LX, ky], [-LX, ky - 0.4], [LX, ky - 0.4], [-OX, ky + 0.47], [OX, ky + 0.47]];
    K.kemikler = KEMIK.map(a => K[a]);
    K.ters = yer.map(([x, y], i) => { const m = new THREE.Matrix4(); if (i === BAS) m.makeScale(BO, BO, BO); return m.setPosition(x, y, 0).invert(); });
    return K;
  }

  function soy(K) {
    const l = []; K.kok.traverse(o => { if (o.userData && o.userData.cocuk) l.push(o); });
    for (const o of l) { o.removeFromParent(); o.geometry?.dispose?.(); if (o.userData.ozelMal) { o.material.map?.dispose(); o.material.dispose(); } }
    K.iskeletVeri?.dispose(); K.iskeletVeri = null;
    K.orguler.length = 0; K.kep = null; K.anahtar = null; K.kapaklar = null;
  }

  function giydir(K, tanim) {
    soy(K); K.eller = [];
    const R = Object.assign({}, VARSAYILAN, tanim.renk || {}), kiz = tanim.cinsiyet === "kiz";
    const YP = Object.assign({}, YUZ_PROFIL[tanim.id] || YUZ_PROFIL.poncik, tanim.yuz || {});
    K.cocuk = tanim; K.cinsiyet = tanim.cinsiyet; K.ad = tanim.ad;
    const isk = K.iskeletVeri = new THREE.Skeleton(K.kemikler, K.ters);
    const tak = (geo, mal, ebeveyn, golge = true) => { const a = new THREE.Mesh(geo, mal); a.castShadow = golge; a.receiveShadow = true; a.userData.cocuk = true; ebeveyn.add(a); return a; };
    // Bükülen ağ: köşeler kök (dinlenme) uzayında yazılır; mal ham ağ (insan.js) alır
    const deri = (h, mal, ebeveyn = K.kok) => {
      if (!h.n) return null; const g = geoYap(h), a = new THREE.SkinnedMesh(g, mal), b = new THREE.Matrix4();
      if (ebeveyn === K.govde || ebeveyn === K.kalca) { b.makeTranslation(0, T.KALCA_Y, 0); g.translate(0, -T.KALCA_Y, 0); }
      a.bind(isk, b); a.frustumCulled = false; a.castShadow = true; a.receiveShadow = true; a.userData.cocuk = true; ebeveyn.add(a); return a;
    };
    const ag = (parcalar, ebeveyn, m = M.dokuma) => {      // hazır şekillerden (p) parça: düğme, gözlük, toka…
      if (!parcalar.length) return null; if (m === M.dokuma) for (const q of parcalar) q.yuz ||= "triko";
      return tak(birlestir(parcalar), m, ebeveyn);
    };
    const hamAg = (h, ebeveyn, m = M.dokuma) => h.n ? tak(geoYap(h), m, ebeveyn) : null;
    const grup = (ebeveyn, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.cocuk = true; ebeveyn.add(g); return g; };
    const ust = tanim.ust || "tisort", alt = tanim.alt || (kiz ? "etek" : "pantolon");
    const elbise = ust === "elbise", uzunKol = ust === "uzunKol" || ust === "kazak" || ust === "kapusonlu", etekli = elbise || alt === "etek", sortlu = alt === "sort", pantolon = !etekli && !sortlu;
    const kum = Object.assign({ ust: ust === "kazak" ? "orgu" : "triko", alt: "triko" }, tanim.kumas), bol = tanim.bol ?? (ust === "kapusonlu" || ust === "kazak" ? 0.024 : uzunKol ? 0.016 : 0.012), KY = T.KALCA_Y;
    const altRenk = elbise ? R.ust : R.alt, baskiMal = (ciz, en, boy, yUst, yan = THREE.FrontSide) => { const m = I.giysi({ side: yan, map: I.baski(en, boy, (x, e, b) => { x.translate(e / 2, yUst); x.scale(1, -1); ciz(x, R, e, b); }) }); return m; };

    const OL = K.olcu || {}, OX = OL.omuz ?? OMUZ_X, LX = OL.kalca ?? 0.14, KG = OL.kol ?? 1, BG = OL.bacak ?? 1, GG = OL.govde ?? 1;
    const beden = GG === 1 ? bedenHam : y => { const q = bedenHam(y), k = kar(1 + (GG - 1) * 0.7, GG, yum(0.10, 0.34, y)); return [q[0] * k, q[1] * k, q[2] * k, q[3]]; };
    const kalin = (q, k) => { if (k !== 1) for (let i = 3; i < 6; i++) if (q[i] !== undefined) q[i] *= k; return q; };

    // ---- Gövde yüzeyi: x (sola -, sağa +), y → nokta, normal. d: kumaş üstünden yükseklik. Cep, yaka, düğme bununla oturur.
    function govYuzey(x, y, d = 0, arka = false, ek = bol) {
      const f = (X, Y) => { const [rx, ro, ra, us] = beden(Y), A = rx + ek, B = (arka ? ra : ro) + ek, k = Math.min(0.9995, Math.abs(X) / A); return (arka ? 1 : -1) * B * Math.pow(1 - Math.pow(k, us), 1 / us); };
      const z = f(x, y), e = 0.004, dx = (f(x + e, y) - f(x - e, y)) / (2 * e), dy = (f(x, y + e) - f(x, y - e)) / (2 * e), s = arka ? 1 : -1, n = new V3(-dx * s, -dy * s, s).normalize();
      return { x: x + n.x * d, y: y + n.y * d, z: z + n.z * d, n, rx: Math.atan2(n.y, Math.hypot(n.x, n.z)), ry: -Math.atan2(n.x, -n.z) };
    }
    // Yama: yüzeye dikili kumaş parçası (cep, göğüslük, pat). r: köşe yuvarlaklığı, bic(x01, y01) → kenar daralması; dikis: kenar dikişi rengi
    function yama(o) {
      const { x0, x1, y0, y1, d = 0.002, kal = 0.006, r = 0.012, renk, tur = kum.ust, arka, nx = 14, ny = 12, dikis, bic, ek = bol } = o, h = yeniAg(), c = new C3(renk), cd = dikis !== undefined ? new C3(dikis) : null, W = x1 - x0, H = y1 - y0, kd = I.yuzKod(tur);
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        let u = i / nx, v = j / ny; u = u < 0.5 ? 0.5 - 0.5 * Math.pow(1 - 2 * u, 0.7) : 0.5 + 0.5 * Math.pow(2 * u - 1, 0.7); v = v < 0.5 ? 0.5 - 0.5 * Math.pow(1 - 2 * v, 0.7) : 0.5 + 0.5 * Math.pow(2 * v - 1, 0.7);
        let X = (u - 0.5) * W, Y = (v - 0.5) * H; const qx = Math.max(0, Math.abs(X) - (W / 2 - r)), qy = Math.max(0, Math.abs(Y) - (H / 2 - r)), L = Math.hypot(qx, qy); if (qx > 0 && qy > 0 && L > r) { X -= Math.sign(X) * qx * (1 - r / L); Y -= Math.sign(Y) * qy * (1 - r / L); }
        const ke = Math.min(i, nx - i, j, ny - j), dar = bic ? bic(u, v) : 1, g = govYuzey((x0 + x1) / 2 + X * dar, (y0 + y1) / 2 + Y, ke === 0 ? d - 0.004 : d + kal * (ke === 1 ? 0.8 : 1), arka, ek);
        h.P.push(g.x, g.y, g.z); const k = cd && ke === 1 ? 1 : 0, q = k ? cd : c, a = ke === 0 ? 0.55 : 1; h.C.push(q.r * a, q.g * a, q.b * a); h.Y.push(...kd); h.U.push(0, 0);
      }
      const N = I.izgaraNormal(h.P, nx + 1, ny + 1, false, !arka); I.izgaraDizin(h.I, nx + 1, ny + 1, false, !arka); h.N = Array.from(N); h.n = (nx + 1) * (ny + 1); return h;
    }
    // Şerit: yol boyunca düz kumaş bant (askı, kemer, kurdele, kapüşon ipi). yol: [{x, y, z, n}] ya da V3 + n
    function serit(yol, en, kal, renk, tur = "triko", yuvarlak = false) {
      const egri = new THREE.CatmullRomCurve3(yol.map(q => new V3(q.x, q.y, q.z))), n = Math.max(6, yol.length * 4), h = yeniAg(), c = new C3(renk), kd = I.yuzKod(tur), TT = new V3(), B = new V3(), N = new V3(), m = yuvarlak ? 8 : 8;
      for (let i = 0; i <= n; i++) {
        const f = i / n, P = egri.getPoint(f), k = f * (yol.length - 1), a = Math.min(yol.length - 2, Math.floor(k)), n0 = yol[a].n, n1 = yol[a + 1].n; egri.getTangent(f, TT); N.copy(n0).lerp(n1, k - a); B.crossVectors(TT, N).normalize(); N.crossVectors(B, TT).normalize();
        for (let j = 0; j < m; j++) { const t = j / m * PI2, x = yuvarlak ? Math.cos(t) : Math.sign(Math.cos(t)) * Math.pow(Math.abs(Math.cos(t)), 0.35), y = yuvarlak ? Math.sin(t) : Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), 0.6), w = en / 2, q = kal / 2; h.P.push(P.x + B.x * x * w + N.x * y * q, P.y + B.y * x * w + N.y * y * q, P.z + B.z * x * w + N.z * y * q); const e = yuvarlak ? 1 : w / q; const nx = x * (yuvarlak ? 1 : 0.35), ny = y; const L = Math.hypot(nx, ny) || 1; h.N.push((B.x * nx + N.x * ny) / L, (B.y * nx + N.y * ny) / L, (B.z * nx + N.z * ny) / L); h.C.push(c.r, c.g, c.b); h.Y.push(...kd); h.U.push(0, 0); }
      }
      I.izgaraDizin(h.I, m, n + 1, true, true); h.n = m * (n + 1); return h;
    }
    // Yaka kanadı: boyundan omza yatan kumaş. a0..a1 açı (0 ön, π arka), en: açıya göre genişlik
    function yakaKanat(s, o) {
      const { a0 = 0.06, a1 = 2.9, en = () => 0.06, renk, d = 0.012, kal = 0.006, tur = "triko", yUst = 0.572 } = o, h = yeniAg(), na = adet(26, 20, 14), nv = 7, c = new C3(renk), kd = I.yuzKod(tur);
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= na; i++) {
        const u = i / na, a = kar(a0, a1, u), v = Math.min(1, j / (nv - 1)), ic = j === nv, w = en(a, u) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u * 2 - 1), o.kose ?? 7))), y = yUst - w * (0.35 * v + 0.65 * v * v) * (o.dik ?? 0.85), arka = a > PI / 2, [rx, ro, ra, us] = beden(y), A = rx + bol, B = (arka ? ra : ro) + bol, sn = Math.sin(a), cs = Math.cos(a), k = Math.pow(Math.pow(sn, us) + Math.pow(Math.abs(cs), us), -1 / us);
        const yk = d + kal * Math.sin(Math.min(1, v * 1.2) * PI * 0.5) - (ic ? kal * 1.4 : 0), X = sn * k * (A + yk), Z = -cs * k * (B + yk); h.P.push(s * X, y + yk * 0.4 - (ic ? 0.003 : 0), Z); const g = ic ? 0.6 : 0.92 + 0.08 * v; h.C.push(c.r * g, c.g * g, c.b * g); h.Y.push(...kd); h.U.push(0, 0);
      }
      const N = I.izgaraNormal(h.P, na + 1, nv + 1, false, s < 0); I.izgaraDizin(h.I, na + 1, nv + 1, false, s < 0); h.N = Array.from(N); h.n = (na + 1) * (nv + 1); return h;
    }
    const kirisik = (g, f0 = 0) => (a, t, y) => 0.6 * g * (0.55 * Math.sin(3 * a + y * 21 + f0) * Math.sin(y * 34 + a * 2) + 0.45 * Math.sin(7 * a - y * 27 + f0 * 2));
    // Beden katmanı: gövdeyi saran giysi (tişört, mont, tulum…). y0 üst, y1 alt
    const govdeAgirlik = (P, a, t) => { const y = P.y - KY, k = yum(0.10, -0.06, y); return [[GOVDE, 1 - k], [KALCA, k]]; };
    function katman(o) {
      const { y0, y1, ek = bol, renk, tur = kum.ust, agiz = 0.006, kir = 0.0022, sekil, agirlik = govdeAgirlik, hal = adet(34, 26, 16), seg = adet(44, 34, 22), uv } = o, ks = [], n = 13;
      for (let i = 0; i <= n; i++) { const y = kar(y0, y1, i / n), [rx, ro, ra, us] = beden(y), e = ek + (sekil ? sekil(y, i / n) : 0); ks.push([y + KY, 0, 0, rx + e, ro + e, ra + e, us]); }
      return boru({ kesit: ks, seg, hal, tur, renk, agiz, agirlik, uv, kivrim: (a, t, y) => kirisik(kir, o.faz || 0)(a, t, y) * yum(0.0, 0.25, t) });
    }
    const uvGov = (yU, en, boy) => (a, s, t, y) => [0.5 - (a > PI ? a - PI2 : a) / PI2, (yU - (y - KY)) / boy];

    // Gövdeye takılan ek kat (yelek, tulum, mont): katman'ın govde uzayındaki hâli
    const katGov = o => { const h = katman(o); for (let i = 1; i < h.P.length; i += 3) h.P[i] -= KY; h.S.length = h.W.length = 0; return h; };
    const B = { katGov, OX, LX, KG, BG, GG, p, kure, sil, koni, kapsul, simit, yKutu, yarimKure, lathe, PI, M, R, K, I, ag, hamAg, deri, grup, kiz, bol, KY, govYuzey, yama, serit, yakaKanat, katman, govdeAgirlik, kirisik, V3, C3, adet, yum, kar, can,
      bas: K.bas, govde: K.govde, kalca: K.kalca, yeniAg, agEkle, boru, tel: I.tel, ustNokta: I.ustNokta, sacTaban: (h, o) => I.sacTaban(h, { ...o, renk: o.duz ? o.renk : new C3(o.renk).lerp(new C3(R.sac), 0.65) }), orgu: I.orgu, dok: I.dok, sacCizgi: I.sacCizgi, onZ: I.onZ, camMal,
      sacAg: (h, ebeveyn = K.bas) => { const m = tak(geoYap(h), M.sac, ebeveyn); return m; },
      orguEkle: g => { K.orguler.push(g); return g; }, kepEkle: m => { if (m) (K.kep || (K.kep = [])).push(m); return m; } };

    // ==================== GİYSİ: GÖVDE ====================
    const govdeKumas = yeniAg(), uzuvKumas = yeniAg(), etekKumas = yeniAg(), ten = yeniAg();
    const yElbise = 0.150, yEtek = tanim.ustBoy ?? (etekli ? 0.135 : ust === "kapusonlu" ? -0.035 : 0.015), ustRenk = tanim.baski ? 0xffffff : R.ust, ustUV = tanim.baski && uvGov(0.58, 1.3, 0.62);
    const ustKat = katman({ y0: tanim.yakaY ?? 0.570, y1: yEtek, renk: ustRenk, uv: ustUV, tur: kum.ust, sekil: elbise ? (y) => -0.006 * yum(0.25, 0.14, y) : y => (ust === "kapusonlu" || ust === "kazak" ? 0.010 * can(y - yEtek - 0.05, 0.05) - 0.008 * yum(yEtek + 0.035, yEtek, y) : 0.004 * yum(0.12, yEtek, y)) + (etekli ? 0 : 0.012 * yum(0.21, 0.13, y)) });
    if (tanim.baski) { const m = baskiMal(tanim.baski, 1.3, 0.62, 0.58); deri(ustKat, m, K.govde).userData.ozelMal = true; } else agEkle(govdeKumas, ustKat);
    if (tanim.yaka !== "yok") { const h = [], n = 24; for (let i = 0; i <= n; i++) { const a = i / n * PI2, [rx, ro, ra] = beden(0.568), A = rx + bol + 0.001, sn = Math.sin(a), cs = -Math.cos(a); h.push({ x: sn * A, y: 0.568 - (cs < 0 ? 0.010 * -cs : -0.004 * cs), z: cs * ((cs < 0 ? ro : ra) + bol + 0.001), n: new V3(sn, 0.35, cs).normalize() }); }
      const q = serit(h, uzunKol ? 0.030 : 0.022, 0.012, R.yaka, "triko"); tasiKok(q); agirlikHepsi(q, GOVDE); agEkle(govdeKumas, q); }
    function tasiKok(q) { for (let i = 1; i < q.P.length; i += 3) q.P[i] += KY; }
    function agirlikHepsi(q, k) { for (let i = 0; i < q.n; i++) I.agirlikYaz(q, [[k, 1]]); }
    if (ust === "kazak" || ust === "kapusonlu") agEkle(govdeKumas, katman({ y0: yEtek + 0.045, y1: yEtek - 0.006, ek: bol + 0.001, renk: R.ust2, tur: "orgu", kir: 0.0008, hal: 8 }));

    // ---- Etek: kalçadan açılan kloş; kenarı bacaklarla birlikte sallanır
    if (etekli) {
      const y0 = elbise ? 0.165 : 0.150, y1 = tanim.etekY ?? -0.225, pli = tanim.pli ?? 9, renk = tanim.etekBaski ? 0xffffff : altRenk, boy = y0 - y1;
      // önü bacakla kalkar, arkası sarkık kalır
      const etekAgr = (P, u) => { const k = u * kar(0.68, 0.34, yum(-0.06, 0.16, P.z)), s = yum(-0.10, 0.10, P.x); return [[KALCA, 1 - k], [KAL_L, k * (1 - s)], [KAL_R, k * s]]; };
      const etek = boru({ kesit: [[y0 + KY, 0, 0, 0.199 + 0.012, 0.147 + 0.012, 0.137 + 0.012, 2.2], [y0 - 0.05 + KY, 0, 0, 0.226, 0.172, 0.172, 2.15], [y0 - 0.14 + KY, 0, 0, 0.268, 0.222, 0.232, 2.05], [y0 - 0.26 + KY, 0, 0, 0.310, 0.272, 0.284], [y1 + KY, 0, 0, 0.346, 0.312, 0.326]], seg: adet(84, 64, 40), hal: adet(22, 17, 11), tur: kum.alt, renk, agiz: 0.006,
        kivrim: (a, t) => (0.026 * t * t + 0.003 * t) * (Math.cos(pli * a) + 0.35 * Math.cos(pli * 2 * a + 0.6) + 0.3 * Math.sin(5 * a + 1)), uv: (a, s, t, y) => [0.5 - (a > PI ? a - PI2 : a) / PI2, (y0 - (y - KY)) / boy],
        agirlik: P => etekAgr(P, yum(-0.12, 0.78, (y0 - (P.y - KY)) / boy)) });
      if (tanim.etekBaski) deri(etek, baskiMal(tanim.etekBaski, 2.0, boy, y0, THREE.DoubleSide), K.kalca).userData.ozelMal = true; else agEkle(etekKumas, etek);
      if (R.etekSus) agEkle(etekKumas, boru({ kesit: [[y1 + 0.020 + KY, 0, 0, 0.346, 0.312, 0.326], [y1 + KY, 0, 0, 0.353, 0.319, 0.333], [y1 - 0.020 + KY, 0, 0, 0.363, 0.329, 0.343]], seg: adet(84, 64, 40), hal: 5, tur: "triko", renk: R.etekSus, agiz: 0.004, kivrim: (a, t) => 0.028 * (Math.cos(pli * a) + 0.35 * Math.cos(pli * 2 * a + 0.6) + 0.3 * Math.sin(5 * a + 1)) + 0.009 * yum(0.2, 1, t) * Math.cos(38 * a), agirlik: P => etekAgr(P, 1) }));
      // içlik: etek kalkınca bacak üstü boş görünmesin
      agEkle(uzuvKumas, boru({ kesit: [[0.12 + KY, 0, 0, 0.198, 0.146, 0.145, 2.2], [KY, 0, 0, 0.215, 0.150, 0.168, 2.2], [-0.09 + KY, 0, 0, 0.19, 0.125, 0.145, 2.2], [-0.125 + KY, 0, 0, 0.05, 0.04, 0.05]], seg: 24, hal: 9, renk: R.tayt || 0xffffff, tur: "triko", agirlik: P => [[KALCA, 1]] }));
      if (R.kemer !== undefined && !tanim.kemersiz) agEkle(uzuvKumas, boru({ kesit: [[y0 + 0.022 + KY, 0, 0, 0.214, 0.162, 0.151, 2.2], [y0 + KY, 0, 0, 0.217, 0.165, 0.155, 2.2], [y0 - 0.020 + KY, 0, 0, 0.221, 0.170, 0.163, 2.2]], seg: adet(44, 34, 22), hal: 5, renk: R.kemer, tur: "triko", agiz: 0.005, agirlik: () => [[GOVDE, 1]] }));
    } else {
      // ---- Pantolon / şort: leğen + iki bacak (tek kumaş gibi bükülür), fermuar patı ve cep dikişi
      agEkle(uzuvKumas, boru({ kesit: [[0.150 + KY, 0, 0, 0.206, 0.154, 0.143, 2.2], [0.06 + KY, 0, 0, 0.217, 0.160, 0.166, 2.2], [0.0 + KY, 0, 0, 0.224, 0.152, 0.172, 2.2], [-0.045 + KY, 0, 0, 0.170, 0.128, 0.150, 2.1], [-0.085 + KY, 0, 0.004, 0.085, 0.092, 0.112], [-0.112 + KY, 0, 0.004, 0.03, 0.05, 0.06], [-0.118 + KY, 0, 0.004, 0.004, 0.004, 0.004]].map(q => kalin(q, kar(1, GG, 0.7))), seg: adet(40, 30, 20), hal: adet(18, 14, 10), renk: altRenk, tur: kum.alt, kivrim: kirisik(0.002), agirlik: P => { const k = yum(0.02, 0.14, P.y - KY); return [[KALCA, 1 - k], [GOVDE, k]]; } }));
      if (!tanim.kemersiz) agEkle(uzuvKumas, boru({ kesit: [[0.158 + KY, 0, 0, 0.208, 0.156, 0.145, 2.2], [0.135 + KY, 0, 0, 0.211, 0.159, 0.149, 2.2], [0.112 + KY, 0, 0, 0.215, 0.162, 0.156, 2.2]].map(q => kalin(q, kar(1, GG, 0.7))), seg: adet(40, 30, 20), hal: 5, renk: R.kemer, tur: kum.alt, agiz: 0.004, agirlik: () => [[GOVDE, 0.7], [KALCA, 0.3]] }));
    }

    // ==================== KOLLAR ====================
    const kolKesit = [[0, 0.0535, 0.0545], [-0.06, 0.051, 0.052], [-0.14, 0.0455, 0.047], [-0.22, 0.0415, 0.043], [-0.285, 0.0395, 0.041], [-0.325, 0.0395, 0.041], [-0.375, 0.0410, 0.043], [-0.43, 0.037, 0.040], [-0.475, 0.0325, 0.037], [-0.492, 0.0312, 0.0362]];
    // Omuz başı: gövdenin omuz çizgisine teğet inen, içe yatık kubbe (kol takma durmasın)
    const omuzBasi = (ic, rx, rz, y = -0.060, boy = 0.085, n = 7) => Array.from({ length: n }, (_, i) => { const a = i / n * PI / 2, c = Math.cos(a), q = Math.sin(a); return [y + boy * c, ic * (0.013 + 0.055 * c), 0, Math.max(0.0004, rx * q), Math.max(0.0004, rz * q)]; });
    for (const s of [-1, 1]) {
      const ar = s < 0 ? ARA_L : ARA_R, om = s < 0 ? OMUZ_L : OMUZ_R, di = s < 0 ? DIR_L : DIR_R, X = s * OX, Y0 = KY + 0.47, ic = -s;
      // omuz: kolun üst ucu ve koltukaltı gövdeye bağlıdır; kol kalkınca kumaş ve deri esner, kopmaz
      const kolAgr = P => { const y = P.y - Y0, d = yum(-0.235, -0.365, y), i = yum(-0.045, 0.060, ic * (P.x - X)), g = Math.min(1, yum(-0.050, 0.030, y) + i * yum(-0.105, -0.020, y) * 0.8) * (1 - d); return [[om, Math.max(0, (1 - d) - 2 * g)], [di, d], [GOVDE, Math.max(0, 2 * g - (1 - d))], [ar, (1 - d) - Math.abs(2 * g - (1 - d))]]; };
      // çıplak kol: omuz başından bileğe
      if (!uzunKol) agEkle(ten, boru({ kesit: [...(tanim.kolsuz ? omuzBasi(ic, 0.0605, 0.064) : I.kubbe(-0.115, 0.058, 1, 5, 0.062)), ...kolKesit.filter(q => q[0] < (tanim.kolsuz ? -0.05 : -0.13)).map(([y, a, b], i) => tanim.kolsuz && !i ? [-0.075, ic * 0.009, 0, 0.0595, 0.063] : [y, 0, 0, a, b])].map(q => { q = kalin(q.slice(), KG); q[0] += Y0; q[1] += X; return q; }), seg: adet(22, 18, 12), hal: adet(40, 30, 20), tur: "deri", renk: tenUzuv(R, (P) => can(P.y - (Y0 - 0.30), 0.035) * (P.z > 0 ? 1 : 0.35)), kivrim: (a, t, y) => 0.0035 * can(y - (Y0 - 0.305), 0.022) * Math.max(0, -Math.cos(a + PI)), agirlik: kolAgr }));
      // omuz dolgusu: kol havaya kalkınca koltukaltı ve omuz boş kalmaz (dinlenirken kumaşın içinde)
      { const r = tanim.kolsuz ? 0.0485 * KG : 0.050 + bol * 0.34, q = boru({ kesit: [[1, 0, 0, 0.001, 0.001], [0.86, 0, 0, 0.5, 0.5], [0.5, 0, 0, 0.866, 0.866], [0, 0, 0, 1, 1], [-0.5, 0, 0, 0.866, 0.866], [-0.86, 0, 0, 0.5, 0.5], [-1, 0, 0, 0.001, 0.001]], seg: 14, hal: 10, olcek: r, tur: tanim.kolsuz ? "deri" : kum.ust, renk: tanim.kolsuz ? R.ten : tanim.kolBoya ? R.ust : tanim.kolRenk ?? R.ust }); I.tasi(q, s * (OX - 0.022), Y0 - 0.050, 0); agirlikHepsi(q, ar); agEkle(tanim.kolsuz ? ten : uzuvKumas, q); }
      if (!tanim.kolsuz) {
        const k = bol, puf = tanim.pufKol, uc = uzunKol ? -0.478 : tanim.kolBoy ?? -0.165, kes = [];
        kes.push(...omuzBasi(ic, puf ? 0.082 : 0.0615 + k * 0.45, puf ? 0.084 : 0.066 + k * 0.5));
        if (puf) kes.push([-0.070, ic * 0.010, 0, 0.085, 0.088], [-0.095, ic * 0.004, 0, 0.087, 0.090], [-0.118, 0, 0, 0.081, 0.084], [-0.140, 0, 0, 0.064, 0.067], [-0.150, 0, 0, 0.0625, 0.0655], [-0.160, 0, 0, 0.065, 0.068]);
        else if (uzunKol) kes.push([-0.075, ic * 0.010, 0, 0.061 + k * 0.5, 0.066 + k * 0.55], [-0.12, ic * 0.003, 0, 0.057 + k * 0.55, 0.060 + k * 0.6], [-0.20, 0, 0, 0.051 + k * 0.6, 0.053 + k * 0.6], [-0.30, 0, 0, 0.046 + k * 0.6, 0.048 + k * 0.6], [-0.38, 0, 0, 0.0455 + k * 0.6, 0.048 + k * 0.6], [-0.435, 0, 0, 0.043 + k * 0.7, 0.046 + k * 0.7], [-0.462, 0, 0, 0.040 + k * 0.45, 0.044 + k * 0.45]);
        else kes.push([-0.075, ic * 0.010, 0, 0.0625 + k * 0.6, 0.067 + k * 0.7], [-0.11, ic * 0.004, 0, 0.0625 + k * 0.9, 0.066 + k * 0.9], [uc, 0, 0, 0.0615 + k * 1.2, 0.064 + k * 1.2]);
        const kolR = tanim.kolRenk ?? R.ust;
        agEkle(uzuvKumas, boru({ kesit: kes.map(q => { q = q.slice(); q[0] += Y0; q[1] += X; return q; }), seg: adet(puf ? 36 : 26, puf ? 28 : 20, 14), hal: adet(uzunKol ? 42 : 22, uzunKol ? 32 : 17, uzunKol ? 22 : 12), tur: kum.ust, renk: tanim.kolBoya ? (a, t, P) => _r.set(tanim.kolBoya(P.y - Y0, R)) : kolR, agiz: 0.005,
          kivrim: (a, t, y) => { const q = y - Y0; return puf ? 0.0045 * Math.cos(15 * a) * yum(0.02, -0.02, q) + 0.004 * Math.cos(15 * a) * can(q, 0.03) : uzunKol ? kirisik(0.0022, s)(a, t, y) + 0.0040 * Math.sin(q * 150 + 1.5 * Math.cos(a)) * can(q + 0.305, 0.055) * (0.6 - 0.4 * Math.cos(a)) + 0.0045 * Math.sin(q * 190) * can(q + 0.43, 0.035) : kirisik(0.0022, s)(a, t, y) * yum(0.05, -0.05, q); }, agirlik: kolAgr }));
        if (uzunKol || puf || R.yaka !== R.ust) { const y = uzunKol ? uc : puf ? -0.150 : uc, r = uzunKol ? 0.0405 + k * 0.4 : puf ? 0.067 : 0.0635 + k * 1.2; agEkle(uzuvKumas, boru({ kesit: [[y + (uzunKol ? 0.026 : 0.008), 0, 0, r, r + 0.003], [y - 0.003, 0, 0, r + 0.0015, r + 0.0045], [y - (uzunKol ? 0.012 : 0.012), 0, 0, r - 0.0005, r + 0.0025]].map(q => { q[0] += Y0; q[1] += X; return q; }), seg: adet(26, 20, 14), hal: 6, tur: uzunKol ? "orgu" : "triko", renk: uzunKol ? R.ust2 : R.yaka, agiz: 0.005, agirlik: kolAgr })); }
      }
      // el: iki biçim (tutan / açık); oyun hangisini isterse o görünür
      const dirsek = s < 0 ? K.solDirsek : K.sagDirsek, elR = R.eldiven === undefined ? R : { ...R, ten: R.eldiven, tenGolge: R.eldiven, yanak: R.eldiven }, elYap = k => { const h = I.el(elR, s, k); return KG === 1 ? h : I.tasi(h, 0, 0.188 * (kar(1, KG, 0.8) - 1), 0, 0, 0, 0, kar(1, KG, 0.8)); }, kapali = hamAg(elYap(true), dirsek, M.ten), parmak = hamAg(elYap(false), dirsek, M.ten); parmak.visible = false; K.eller.push({ kapali, parmak });
    }

    // ==================== BACAKLAR, ÇORAP, AYAKKABI ====================
    const bacKesit = [[0.0, 0.100, 0.132, 0.150], [-0.07, 0.102, 0.120, 0.136], [-0.17, 0.0885, 0.093, 0.097], [-0.27, 0.0725, 0.075, 0.074], [-0.345, 0.0635, 0.068, 0.064], [-0.395, 0.0620, 0.0705, 0.060], [-0.445, 0.0590, 0.063, 0.062], [-0.52, 0.0610, 0.058, 0.073], [-0.60, 0.0540, 0.050, 0.064], [-0.68, 0.0425, 0.042, 0.047], [-0.74, 0.0375, 0.040, 0.042]];
    for (const s of [-1, 1]) {
      const ka = s < 0 ? KAL_L : KAL_R, dz = s < 0 ? DIZ_L : DIZ_R, X = s * LX, bacAgr = P => { const y = P.y - KY, d = yum(-0.325, -0.475, y), u = yum(0.09, -0.03, y); return [[ka, (1 - d) * u], [dz, d], [KALCA, (1 - d) * (1 - u)]]; };
      const yer = q => { q = q.slice(); q[1] = (q[1] || 0) + X - s * 0.034 * can(q[0], 0.17); q[0] += KY; return kalin(q, BG); };
      const taytli = R.tayt !== undefined && !pantolon, bacR = taytli ? null : tenUzuv(R, P => can(P.y - (KY - 0.40), 0.045) * (P.z < 0 ? 1 : 0.2)), cizgi = tanim.taytCizgi, c1 = new C3(R.tayt), c2 = new C3(cizgi ? cizgi[0] : 0);
      const bacak = kal => [...I.kubbe(0.0, 0.10, 1, 4, 0.102), ...bacKesit.map(([y, a, b, c]) => [y, 0, 0, a + kal, b + kal, c + kal])].map(yer);
      if (!pantolon) agEkle(taytli ? uzuvKumas : ten, boru({ kesit: bacak(taytli ? 0.002 : 0), seg: adet(24, 20, 13), hal: adet(cizgi ? 90 : 46, cizgi ? 70 : 34, cizgi ? 46 : 22), tur: taytli ? "triko" : "deri", agirlik: bacAgr, kivrim: (a, t, y) => 0.003 * can(y - (KY - 0.398), 0.022) * Math.max(0, Math.cos(a)) - 0.0025 * can(y - (KY - 0.45), 0.02) * Math.max(0, Math.cos(a)), renk: taytli ? (cizgi ? (a, t, P) => (((P.y / cizgi[1]) % 1) + 1) % 1 < 0.5 ? c1 : c2 : R.tayt) : bacR }));
      if (etekli && !taytli) agEkle(uzuvKumas, boru({ kesit: [...I.kubbe(0, 0.108, 1, 4, 0.112), ...bacKesit.slice(0, 2).map(([y, a, b, c]) => [y, 0, 0, a + 0.007, b + 0.007, c + 0.007]), [-0.185, 0, 0, 0.0945, 0.098, 0.102]].map(yer), seg: 18, hal: 14, tur: "triko", renk: 0xf4f1ea, agiz: 0.004, agirlik: bacAgr }));      // etek altı kısa tayt
      if (pantolon || sortlu) {
        const k = tanim.altBol ?? (sortlu ? 0.020 : alt === "tayt" ? 0.004 : 0.014), uc = sortlu ? tanim.sortY ?? -0.215 : tanim.pacaY ?? -0.735;
        const kes = sortlu ? [...I.kubbe(0, 0.112, 1, 4, 0.114), [-0.01, 0, 0, 0.110, 0.140, 0.160], [-0.10, 0, 0, 0.114, 0.126, 0.138], [uc, 0, 0, 0.114, 0.116, 0.118]] : [...I.kubbe(0, 0.108, 1, 4, 0.110), ...bacKesit.map(([y, a, b, c]) => { const g = k * (1 + 0.9 * yum(-0.45, -0.74, y)); return [y, 0, 0, a + g, b + g, c + g]; }).filter(q => q[0] > uc + 0.02), [uc, 0, 0, 0.0385 + k * 1.75, 0.042 + k * 1.75, 0.044 + k * 1.75]];
        agEkle(uzuvKumas, boru({ kesit: kes.map(yer), seg: adet(28, 22, 14), hal: adet(sortlu ? 24 : 52, sortlu ? 18 : 40, sortlu ? 13 : 26), tur: kum.alt, renk: altRenk, agiz: 0.005, agirlik: bacAgr,
          kivrim: (a, t, y) => { const q = y - KY; return kirisik(0.0024, s * 2)(a, t, y) * yum(0.0, -0.1, q) + (sortlu ? 0.003 * Math.cos(5 * a + s) * yum(0, uc, q) : 0.0045 * Math.sin(q * 130 + 1.4 * Math.cos(a)) * can(q + 0.42, 0.06) * (0.6 + 0.4 * -Math.cos(a)) + 0.0055 * Math.sin(q * 165 + 0.8 * Math.sin(a)) * can(q + 0.685, 0.045)); } }));
        if (R.paca !== undefined) { const r = sortlu ? 0.116 : 0.040 + k * 1.75; agEkle(uzuvKumas, boru({ kesit: [[uc + (sortlu ? 0.018 : 0.034), 0, 0, r + 0.003, r + 0.006, r + (sortlu ? 0.006 : 0.008)], [uc + 0.008, 0, 0, r + 0.0045, r + 0.0075, r + 0.009], [uc - 0.006, 0, 0, r + 0.003, r + 0.006, r + 0.008]].map(yer), seg: adet(28, 22, 14), hal: 6, tur: kum.alt, renk: R.paca, agiz: 0.006, agirlik: bacAgr })); }
      }
      // çorap
      const cy = tanim.corapY ?? -0.665; if (!pantolon) agEkle(uzuvKumas, boru({ kesit: [[cy + 0.012, 0, 0, ...corapR(cy, 0.006)], [cy - 0.012, 0, 0, ...corapR(cy - 0.012, 0.007)], [cy - 0.03, 0, 0, ...corapR(cy - 0.03, 0.004)], ...(cy > -0.55 ? [...[-0.50, -0.54].filter(y => y < cy - 0.04).map(y => [y, 0, 0, ...corapR(y, 0.005)]), [-0.58, 0, 0, ...corapR(-0.58, 0.004)], [-0.66, 0, 0, ...corapR(-0.66, 0.004)]] : []), [-0.725, 0, 0, 0.043, 0.045, 0.048], [-0.765, 0, 0, 0.045, 0.052, 0.050]].map(yer), seg: adet(24, 18, 12), hal: adet(18, 14, 9), tur: "orgu", renk: R.corapUst !== undefined ? (a, t, P) => _r.set(P.y - KY > cy - 0.022 ? R.corapUst : R.corap) : R.corap, kivrim: (a, t, y) => 0.0018 * Math.sin((y - KY) * 260), agirlik: () => [[dz, 1]] }));
      else agEkle(uzuvKumas, boru({ kesit: [[-0.69, 0, 0, 0.040, 0.043, 0.045], [-0.765, 0, 0, 0.045, 0.052, 0.050]].map(yer), seg: 14, hal: 4, tur: "orgu", renk: R.corap, agirlik: () => [[dz, 1]] }));
      ayakkabi(s < 0 ? K.solDiz : K.sagDiz, s);
    }
    function corapR(y, k) { let i = 0; while (i < bacKesit.length - 2 && bacKesit[i + 1][0] > y) i++; const a = bacKesit[i], b = bacKesit[i + 1], t = (a[0] - y) / (a[0] - b[0]); return [1, 2, 3].map(q => kar(a[q], b[q], t) + k); }

    // Spor ayakkabı (diz uzayı): saya, burun lastiği, topuk, dil, bağcık, iki katlı taban
    function ayakkabi(diz, s) {
      const ayakTak = q => hamAg(BG === 1 ? q : I.tasi(q, 0, 0.434 * (BG - 1), 0, 0, 0, 0, BG), diz), h = yeniAg(), seg = adet(26, 20, 14), saya = (o) => boru({ eksen: "z", seg, hal: adet(26, 20, 13), ...o }), yT = -0.386;
      const kes = [[0.088, 0, yT, 0.004, 0.004, 0.004], [0.084, 0, yT, 0.028, 0.034, 0.020, 2.2], [0.066, 0, yT, 0.044, 0.062, 0.028, 2.3], [0.036, 0, yT, 0.0505, 0.070, 0.030, 2.3], [-0.004, 0, yT, 0.053, 0.069, 0.030, 2.3], [-0.044, 0, yT, 0.0565, 0.060, 0.030, 2.3], [-0.084, 0, yT, 0.061, 0.047, 0.030, 2.35], [-0.124, 0, yT, 0.0645, 0.037, 0.030, 2.4], [-0.160, 0, yT, 0.0605, 0.031, 0.029, 2.35], [-0.188, 0, yT, 0.046, 0.024, 0.026, 2.2], [-0.203, 0, yT, 0.024, 0.013, 0.018], [-0.208, 0, yT, 0.003, 0.003, 0.003]];
      const tab = new C3(R.taban), ay = new C3(R.ayakkabi), koyu = ay.clone().multiplyScalar(0.72);
      agEkle(h, saya({ kesit: kes, tur: tanim.rugan ? "parlak" : "triko", renk: (a, t, P) => P.z > 0.048 ? koyu : ay }));
      if (!tanim.rugan) agEkle(h, saya({ kesit: kes.slice(7).map(q => { q = q.slice(); for (const k of [3, 4, 5]) q[k] = q[k] < 0.004 ? 0.0006 : q[k] + 0.003; q[0] -= 0.003; return q; }), tur: "deri", renk: R.burun === undefined ? tab : new C3(R.burun), hal: adet(12, 10, 7) }));      // burun lastiği
      const taban = (y0, y1, ek, renk, tur) => boru({ kesit: [[y0, 0, -0.058, 0.058 + ek, 0.146 + ek, 0.142 + ek, 2.7], [(y0 + y1) / 2, 0, -0.058, 0.0605 + ek, 0.150 + ek, 0.146 + ek, 2.7], [y1 + 0.003, 0, -0.058, 0.0595 + ek, 0.148 + ek, 0.144 + ek, 2.7], [y1, 0, -0.058, 0.054 + ek, 0.142 + ek, 0.138 + ek, 2.7], [y1 - 0.0005, 0, -0.058, 0.002, 0.004, 0.004, 2.7]], seg: adet(40, 30, 20), hal: 12, renk, tur, kivrim: (a, t, y) => t > 0.2 && t < 0.6 ? 0.0009 * Math.cos(48 * a) : 0 });
      agEkle(h, taban(-0.392, -0.424, 0.004, tab, "kaucuk")); agEkle(h, taban(-0.423, -0.434, 0.002, new C3(R.taban).multiplyScalar(0.78), "kaucuk"));
      // bilek ağzı dolgusu, dil
      agEkle(h, serit(Array.from({ length: 19 }, (_, i) => { const a = i / 18 * PI2, c = Math.cos(a), q = Math.sin(a); return { x: q * 0.047, y: -0.322 + 0.010 * c * (c > 0 ? 0.7 : 1.4), z: 0.018 - c * 0.050, n: new V3(q * 0.6, 0.8, -c * 0.6).normalize() }; }), 0.020, 0.016, tanim.rugan ? R.ayakkabi : koyu.getHex(), "triko", true));
      if (tanim.rugan) { agEkle(h, serit(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * PI * 1.04; return { x: Math.sin(a) * 0.0585, y: -0.392 + 0.062 * Math.cos(a), z: -0.052, n: new V3(Math.sin(a), Math.cos(a), 0) }; }), 0.018, 0.005, R.kayis ?? R.ayakkabi, "parlak"));      // atkı
        ayakTak(h); ag([p(sil(12), 0xe9d9a0, s * 0.060, -0.378, -0.052, 0, 0, PI / 2, 0.009, 0.006, 0.009)], diz, M.metal); return; }
      agEkle(h, boru({ kesit: [[-0.286, 0, -0.046, 0.026, 0.006, 0.006, 2.6], [-0.300, 0, -0.046, 0.030, 0.007, 0.006, 2.6], [-0.325, 0, -0.058, 0.030, 0.007, 0.006, 2.6], [-0.345, 0, -0.085, 0.028, 0.007, 0.006, 2.6]], seg: 14, hal: 8, tur: "triko", renk: R.ayakkabi }));
      for (let i = 0; i < 4; i++) { const z = -0.052 - i * 0.021, y = -0.3165 - i * 0.0075 - (i > 2 ? 0.001 : 0); for (const k of [-1, 1]) agEkle(h, serit([-1, -0.5, 0, 0.5, 1].map(u => ({ x: u * 0.029, y: y - u * u * 0.011 + 0.0025 * (k * u > 0 ? 1 : 0), z: z + k * u * 0.0095, n: new V3(u * 0.35, 1, -0.5).normalize() })), 0.0078, 0.0038, R.bagcik, "orgu")); }
      { const z = -0.047, y = -0.309; for (const k of [-1, 1]) { agEkle(h, serit([[0, 0, 0], [0.016, 0.010, -0.004], [0.031, 0.006, -0.010], [0.029, -0.008, -0.016], [0.008, -0.002, -0.006]].map(([a, b, c]) => ({ x: k * a, y: y + b, z: z + c, n: new V3(0, 0.6, -0.8) })), 0.0062, 0.0035, R.bagcik, "orgu")); agEkle(h, serit([[0, 0, 0], [0.012, -0.004, -0.014], [0.021, -0.021, -0.026]].map(([a, b, c]) => ({ x: k * a, y: y + b, z: z + c, n: new V3(0, 0.6, -0.8) })), 0.0055, 0.0035, R.bagcik, "orgu")); } }
      if (tanim.bot) {      // uzun konç: baldırı saran deri, önünde çapraz bağcık
        const by = tanim.bot, kon = [[by, 0, 0.004, ...corapR(by - 0.4, 0.013)], [kar(by, -0.30, 0.5), 0, 0.002, ...corapR(kar(by, -0.30, 0.5) - 0.4, 0.011)], [-0.295, 0, 0.002, 0.053, 0.053, 0.060], [-0.345, 0, 0, 0.055, 0.066, 0.062]];
        agEkle(h, boru({ kesit: kon, seg: adet(28, 22, 14), hal: adet(20, 15, 9), tur: "deri", renk: R.ayakkabi, agiz: 0, kivrim: (a, t, y) => 0.003 * Math.sin(y * 150) * can(y + 0.30, 0.04) })); agEkle(h, boru({ kesit: [[by + 0.010, 0, 0.004, ...corapR(by - 0.4, 0.013)], [by, 0, 0.004, ...corapR(by - 0.4, 0.019)], [by - 0.014, 0, 0.004, ...corapR(by - 0.4, 0.014)]], seg: adet(28, 22, 14), hal: 7, tur: "triko", renk: R.konc ?? R.taban }));
        const n = 6; for (let i = 0; i < n; i++) { const y = kar(by - 0.030, -0.300, i / (n - 1)), z = -corapR(y - 0.4, 0.016)[1]; for (const k of [-1, 1]) agEkle(h, serit([-1, 0, 1].map(u => ({ x: u * 0.024, y: y + k * u * 0.011, z: z + u * u * 0.006, n: new V3(u * 0.4, 0, -1).normalize() })), 0.0075, 0.004, R.bagcik, "orgu")); }
      }
      if (R.serit !== undefined) for (const k of [-1, 1]) for (let i = 0; i < 2; i++) agEkle(h, serit([0, 0.5, 1].map(u => { const z = -0.030 - i * 0.026 - u * 0.028 + 0.012, yy = -0.337 - u * 0.052; return { x: k * (0.0545 + 0.0045 * u + i * 0.003), y: yy, z, n: new V3(k, 0.3, 0).normalize() }; }), 0.011, 0.003, R.serit, "deri"));
      ayakTak(h);
    }

    // ==================== BOYUN + ÇIPLAK TEN ====================
    { const ta = new C3(R.ten), tg = new C3(R.tenGolge), c = new C3(); agEkle(ten, boru({ kesit: [[0.72, 0.012, 0.055, 0.054, 0.056], [0.66, 0.010, 0.056, 0.055, 0.057], [0.60, 0.006, 0.059, 0.057, 0.060], [0.565, 0.002, 0.072, 0.064, 0.072], [0.53, 0, 0.126, 0.080, 0.098], [0.49, 0, 0.19, 0.09, 0.115]].map(([y, z, a, b, d]) => [y + KY, 0, z, a, b, d]), seg: adet(26, 20, 14), hal: adet(16, 12, 9), tur: "deri", renk: (a, t, P) => c.copy(ta).lerp(tg, 0.22 + 0.35 * yum(0.60, 0.67, P.y - KY)).multiplyScalar(1 - 0.22 * yum(0.60, 0.66, P.y - KY)), agirlik: P => { const k = yum(0.575, 0.68, P.y - KY); return [[GOVDE, 1 - k], [BAS, k]]; } })); }
    deri(govdeKumas, M.dokuma, K.govde); deri(uzuvKumas, M.dokuma); deri(etekKumas, M.etek); ten.Y.length = 0; deri(ten, M.ten);

    // ==================== YÜZ ====================
    const yuz = I.kafa(YP, R, kiz); yuz.ten.Y.length = 0; hamAg(yuz.ten, K.bas, M.ten);
    K.kapaklar = [];
    const gecisli = (acik, kapaliH, mal, golge) => { const g = geoYap(acik); g.morphAttributes.position = [new THREE.BufferAttribute(new Float32Array(kapaliH.P), 3)]; g.morphAttributes.normal = [new THREE.BufferAttribute(new Float32Array(kapaliH.N), 3)]; const m = tak(g, mal, K.bas, golge); m.morphTargetInfluences = [0]; m.updateMorphTargets(); K.kapaklar.push(m); return m; };
    gecisli(yuz.kapak, yuz.kapakK, M.ten, false);
    const kir = yeniAg(), kirK = yeniAg(); for (const s of [-1, 1]) { agEkle(kir, I.kirpikler(YP, R, s, 0, kiz)); agEkle(kirK, I.kirpikler(YP, R, s, 1, kiz)); } gecisli(kir, kirK, M.kil, false);
    const goz = yeniAg(); for (const s of [-1, 1]) agEkle(goz, I.gozYuvar(YP, s)); { const m = tak(geoYap(goz), I.gozMal(I.gozDoku(R.goz, tanim.id.length + tanim.id.charCodeAt(0))), K.bas, false); m.userData.ozelMal = true; }
    hamAg(I.agizIc(YP, R), K.bas, M.kil).castShadow = false; hamAg(I.kaslar(YP, R, yuz.buk), K.bas, M.kil).castShadow = false; if (tanim.cil) hamAg(I.ciller(R, yuz.buk), K.bas, M.ten).castShadow = false;
    const ritim = Array.from(tanim.id).reduce((n, c) => n + c.charCodeAt(0), 0); K.kirpSure = 3.3 + (ritim % 13) * 0.1; K.kirpFaz = 0.45 + (ritim % 12) * 0.22;

    // ==================== SAÇ ve EKLER ====================
    B.buk = yuz.buk;
    tanim.sac?.(B); tanim.ekle?.(B);
    return K;
  }
  const _r = new C3();
  function tenUzuv(R, kizil) { const a = new C3(R.ten), b = new C3(R.tenGolge), d = new C3(R.yanak), c = new C3(); return (x, t, P) => c.copy(a).lerp(b, 0.12 + 0.10 * Math.max(0, -Math.cos(x))).lerp(d, 0.05 + 0.20 * kizil(P)); }

  const cocukYap = tanim => { const K = iskelet(tanim.cinsiyet, tanim.beden); giydir(K, tanim); return K; };
  return { gozKirp, iskelet, giydir, cocukYap, soy, I };
}

export const VARSAYILAN = {
  ten: 0xf6cfae, tenGolge: 0xe6ad8a, yanak: 0xf08a86, dudak: 0xc4615a, agizIc: 0x5a1a22,
  goz: 0x5a3a22, kirpik: 0x241614, kas: 0x4a2e1e, cil: 0xb8734c,
  sac: 0x4a2c1a, sacAcik: 0x6b4429, sacKoyu: 0x331d10,
  ust: 0x3aa0ff, ust2: 0xffffff, yaka: 0x2a80d8, alt: 0x3c5a99, kemer: 0x2b3f6e,
  corap: 0xffffff, ayakkabi: 0xff4d4d, taban: 0xf4f2ec, bagcik: 0xffffff, etekSus: 0
};
