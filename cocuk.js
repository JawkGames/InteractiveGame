// Interactive Game — çocuk karakter iskeleti (çizgi film tarzı, tatlı, gerçek çocuklar; oyuncak değil)
// Her çocuk karakterler/ klasöründe bir dosyadır (tanım). Bu dosya ortak gövdeyi, yüzü ve iskeleti kurar;
// tanım sadece renkleri, kıyafet türünü, saçını (sac) ve ek süslerini (ekle) verir.
// İskelet oyunlardaki eski Ponçik / Zıpır ile aynıdır (aynı eklem yerleri), böylece tüm oyunlar ve pozlar aynen çalışır.
// Önü -z yönüdür. Ölçüler oyun birimiyle: boy ≈ 2.05, kalça yüksekliği KALCA_Y (0.84).

// Kafa + yanak/çene tek yüzey: kafa elipsoidi ile çene elipsoidinin yumuşak birleşimi (tek parça, tek ışık / gölge; dikiş ya da "sakal" lekesi yok).
// Merkezden her yöne iki yüzeyin uzaklığının yumuşak büyüğü alınır. Saf veri döner (THREE gerekmez), böylece test de edilebilir.
export function kafaVerisi(nu = 56, nv = 40) {
  const H = [0.3, 0.305, 0.285], C = [0, -0.105, -0.045], J = [0.237, 0.202, 0.224], k = 0.035;
  const uzak = (dx, dy, dz) => {
    const rh = 1 / Math.sqrt((dx / H[0]) ** 2 + (dy / H[1]) ** 2 + (dz / H[2]) ** 2);
    const d = [dx, dy, dz]; let A = 0, B = 0, Cc = -1;
    for (let i = 0; i < 3; i++) { A += (d[i] / J[i]) ** 2; B -= 2 * d[i] * C[i] / J[i] ** 2; Cc += (C[i] / J[i]) ** 2; }
    const rj = (-B + Math.sqrt(Math.max(0, B * B - 4 * A * Cc))) / (2 * A);
    const h = Math.max(k - Math.abs(rh - rj), 0) / k;
    return Math.max(rh, rj) + h * h * k / 4;
  };
  const n = 2 + (nv - 1) * nu, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = [];
  const koy = (i, dx, dy, dz) => { const r = uzak(dx, dy, dz); pos[i * 3] = dx * r; pos[i * 3 + 1] = dy * r; pos[i * 3 + 2] = dz * r; };
  koy(0, 0, 1, 0); koy(n - 1, 0, -1, 0);
  const v = (r, u) => 1 + (r - 1) * nu + ((u % nu) + nu) % nu;      // halka r (1..nv-1), dilim u (dikişsiz sarar)
  for (let r = 1; r < nv; r++) { const t = r / nv * Math.PI; for (let u = 0; u < nu; u++) { const f = u / nu * Math.PI * 2; koy(v(r, u), Math.sin(t) * Math.sin(f), Math.cos(t), Math.sin(t) * Math.cos(f)); } }
  for (let u = 0; u < nu; u++) {
    idx.push(0, v(1, u), v(1, u + 1));
    for (let r = 1; r < nv - 1; r++) idx.push(v(r, u), v(r + 1, u), v(r + 1, u + 1), v(r, u), v(r + 1, u + 1), v(r, u + 1));
    idx.push(v(nv - 1, u), n - 1, v(nv - 1, u + 1));
  }
  for (let i = 0; i < idx.length; i += 3) {      // yüz normalleri (alan ağırlıklı) köşelerde toplanır → yumuşak gölge
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    for (const q of [a, b, c]) { nor[q] += nx; nor[q + 1] += ny; nor[q + 2] += nz; }
  }
  for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
  return { pos, nor, idx: new Uint16Array(idx) };
}

export default function cocukKit(T) {
  const { THREE, p, birlestir, kure, sil, koni, kapsul, simit, yKutu, PI } = T;
  const M = { ten: T.mTen, dokuma: T.mDokuma, kumas: T.mKumas, goz: T.mGoz, plastik: T.mPlastik, metal: T.mMetal, parlak: T.mParlak || T.mGoz };
  const gc = {};
  const yarimKure = (seg = 22) => gc["y" + seg] || (gc["y" + seg] = new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.5)), 0, PI * 2, 0, PI / 2));
  const nokta = (x, y) => Math.exp(-x * x - y * y);
  const yanakPayi = (x,y) => nokta((x - 0.162) / 0.068, (y + 0.092) / 0.045);
  const kafaGeo = () => gc.kafa || (gc.kafa = (() => {
    const v = kafaVerisi(64, 48), g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(v.pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(v.nor, 3));
    g.setIndex(new THREE.BufferAttribute(v.idx, 1));
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = Math.abs(pos.getX(i)), y = pos.getY(i), z = pos.getZ(i);
      if (z > -0.1) continue;
      const burun = nokta(x / 0.033, (y + 0.06) / 0.028);
      pos.setZ(i, z - 0.009 * yanakPayi(x,y) - 0.029 * burun - 0.013 * nokta(x / 0.027, y / 0.069));
    }
    g.computeVertexNormals();
    return g;
  })());
  // Yüz hattını izleyen, uçları incelen kaş ve göz kapağı çizgileri.
  function yay(noktalar, kalinlik) {
    const yol = new THREE.CatmullRomCurve3(noktalar.map(a => new THREE.Vector3(...a)));
    const geo = new THREE.TubeGeometry(yol, 14, kalinlik, 6);
    const pos = geo.attributes.position, merkez = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const t = Math.floor(i / 7) / 14;
      yol.getPointAt(t, merkez);
      v.fromBufferAttribute(pos, i).lerp(merkez, 0.8 * Math.pow(2 * t - 1, 4));
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    return geo;
  }
  const lathe = (noktalar, seg = 28) => new THREE.LatheGeometry(noktalar.map(a => new THREE.Vector2(a[0], a[1])), seg);

  const tutam = lathe([[0,-0.5],[0.67,-0.45],[0.93,-0.27],[1,-0.08],[0.8,0.19],[0.42,0.39],[0,0.5]],12);

  function gozKirp(K, t) {
    if (!K.gozler) return;
    const faz = (t + K.kirpFaz) % 3.85;
    const aciklik = Math.min(1,0.075 + Math.abs(faz-0.098)*10.2);
    for (const goz of K.gozler) goz.scale.y = aciklik;
  }

  // Eski karakterle aynı iskelet: kök → kalça → gövde → baş; omuz → dirsek; kalça üstü → diz
  function iskelet(tip) {
    const kok = new THREE.Group(), kalca = new THREE.Group(), govde = new THREE.Group(), bas = new THREE.Group();
    kalca.position.y = T.KALCA_Y; bas.position.y = 0.88; kok.add(kalca); kalca.add(govde); govde.add(bas);
    const K = { tip, kok, kalca, govde, bas, anahtar: null, orguler: [], kep: null, cocuk: null };
    for (const s of [-1, 1]) {
      const omuz = new THREE.Group(); omuz.position.set(s * 0.315, 0.47, 0); govde.add(omuz);
      const dirsek = new THREE.Group(); dirsek.position.set(0, -0.3, 0); omuz.add(dirsek);
      const ust = new THREE.Group(); ust.position.set(s * 0.14, 0, 0); kalca.add(ust);
      const diz = new THREE.Group(); diz.position.set(0, -0.4, 0); ust.add(diz);
      if (s < 0) Object.assign(K, { solOmuz: omuz, solDirsek: dirsek, solKalca: ust, solDiz: diz });
      else Object.assign(K, { sagOmuz: omuz, sagDirsek: dirsek, sagKalca: ust, sagDiz: diz });
    }
    return K;
  }

  // Eski parçaları sil (yalnız bu dosyanın yaptıklarını; oyunların taktığı eldiven, şapka gibi şeylere dokunmaz)
  function soy(K) {
    const sil_ = [];
    K.kok.traverse(o => { if (o.userData && o.userData.cocuk) sil_.push(o); });
    for (const o of sil_) { o.removeFromParent(); if (o.geometry && o.geometry.dispose) o.geometry.dispose(); }
    K.orguler.length = 0; K.kep = null; K.anahtar = null;
  }

  // Çocuğu iskelete giydirir. Var olan K verilirse aynı nesne yeniden giydirilir (oyunlar K'yi saklasa da bozulmaz).
  function giydir(K, tanim) {
    soy(K);
    const R = Object.assign({}, VARSAYILAN, tanim.renk || {});
    const kiz = tanim.cinsiyet === "kiz";
    K.cocuk = tanim; K.cinsiyet = tanim.cinsiyet; K.ad = tanim.ad;
    const ag = (parcalar, ebeveyn, m = M.dokuma) => {
      if (!parcalar.length) return null;
      const a = new THREE.Mesh(birlestir(parcalar, m === M.dokuma), m); a.castShadow = true; a.userData.cocuk = true; ebeveyn.add(a); return a;
    };
    const grup = (ebeveyn, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.cocuk = true; ebeveyn.add(g); return g; };
    const B = { tutam, p, kure, sil, koni, kapsul, simit, yKutu, yarimKure, lathe, PI, M, R, K, ag, grup, kiz,
      bas: K.bas, govde: K.govde, kalca: K.kalca,
      orguEkle: g => { K.orguler.push(g); return g; },           // sallanan saç parçası (at kuyruğu, örgü): koşarken sallanır
      kepEkle: m => { if (m) (K.kep || (K.kep = [])).push(m); return m; } };   // şapka: Kovboy oyununda çıkarılıp yerine kovboy şapkası takılır
    const ust = tanim.ust || "tisort", alt = tanim.alt || (kiz ? "etek" : "pantolon");
    const elbise = ust === "elbise", uzunKol = ust === "uzunKol" || ust === "kazak" || ust === "kapusonlu";
    const etekli = elbise || alt === "etek", sortlu = alt === "sort", pantolon = alt === "pantolon" || alt === "tayt";
    const altRenk = elbise ? R.ust : R.alt;

    // ---------- GÖVDE ----------
    const g = [
      p(kure(24), R.ust, 0, 0.31, 0, 0, 0, 0, 0.255, 0.26, 0.185),        // göğüs
      p(kure(20), R.ust, 0, 0.455, 0, 0, 0, 0, 0.279, 0.109, 0.171),            // omuz hattı
      p(simit(0.08, 0.021, PI * 2, 20), R.yaka, 0, 0.55, 0, PI / 2, 0, 0) // yaka
    ];
    if (ust === "kapusonlu") g.push(p(simit(0.13, 0.05, PI * 2, 20), R.ust2, 0, 0.53, 0.04, PI / 2 + 0.35, 0, 0, 1, 1.15, 1));      // arkada kapüşon
    if (!etekli) g.push(p(kure(20), altRenk, 0, 0.07, 0, 0, 0, 0, 0.25, 0.16, 0.19), p(simit(0.215, 0.022, PI * 2, 24), R.kemer, 0, 0.15, 0, PI / 2, 0, 0, 1, 0.85, 1));
    else {
      g.push(p(kure(20), altRenk, 0, 0.1, 0, 0, 0, 0, 0.245, 0.14, 0.18));
      const etek = lathe([[0.36, -0.2], [0.35, -0.15], [0.31, -0.05], [0.265, 0.05], [0.235, 0.14]], 30);
      g.push(p(etek, altRenk, 0, 0.0, 0));
      if (R.etekSus) g.push(p(simit(0.355, 0.018, PI * 2, 30), R.etekSus, 0, -0.19, 0, PI / 2, 0, 0));
      if (!elbise) g.push(p(simit(0.24, 0.02, PI * 2, 24), R.kemer, 0, 0.14, 0, PI / 2, 0, 0, 1, 0.8, 1));
    }
    // Yumuşak yan dikişler, sırt ve omuzlardan bele kesintisiz kumaş.
    const govdeProfil = lathe([[0.19,0.09],[0.226,0.14],[0.24,0.22],[0.252,0.34],[0.26,0.45],[0.215,0.516],[0.09,0.552]]);
    g.push(p(govdeProfil, R.ust, 0, 0, 0, 0, 0, 0, 1, 1, 0.625));
    for (const yan of [-1,1]) {
      g.push(p(kapsul(0.011,0.114), R.yaka, yan*0.186,0.529,0.002,0,0,PI/2-yan*0.24));
    }
    ag(g, K.govde);
    ag([p(sil(14), R.ten, 0, 0.6, 0, 0, 0, 0, 0.068, 0.12, 0.066)], K.govde, M.ten);      // boyun

    // ---------- KAFA ----------
    const kafa = p(kafaGeo(), R.ten); kafa.ao = 0;
    const yz = [kafa];
    for (const s of [-1, 1]) yz.push(
      p(kure(16), R.ten, s * 0.291, -0.027, 0, 0, -s * 0.2, 0, 0.048, 0.069, 0.039),
      p(kure(14), R.tenGolge, s * 0.306, -0.027, -0.022, 0, 0, 0, 0.022, 0.041, 0.019)
    );
    // Yumuşak allık ve göz çevresi gölgesi doğrudan yüzde, başla birlikte döner.
    const yuz = ag(yz, K.bas, M.ten).geometry.attributes;
    const ten = new THREE.Color(R.ten), allik = new THREE.Color(R.yanak), boya = new THREE.Color();
    const sicak = new THREE.Color(R.tenGolge);
    for (let i = 0; i < yuz.position.count; i++) {
      const x = Math.abs(yuz.position.getX(i)), y = yuz.position.getY(i), z = yuz.position.getZ(i);
      if (z > -0.1) continue;
      const yanak = yanakPayi(x, y);
      const gozAlti = nokta((x - 0.104) / 0.073, (y - 0.021) / 0.058);
      const burun = nokta(x / 0.033, (y + 0.06) / 0.028);
      boya.copy(ten).lerp(allik, yanak * 0.52).lerp(sicak, 0.46 * gozAlti + 0.38 * burun);
      boya.multiplyScalar(1 - 0.12 * gozAlti - 0.16 * nokta(x / 0.04, (y + 0.081) / 0.011));
      yuz.color.setXYZ(i, boya.r, boya.g, boya.b);
    }
    // Kaş yayı ve gülüş genişliği çocuğa özgü.
    const [ifade, en] = {
      poncik: [0.003,0.069], zipir: [-0.007,0.073], elif: [0,0.056], can: [0.008,0.068],
      defne: [-0.003,0.062], mert: [0,0.059], zeynep: [0.004,0.061], emir: [-0.005,0.072],
      ada: [0,0.063], kerem: [0.008,0.071], lina: [-0.003,0.057], ali: [0.004,0.067]
    }[tanim.id] || [0,0.062];
    const agiz = [];
    for (const [r, y, z, kalinlik] of [[R.dudak,-0.157,-0.258,0.012],[R.agizIc,-0.146,-0.265,0.016],[0xfff8ea,-0.137,-0.275,0.006]]) {
      const yol = [];
      for (let i = -4; i <= 4; i++) {
        const t = i / 4;
        yol.push([t * en, y + (-0.112 - y) * t * t, z + (-0.267 - z) * t * t]);
      }
      agiz.push(p(yay(yol, kalinlik), r));
    }
    ag(agiz, K.bas, M.ten);
    K.gozler = [];
    K.kirpFaz = 0.45 + (tanim.id.charCodeAt(0) % 12) * 0.25;
    const kas = [];
    for (const s of [-1, 1]) {
      const x = s * 0.105, y = -0.009 + ifade * 0.4;
      const pivot = grup(K.bas, x, y, -0.265);
      K.gozler.push(pivot);
      pivot.rotation.y = -s * 0.29;
      const iris = new THREE.Color(R.goz);
      const lens = [
        p(kure(26), 0xfff9f4, 0, 0, 0, 0,0,0, 0.065, 0.055, 0.024),
        p(kure(22), 0x2b2333, -s*0.006, 0, -0.017, 0,0,0, 0.042, 0.047, 0.014),
        p(kure(22), R.goz, -s*0.006, -0.002, -0.022, 0,0,0, 0.038, 0.041, 0.012),
        p(kure(18), iris.multiplyScalar(1.6), -s*0.006, -0.014, -0.027, 0,0,0, 0.031, 0.027, 0.008),
        p(kure(20), 0x191427, -s*0.006, 0.003, -0.03, 0,0,0, 0.026, 0.031, 0.009),
        p(kure(10), 0xffffff, -s*0.006+0.012, 0.019, -0.039, 0,0,0, 0.010),
        p(kure(8), 0xffffff, -s*0.006-0.013, -0.014, -0.038, 0,0,0, 0.0045),
        p(yay([[-s*0.06,0.01,-0.009],[-s*0.032,0.043,-0.012],[s*0.019,0.052,-0.01],[s*0.067,0.015,-0.005]],kiz?0.007:0.005), R.kirpik)
      ];
      if (kiz) for (const t of [0, 1]) {
        lens.push(p(kapsul(0.003,0.018),R.kirpik,s*(0.052+0.008*t),0.041-0.009*t,-0.009,0,0,-s*(0.75+0.25*t)));
      }
      ag(lens, pivot, M.goz);
      const h = 0.081 + s * ifade;
      kas.push(p(yay([[s*0.052,h-0.011,-0.275],[s*0.103,h,-0.259],[s*0.139,h-0.003,-0.24],[s*0.174,h-0.024,-0.226]],kiz?0.009:0.012), R.kas));
    }
    ag(kas, K.bas, M.kumas);
    if (tanim.cil) {      // çiller
      const c = [];
      for (const s of [-1, 1]) for (const [fx, fy] of [[0.13, -0.05], [0.155, -0.066], [0.118, -0.075], [0.172, -0.045]]) c.push(p(kure(6), R.cil, s * fx, fy, -0.262 + Math.abs(fx - 0.13) * 0.5, 0, 0, 0, 0.0075));
      ag(c, K.bas, M.ten);
    }

    // ---------- KOLLAR ----------
    for (const s of [-1, 1]) {
      const omuz = s < 0 ? K.solOmuz : K.sagOmuz, dirsek = s < 0 ? K.solDirsek : K.sagDirsek;
      const kol = [p(kure(16), R.ust, 0, -0.025, 0, 0, 0, 0, 0.09, 0.086, 0.09)];
      if (uzunKol) kol.push(p(kapsul(0.066, 0.2), R.ust, 0, -0.16, 0));
      else if (!tanim.kolsuz) kol.push(p(kapsul(0.07, 0.07), R.ust, 0, -0.085, 0), p(simit(0.068, 0.012, PI * 2, 16), R.yaka, 0, -0.15, 0, PI / 2, 0, 0));
      ag(kol, omuz);
      if (!uzunKol) ag([p(kapsul(0.06, 0.2), R.ten, 0, -0.165, 0)], omuz, M.ten);
      const on = [];
      if (uzunKol) on.push(p(kapsul(0.058, 0.13), R.ust, 0, -0.08, 0), p(simit(0.052, 0.016, PI * 2, 16), R.ust2, 0, -0.17, 0, PI / 2, 0, 0));
      ag(on, dirsek);
      // El: avuç, 4 parmak, başparmak (avuç içi gövdeye bakar)
      const el = [
        p(kure(14), R.ten, 0, -0.248, -0.004, 0, 0, 0, 0.045, 0.068, 0.064),
        p(kapsul(0.017, 0.035), R.ten, -s * 0.03, -0.235, -0.046, 0.5, 0, s * 0.55)
      ];
      if (!uzunKol) el.push(p(kapsul(0.056, 0.15), R.ten, 0, -0.09, 0));
      else el.push(p(kapsul(0.045, 0.06), R.ten, 0, -0.18, 0));
      for (let f = 0; f < 4; f++) { const u = f - 1.5; el.push(p(kapsul(0.016, 0.04 - Math.abs(u) * 0.005), R.ten, -s * 0.004, -0.31 + Math.abs(u) * 0.005, u * 0.027, u * 0.07, 0, 0)); }
      ag(el, dirsek, M.ten);
    }

    // ---------- BACAKLAR ----------
    for (const s of [-1, 1]) {
      const ust_ = s < 0 ? K.solKalca : K.sagKalca, diz = s < 0 ? K.solDiz : K.sagDiz;
      const ub = [], ubTen = [];
      if (pantolon) ub.push(p(kapsul(0.088, 0.3), altRenk, 0, -0.2, 0));
      else if (sortlu) { ub.push(p(kapsul(0.094, 0.1), altRenk, 0, -0.08, 0)); ubTen.push(p(kapsul(0.08, 0.26), R.ten, 0, -0.22, 0)); }
      else ubTen.push(p(kapsul(0.082, 0.3), alt === "tayt" ? R.alt : (R.tayt || R.ten), 0, -0.2, 0));
      ag(ub, ust_); ag(ubTen, ust_, R.tayt && !pantolon && !sortlu ? M.dokuma : M.ten);
      const ab = [], abTen = [];
      if (pantolon) ab.push(p(kapsul(0.075, 0.24), altRenk, 0, -0.14, 0), p(simit(0.074, 0.016, PI * 2, 16), R.ust2 === R.alt ? R.kemer : altRenk, 0, -0.27, 0, PI / 2, 0, 0));
      else if (R.tayt) ab.push(p(kapsul(0.066, 0.24), R.tayt, 0, -0.16, 0));
      else abTen.push(p(kapsul(0.07, 0.24), R.ten, 0, -0.16, 0));
      ab.push(p(sil(14), R.corap, 0, -0.3, 0, 0, 0, 0, 0.068, 0.07, 0.068));      // çorap
      ag(ab, diz); ag(abTen, diz, M.ten);
      // Spor ayakkabı: yuvarlak burun, beyaz taban, bağcıklar
      const ay = [
        p(yKutu(0.152, 0.095, 0.26, 0.045), R.ayakkabi, 0, -0.37, -0.04),
        p(kure(14), R.ayakkabi, 0, -0.373, -0.155, 0, 0, 0, 0.077, 0.05, 0.07),
        p(yKutu(0.164, 0.035, 0.29, 0.016), R.taban, 0, -0.417, -0.05),
        p(kure(12), R.taban, 0, -0.405, -0.178, 0, 0, 0, 0.082, 0.026, 0.06),
        p(simit(0.066, 0.014, PI * 2, 16), R.taban, 0, -0.33, 0.02, PI / 2, 0, 0, 1, 1.12, 1)
      ];
      ay.push(p(yKutu(0.134,0.029,0.03,0.009), R.yaka, 0,-0.364,0.086));
      for (let i = 0; i < 3; i++) for (const yan of [-1,1]) {
        ay.push(p(kapsul(0.0055,0.073),R.bagcik,0,-0.312-i*0.004,-0.064-i*0.029,0,yan*0.31,PI/2));
        ay.push(p(kure(8),R.taban,yan*0.041,-0.32-i*0.004,-0.064-i*0.029,0,0,0,0.008));
      }
      ag(ay, diz, M.goz);
    }

    // ---------- SAÇ ve süsler (tanım) ----------
    if (tanim.sac) tanim.sac(B); else varsayilanSac(B);
    if (tanim.ekle) tanim.ekle(B);
    return K;
  }

  // Basit kısa saç (tanım saç vermezse)
  function varsayilanSac(B) {
    const { p, kure, R } = B;
    const s = [p(kure(24), R.sac, 0, 0.07, 0.035, 0, 0, 0, 0.312, 0.29, 0.3)];
    for (let i = -3; i <= 3; i++) s.push(p(kure(10), i % 2 ? R.sacAcik : R.sac, i * 0.06, 0.2 - Math.abs(i) * 0.012, -0.235 + Math.abs(i) * 0.02, 0.5, 0, i * 0.2, 0.055, 0.07, 0.05));
    B.ag(s, B.bas);
  }

  const cocukYap = tanim => { const K = iskelet(tanim.cinsiyet); giydir(K, tanim); return K; };
  return { gozKirp, iskelet, giydir, cocukYap, soy };
}

// Tanım vermezse kullanılan renkler
export const VARSAYILAN = {
  ten: 0xf6cfae, tenGolge: 0xe6ad8a, yanak: 0xff9e9e, dudak: 0xc2453f, agizIc: 0x8a2433,
  goz: 0x5a3a22, kirpik: 0x2a1c18, kas: 0x4a2e1e, cil: 0xc98761,
  sac: 0x4a2c1a, sacAcik: 0x6b4429, sacKoyu: 0x331d10,
  ust: 0x3aa0ff, ust2: 0xffffff, yaka: 0x2a80d8, alt: 0x3c5a99, kemer: 0x2b3f6e,
  corap: 0xffffff, ayakkabi: 0xff4d4d, taban: 0xffffff, bagcik: 0xffffff, etekSus: 0
};
