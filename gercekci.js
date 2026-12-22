// Interactive Game — GERÇEKÇİ GÖRÜNÜM (v6.0; temel: kameraoyunu)
// 1) hdrYukle: gerçek gökyüzü fotoğrafından (Radiance .hdr) ortam ışığı ve yansıma (Poly Haven, CC0).
// 2) gercekAracKur: gerçekçi araba gövdesi (kesitlerden örülen yumuşak kaporta, koyu cam, kauçuk lastik, alaşım jant, LED stop).
//    Bütün araba oyunları (yarış, park, taksi, gokart, trafik) aynı modeli kullanır: değişiklik tek yerden yapılır.
'use strict';

// ---------------------------------------------------------------------------------------------
//  HDR (Radiance RGBE) okuyucu: dış kütüphane yok. Yarım kayan noktalı doku döner (telefonlarda desteklenir).
// ---------------------------------------------------------------------------------------------
export async function hdrYukle(THREE, url, kat = 1) {      // kat: parlaklık çarpanı
  const buf = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let i = 0;
  const satir = () => { let s = ""; while (i < buf.length && buf[i] !== 10) s += String.fromCharCode(buf[i++]); i++; return s; };
  if (!satir().startsWith("#?")) throw new Error("hdr değil");
  while (i < buf.length && satir() !== "");
  const olcu = satir().match(/-Y (\d+) \+X (\d+)/);
  if (!olcu) throw new Error("hdr yönü desteklenmiyor");
  const h = +olcu[1], w = +olcu[2];
  const veri = new Uint16Array(w * h * 4), tara = new Uint8Array(w * 4), yarim = THREE.DataUtils.toHalfFloat, bir = yarim(1);
  for (let y = 0; y < h; y++) {
    if (buf[i] === 2 && buf[i + 1] === 2 && ((buf[i + 2] << 8) | buf[i + 3]) === w) {
      i += 4;
      for (let k = 0; k < 4; k++) for (let x = 0; x < w;) {
        let n = buf[i++];
        if (n > 128) { n -= 128; const v = buf[i++]; while (n--) tara[(x++) * 4 + k] = v; }
        else while (n--) tara[(x++) * 4 + k] = buf[i++];
      }
    } else { tara.set(buf.subarray(i, i + w * 4)); i += w * 4; }
    const satirBas = (h - 1 - y) * w * 4;      // dosyada ilk satır en üst: dokuda en üste (v = 1) yazılır
    for (let x = 0; x < w; x++) {
      const e = tara[x * 4 + 3], f = e ? Math.pow(2, e - 136) * kat : 0, o = satirBas + x * 4;
      veri[o] = yarim(Math.min(tara[x * 4] * f, 65000)); veri[o + 1] = yarim(Math.min(tara[x * 4 + 1] * f, 65000)); veri[o + 2] = yarim(Math.min(tara[x * 4 + 2] * f, 65000)); veri[o + 3] = bir;
    }
  }
  const t = new THREE.DataTexture(veri, w, h, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.LinearSRGBColorSpace;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false; t.flipY = false; t.needsUpdate = true;
  return t;
}

// ---------------------------------------------------------------------------------------------
//  GERÇEKÇİ ARABA
//  Ölçüler eski oyuncak arabayla aynı kalır (oyun kodundaki çarpışma kutuları, kamera ve koltuk yeri bozulmasın):
//  boy ≈ 3.5 (burun -z), en ≈ 1.8, tekerlek x ±0.84, z ±1.08, yarıçap 0.35.
// ---------------------------------------------------------------------------------------------
export function gercekAracKur(O) {
  const { THREE, p, birlestir, PI } = O;
  const lerp = (a, b, t) => a + (b - a) * t;

  // Kesitler: noktalar sağ yarıdan (alt orta -> üst orta) hesaplanır, sol yarı aynalanır; kapalı halka döner.
  function halka(yari) {
    const l = yari.map(([x, y]) => [x, y]);
    for (let j = yari.length - 2; j >= 1; j--) l.push([-yari[j][0], yari[j][1]]);
    return l;
  }
  // Alt gövde: yB taban, ys omuz (kapı çizgisi), yT üst; ws eşik eni, wm omuz eni
  function govdeKesit(k) {
    const yari = [[0, k.yB], [k.ws * 0.5, k.yB], [k.ws - 0.05, k.yB], [k.ws, k.yB + 0.05]];
    for (let j = 1; j <= 3; j++) { const t = j / 3; yari.push([lerp(k.ws, k.wm, Math.sqrt(t)), lerp(k.yB + 0.05, k.ys, t)]); }
    for (let j = 1; j <= 8; j++) {
      const a = j / 8 * PI / 2, c = Math.cos(a), s = Math.sin(a);
      yari.push([k.wm * Math.sign(c) * Math.abs(c) ** (2 / 3.2), k.ys + (k.yT - k.ys) * Math.abs(s) ** (2 / 3.2)]);
    }
    yari[yari.length - 1][0] = 0;
    return halka(yari);
  }
  // Kabin: içe eğik yanlar (tumblehome), düze yakın tavan
  function kabinKesit(k) {
    const yari = [[0, k.yB], [k.wb * 0.6, k.yB], [k.wb, k.yB]];
    for (let j = 1; j <= 10; j++) {
      const a = j / 10 * PI / 2, c = Math.cos(a), s = Math.sin(a);
      const yy = k.yB + (k.yT - k.yB) * s ** (2 / 3.4);
      const sv = (yy - k.yB) / Math.max(0.001, k.yT - k.yB);
      yari.push([k.wb * c ** (2 / 3.4) * (1 - 0.2 * sv), yy]);
    }
    yari[yari.length - 1][0] = 0;
    return halka(yari);
  }
  // İstasyon değerleri arasında yumuşak (Catmull-Rom) geçiş
  function ara(ist, z) {
    let n = 0; while (n < ist.length - 2 && ist[n + 1].z < z) n++;
    const a = ist[Math.max(0, n - 1)], b = ist[n], c = ist[n + 1], d = ist[Math.min(ist.length - 1, n + 2)];
    const t = Math.min(1, Math.max(0, (z - b.z) / (c.z - b.z))), t2 = t * t, t3 = t2 * t, o = { z };
    for (const k in b) if (k !== "z") o[k] = 0.5 * ((2 * b[k]) + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t3);
    return o;
  }
  // Örgü: z boyunca istasyonlar, her istasyonda kesit halkası. jA..jB verilirse sadece o şerit (cam yaması), halka kapanmaz.
  function or(ist, kesitFn, { zA = ist[0].z, zB = ist[ist.length - 1].z, adim = 30, jA = null, jB = null, sis = 0, kapak = true } = {}) {
    const satirlar = [];
    for (let s = 0; s <= adim; s++) {
      const z = lerp(zA, zB, s / adim), k = kesitFn(ara(ist, z));
      satirlar.push(jA === null ? k : k.slice(jA, jB + 1));
    }
    const N = satirlar[0].length, halkaMi = jA === null, poz = [], ix = [];
    // şeridi biraz dışarı it (cam / tavan yamaları gövdenin üstünde kalsın)
    for (const [s, sat] of satirlar.entries()) {
      const z = lerp(zA, zB, s / adim);
      let mx = 0, my = 0; for (const [x, y] of sat) { mx += x; my += y; } mx /= N; my /= N;
      for (const [x, y] of sat) {
        const cy = halkaMi ? my : (sat[0][1] + sat[N - 1][1]) / 2 - 0.25;
        poz.push(x * (1 + sis), cy + (y - cy) * (1 + sis), z);
      }
    }
    const M = halkaMi ? N : N - 1;
    for (let s = 0; s < adim; s++) for (let j = 0; j < M; j++) {
      const a = s * N + j, b = s * N + (j + 1) % N, c = a + N, d = b + N;
      ix.push(a, b, c, b, d, c);
    }
    if (halkaMi && kapak) for (const s of [0, adim]) {      // uç kapakları
      const mer = poz.length / 3; let cx = 0, cy = 0;
      for (let j = 0; j < N; j++) { cx += poz[(s * N + j) * 3]; cy += poz[(s * N + j) * 3 + 1]; }
      poz.push(cx / N, cy / N, lerp(zA, zB, s / adim));
      for (let j = 0; j < N; j++) { const a = s * N + j, b = s * N + (j + 1) % N; if (s === 0) ix.push(mer, b, a); else ix.push(mer, a, b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3));
    g.setIndex(ix); g.computeVertexNormals();
    return g;
  }

  // ---- Model tanımları (tek tablo; yeni model = yeni satır) ----
  const MODEL = {
    // spor coupe: alçak, uzun kaput, eğimli arka cam
    spor: {
      govde: [
        { z: -1.80, yB: 0.30, ys: 0.44, yT: 0.52, ws: 0.56, wm: 0.66 },
        { z: -1.72, yB: 0.20, ys: 0.50, yT: 0.62, ws: 0.74, wm: 0.84 },
        { z: -1.50, yB: 0.19, ys: 0.56, yT: 0.70, ws: 0.78, wm: 0.89 },
        { z: -0.95, yB: 0.19, ys: 0.60, yT: 0.77, ws: 0.79, wm: 0.90 },
        { z: -0.50, yB: 0.19, ys: 0.63, yT: 0.83, ws: 0.79, wm: 0.90 },
        { z: 0.40, yB: 0.19, ys: 0.64, yT: 0.86, ws: 0.79, wm: 0.89 },
        { z: 1.15, yB: 0.19, ys: 0.66, yT: 0.88, ws: 0.79, wm: 0.90 },
        { z: 1.62, yB: 0.22, ys: 0.64, yT: 0.86, ws: 0.76, wm: 0.87 },
        { z: 1.78, yB: 0.30, ys: 0.58, yT: 0.80, ws: 0.62, wm: 0.72 }
      ],
      kabin: [
        { z: -0.56, yB: 0.80, yT: 0.81, wb: 0.80 },
        { z: -0.10, yB: 0.82, yT: 1.17, wb: 0.76 },
        { z: 0.45, yB: 0.84, yT: 1.19, wb: 0.75 },
        { z: 0.95, yB: 0.86, yT: 1.02, wb: 0.77 },
        { z: 1.30, yB: 0.86, yT: 0.87, wb: 0.78 }
      ],
      tavan: [-0.02, 0.62], on: [-0.55, -0.08], yan: [-0.40, 0.92], arka: [0.55, 1.26]
    },
    // sedan (taksi, trafik): daha dik ve uzun kabin
    sedan: {
      govde: [
        { z: -1.80, yB: 0.32, ys: 0.48, yT: 0.58, ws: 0.58, wm: 0.68 },
        { z: -1.72, yB: 0.22, ys: 0.56, yT: 0.68, ws: 0.76, wm: 0.85 },
        { z: -1.45, yB: 0.21, ys: 0.62, yT: 0.76, ws: 0.79, wm: 0.89 },
        { z: -0.85, yB: 0.21, ys: 0.66, yT: 0.83, ws: 0.80, wm: 0.90 },
        { z: -0.65, yB: 0.21, ys: 0.68, yT: 0.87, ws: 0.80, wm: 0.90 },
        { z: 0.60, yB: 0.21, ys: 0.70, yT: 0.90, ws: 0.80, wm: 0.90 },
        { z: 1.20, yB: 0.21, ys: 0.72, yT: 0.94, ws: 0.80, wm: 0.90 },
        { z: 1.62, yB: 0.24, ys: 0.70, yT: 0.92, ws: 0.77, wm: 0.87 },
        { z: 1.78, yB: 0.32, ys: 0.62, yT: 0.84, ws: 0.62, wm: 0.72 }
      ],
      kabin: [
        { z: -0.70, yB: 0.84, yT: 0.85, wb: 0.80 },
        { z: -0.25, yB: 0.86, yT: 1.30, wb: 0.77 },
        { z: 0.70, yB: 0.88, yT: 1.31, wb: 0.77 },
        { z: 1.05, yB: 0.90, yT: 1.14, wb: 0.78 },
        { z: 1.28, yB: 0.90, yT: 0.91, wb: 0.78 }
      ],
      tavan: [-0.16, 0.86], on: [-0.69, -0.20], yan: [-0.52, 1.08], arka: [0.80, 1.27]
    }
  };
  MODEL.kart = MODEL.kulup = MODEL.spor;
  MODEL.taksi = MODEL.ralli = MODEL.sedan;
  const TEKER = { x: 0.84, z: 1.08, r: 0.35, en: 0.27 };

  // v6.0 çocuk sürümü: boya canlı şeker renginde kalır (mBoya: metalik + vernik), spor / kart / kulüp modeli ÜSTÜ AÇIK (çocuk görünür),
  // taksi / ralli / trafik kapalı kabin. Boya tek ağ, kalan her şey (cam, krom, kauçuk, ışık) yüzey sistemiyle tek ağ: araba = 2 + 4 tekerlek çizimi.
  const onbellek = new Map(), al = (k, f) => { if (!onbellek.has(k)) onbellek.set(k, f()); return onbellek.get(k); };
  const acikMi = ad => ad !== "taksi" && ad !== "ralli" && ad !== "sedan", y = O.yuz, KU = new THREE.BoxGeometry(1, 1, 1);
  const TEPE = 11, BANT = 7;      // kabin kesitinde üst ortanın sırası / cam bandı (kabinKesit: 3 alt + 10 yay)
  const govdeG = ad => al("g" + ad, () => or(MODEL[ad].govde, govdeKesit, { adim: 44 }));
  const yama = (ad, zA, zB, jA, jB, sis, adim = 14) => al(["y", ad, zA, zB, jA, jB, sis].join(), () => or(MODEL[ad].govde, govdeKesit, { zA, zB, adim, jA, jB, sis }));
  const kabYama = (ad, zA, zB, jA, jB, sis, adim = 12) => al(["k", ad, zA, zB, jA, jB, sis].join(), () => or(MODEL[ad].kabin, kabinKesit, { zA, zB, adim, jA, jB, sis }));
  const boru = (nok, r, seg = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nok.map(q => new THREE.Vector3(...q))), seg, r, 8);
  const G_T = 14;      // gövde kesitinde üst ortanın sırası

  function tekerL(l, s, cx = 0, cy = 0, cz = 0, jantR = 0xdfe5ec) {      // lastik (yuvarlak omuz, sırt olukları), derin jant, 5 çift kol, disk, bijon
    const W = TEKER.en, R_ = TEKER.r, X = x => cx + s * x;
    l.push(...y("kaucuk", p(al("lastik", () => { const pr = [[0.215, -W / 2 + 0.03], [0.235, -W / 2], [0.3, -W / 2 - 0.004], [0.332, -W / 2 + 0.018], [R_, -W / 2 + 0.055], [R_, -0.045], [R_ - 0.012, -0.04], [R_ - 0.012, -0.03], [R_, -0.025], [R_, 0.025], [R_ - 0.012, 0.03], [R_ - 0.012, 0.04], [R_, 0.045], [R_, W / 2 - 0.055], [0.332, W / 2 - 0.018], [0.3, W / 2 + 0.004], [0.235, W / 2], [0.215, W / 2 - 0.03], [0.215, -W / 2 + 0.03]];
      return new THREE.LatheGeometry(pr.map(([r, q]) => new THREE.Vector2(r, q)), 36).rotateZ(PI / 2); }), 0x1b1c20, cx, cy, cz)));
    const jant = [p(al("jantCanak", () => new THREE.LatheGeometry([[0.0, -0.02], [0.17, -0.03], [0.2, 0.0], [0.212, 0.085], [0.225, 0.1]].map(([r, q]) => new THREE.Vector2(r, q)), 32).rotateZ(-PI / 2)), 0x3a3e46, X(W / 2 - 0.115), cy, cz, 0, s > 0 ? 0 : PI, 0),
      p(new THREE.TorusGeometry(0.218, 0.012, 8, 36).rotateY(PI / 2), jantR, X(W / 2 - 0.006), cy, cz), p(new THREE.CylinderGeometry(0.052, 0.06, 0.05, 18), jantR, X(W / 2 - 0.03), cy, cz, 0, 0, -s * PI / 2), p(O.kure(14), 0xffffff, X(W / 2 - 0.004), cy, cz, 0, 0, 0, 0.012, 0.03, 0.03)];
    for (let i = 0; i < 5; i++) for (const k of [-0.13, 0.13]) { const a = i * PI * 2 / 5 + k; jant.push(p(KU, jantR, X(W / 2 - 0.032), cy + Math.cos(a) * 0.128, cz + Math.sin(a) * 0.128, a + k * 0.6, 0, 0, 0.026, 0.176, 0.034)); }
    for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5 + 0.63; jant.push(p(O.sil(8), 0x8a929c, X(W / 2 - 0.012), cy + Math.cos(a) * 0.036, cz + Math.sin(a) * 0.036, 0, 0, PI / 2, 0.007, 0.02, 0.007)); }
    l.push(...y("metal", jant));
  }

  function parcalar(renk, ad) {      // → { boya: [...], kalan: [...] }
    const m = MODEL[ad], acik = acikMi(ad), sed = m === MODEL.sedan, B = [], K = [], beyaz = 0xfdfdfb, arkaZ = 1.79, onZ = -1.81, yA = sed ? 0.70 : 0.66;
    const kb = (tur, r, x, yy, z, w, h, d, rx = 0, ry = 0, rz = 0) => K.push(...y(tur, p(O.yKutu(w, h, d, Math.min(w, h, d) * 0.3), r, x, yy, z, rx, ry, rz)));
    B.push(p(govdeG(ad), renk));
    // İkiz yarış şeridi (kaput + bagaj) ve yan ince kuşak
    if (ad !== "taksi") for (const j of [-1, 1]) for (const [zA, zB] of acik ? [[-1.66, -0.62], [1.02, 1.66]] : [[-1.66, -0.76]]) B.push(p(yama(ad, zA, zB, G_T + (j > 0 ? 1 : -2), G_T + (j > 0 ? 2 : -1), 0.004), beyaz));
    if (acik) {
      K.push(...y("kumas", p(yama(ad, -0.32, 0.98, G_T - 4, G_T + 4, 0.006), 0x2b2c34)));                                    // kokpit tabanı
      K.push(...y("cam", p(kabYama(ad, m.on[0], m.on[1], TEPE + 1 - BANT, TEPE + 1 + BANT, 0.0), 0x9fd4ea)));                 // kavisli ön cam
      const g = kabYama(ad, m.on[0], m.on[1], TEPE + 1 - BANT, TEPE + 1 + BANT, 0.0).attributes.position, n = BANT * 2 + 1, son = g.count - n, ust = [], sol = [], sag = [];
      for (let i = 0; i < n; i++) ust.push([g.getX(son + i), g.getY(son + i), g.getZ(son + i)]);
      for (let i = 0; i < g.count / n; i += 3) { sol.push([g.getX(i * n), g.getY(i * n), g.getZ(i * n)]); sag.push([g.getX(i * n + n - 1), g.getY(i * n + n - 1), g.getZ(i * n + n - 1)]); }
      K.push(...y("krom", p(boru(ust, 0.017, 30), 0xe8edf2), p(boru(sol, 0.017), 0xe8edf2), p(boru(sag, 0.017), 0xe8edf2)));
      // tek kişilik kova koltuk (sürücü ortada): oturak, yan destekler, sırt, arkasında kaporta tümseği
      kb("deri", 0xf2e6d0, 0, 0.70, 0.30, 0.56, 0.12, 0.50, 0.06); kb("deri", 0xf2e6d0, 0, 0.98, 0.60, 0.56, 0.50, 0.15, 0.16);
      for (const s of [-1, 1]) { kb("deri", 0xd8c6a6, s * 0.29, 0.94, 0.53, 0.09, 0.42, 0.20, 0.16); kb("deri", 0xd8c6a6, s * 0.29, 0.75, 0.28, 0.08, 0.13, 0.46, 0.06); }
      for (const k of [-0.14, 0, 0.14]) kb("deri", 0xe2d2b4, k, 0.97, 0.522, 0.10, 0.38, 0.03, 0.16);
      B.push(p(O.kure(24), renk, 0, 0.86, 1.04, 0, 0, 0, 0.26, 0.19, 0.42));
      kb("mat", 0x25262d, 0, 0.9, -0.33, 1.3, 0.12, 0.26); K.push(...y("metal", p(O.sil(14), 0x4a4e57, 0, 0.945, -0.15, PI / 2 - 0.34, 0, 0, 0.026, 0.34, 0.026)));      // direksiyon mili (direksiyon ayrı, döner: tutus.js)
      for (const s of [-0.2, 0.2]) K.push(...y("isik", p(O.sil(20), 0xdff3ff, s, 0.965, -0.255, PI / 2 - 0.4, 0, 0, 0.06, 0.012, 0.06)), ...y("krom", p(O.simit(0.063, 0.008), 0xe8edf2, s, 0.967, -0.25, -0.4)));
      if (ad !== "kulup") {      // arka kanat
        for (const s of [-1, 1]) { kb("metal", 0x343841, s * 0.55, 0.98, 1.55, 0.04, 0.28, 0.16, -0.2); B.push(p(O.yKutu(0.035, 0.18, 0.4, 0.014), renk, s * 0.87, 1.14, 1.58, -0.08)); }
        B.push(p(govdeOr(THREE, [{ z: -0.17, w: 0.87, h: 0.012, y: 0.0 }, { z: -0.08, w: 0.87, h: 0.034, y: 0.012 }, { z: 0.08, w: 0.87, h: 0.022, y: 0.02 }, { z: 0.19, w: 0.87, h: 0.006, y: 0.045 }], { n: 8, adim: 12, seg: 36 }), renk, 0, 1.13, 1.57));
      }
    } else {
      B.push(p(al("kab" + ad, () => or(m.kabin, kabinKesit, { adim: 30 })), renk));
      const ks = 24;
      K.push(...y("cam", p(kabYama(ad, m.on[0], m.on[1], TEPE + 1 - BANT, TEPE + 1 + BANT, 0.012), 0x1b2a33), p(kabYama(ad, m.arka[0], m.arka[1], TEPE + 1 - BANT, TEPE + 1 + BANT, 0.012), 0x1b2a33)));
      for (const [zA, zB] of [[m.yan[0], 0.2], [0.29, m.yan[1]]]) K.push(...y("cam", p(kabYama(ad, zA, zB, 3, 9, 0.012), 0x1b2a33), p(kabYama(ad, zA, zB, ks - 9 , ks - 3, 0.012), 0x1b2a33)));
      if (ad === "taksi") {
        kb("mat", 0x2a2c32, 0, m.kabin[2].yT + 0.02, 0.25, 0.56, 0.04, 0.24); K.push(...y("isik", p(O.yKutu(0.5, 0.15, 0.19, 0.05), 0xfff2b8, 0, m.kabin[2].yT + 0.11, 0.25)));
        for (const s of [-1, 1]) for (let i = 0; i < 16; i++) for (const k of [0, 1]) if ((i + k) % 2) K.push(...y("boya", p(KU, 0x1d1e24, s * 0.905, 0.6 + k * 0.055, -0.66 + i * 0.09, 0, 0, 0, 0.012, 0.055, 0.09)));      // damalı kuşak
      } else if (ad === "ralli") for (const x of [-0.4, 0.4]) K.push(...y("metal", p(O.sil(12), 0xc9d0d8, x, m.kabin[2].yT + 0.05, 0.3, PI / 2, 0, 0, 0.018, 0.95, 0.018)));
    }
    for (const s of [-1, 1]) {
      // ayna, kapı çizgisi, kol, marşpiyel, çamurluk dudağı
      B.push(p(O.kure(18), renk, s * 0.97, m.kabin[0].yB + 0.13, m.kabin[0].z + 0.3, 0, 0, 0, 0.1, 0.066, 0.075)); kb("mat", 0x23252c, s * 0.87, m.kabin[0].yB + 0.08, m.kabin[0].z + 0.31, 0.14, 0.028, 0.05);
      K.push(...y("krom", p(O.kure(16), 0xe9f1f7, s * 0.97, m.kabin[0].yB + 0.13, m.kabin[0].z + 0.335, 0, 0, 0, 0.082, 0.05, 0.06)));
      for (const z of [-0.42, 0.62]) K.push(...y("mat", p(KU, 0x1c1d22, s * 0.893, 0.52, z, 0, 0, 0, 0.012, 0.44, 0.012)));
      kb("krom", 0xe8edf2, s * 0.905, 0.66, 0.42, 0.022, 0.028, 0.15); kb("mat", 0x23252c, s * 0.82, 0.225, 0, 0.09, 0.075, 1.3);
      for (const z of [-TEKER.z, TEKER.z]) K.push(...y("mat", p(al("kemer", () => new THREE.TorusGeometry(TEKER.r + 0.055, 0.032, 10, 28, PI).rotateY(PI / 2)), 0x23252c, s * 0.872, TEKER.r, z), p(al("oyuk", () => new THREE.CylinderGeometry(TEKER.r + 0.05, TEKER.r + 0.05, 0.05, 28, 1, false, 0, PI).rotateZ(PI / 2).rotateX(-PI / 2)), 0x101114, s * 0.868, TEKER.r, z)));
      // far: krom yuva, ışıklı mercek, sinyal; arka stop: yuvarlak ikili lamba; egzoz
      K.push(...y("krom", p(O.kure(20), 0xdfe6ec, s * 0.58, yA - 0.03, onZ + 0.1, 0, s * 0.35, 0, 0.17, 0.115, 0.07)), ...y("isik", p(O.kure(20), 0xfff8e2, s * 0.58, yA - 0.03, onZ + 0.065, 0, s * 0.35, 0, 0.125, 0.082, 0.065), p(O.kure(12), 0xffa726, s * 0.77, yA - 0.06, onZ + 0.17, 0, s * 0.8, 0, 0.05, 0.035, 0.03)));
      for (const [dx, r] of [[0.44, 0.075], [0.62, 0.085]]) K.push(...y("krom", p(O.simit(r, 0.013), 0xe8edf2, s * dx, yA + 0.05, arkaZ - 0.02 - (dx - 0.44) * 0.12)), ...y("isik", p(O.kure(18), dx > 0.5 ? 0xff2436 : 0xff5a2a, s * dx, yA + 0.05, arkaZ - 0.035 - (dx - 0.44) * 0.12, 0, 0, 0, r, r, 0.035)));
      K.push(...y("krom", p(al("egzoz", () => new THREE.CylinderGeometry(0.05, 0.05, 0.16, 20, 1, true).rotateX(PI / 2)), 0xe8edf2, s * 0.42, 0.27, arkaZ), p(O.simit(0.05, 0.008), 0xe8edf2, s * 0.42, 0.27, arkaZ + 0.08)), ...y("mat", p(O.sil(16), 0x0d0e10, s * 0.42, 0.27, arkaZ + 0.03, PI / 2, 0, 0, 0.046, 0.02, 0.046)));
    }
    // tamponlar, ızgara, plaka, difüzör, amblem
    K.push(...y("krom", p(boru([[-0.84, 0.36, 1.58], [-0.6, 0.36, 1.8], [0, 0.36, 1.835], [0.6, 0.36, 1.8], [0.84, 0.36, 1.58]], 0.045, 36), 0xe8edf2), p(boru([[-0.86, 0.33, -1.56], [-0.6, 0.33, -1.8], [0, 0.33, -1.85], [0.6, 0.33, -1.8], [0.86, 0.33, -1.56]], 0.045, 36), 0xe8edf2)));
    kb("mat", 0x131419, 0, 0.49, onZ + 0.05, 0.66, 0.15, 0.06); for (let i = 0; i < 4; i++) K.push(...y("krom", p(KU, 0xdfe6ec, 0, 0.44 + i * 0.034, onZ + 0.018, 0, 0, 0, 0.62, 0.01, 0.02)));
    kb("mat", 0x1d1f25, 0, 0.25, arkaZ - 0.05, 1.25, 0.11, 0.1); for (let i = -2; i <= 2; i++) kb("mat", 0x2b2e36, i * 0.14, 0.22, arkaZ, 0.02, 0.1, 0.14);
    for (const z of [arkaZ + 0.045, onZ - 0.045]) { kb("boya", 0xffffff, 0, z > 0 ? 0.5 : 0.37, z > 0 ? arkaZ - 0.005 : z, 0.44, 0.12, 0.018); K.push(...y("boya", p(KU, 0x2456c8, -0.19, z > 0 ? 0.5 : 0.37, z > 0 ? arkaZ + 0.006 : z - 0.009, 0, 0, 0, 0.045, 0.1, 0.006), ...[-0.1, -0.04, 0.05, 0.11, 0.17].map(x => p(KU, 0x22232a, x, z > 0 ? 0.5 : 0.37, z > 0 ? arkaZ + 0.006 : z - 0.009, 0, 0, 0, 0.034, 0.062, 0.006)))); }
    K.push(...y("krom", p(O.sil(20), 0xe8edf2, 0, yA + 0.0, onZ + 0.09, 1.2, 0, 0, 0.05, 0.02, 0.05)));
    return { boya: B, kalan: K };
  }
  const modelAd = tur => MODEL[tur] ? tur : "spor";
  const tekerGeo = s => al("teker" + s, () => { const l = []; tekerL(l, s); return birlestir(l); });
  function arabaYap(renk, tur = "spor") {
    const ad = modelAd(tur), g = new THREE.Group(), anahtar = ad + "/" + (renk?.oyuncu !== undefined ? "o" + renk.oyuncu + new THREE.Color(renk).getHex() : new THREE.Color(renk).getHex());
    const P = al("p" + anahtar, () => birlestir(parcalar(renk, ad).boya)), Q = al("q" + ad, () => birlestir(parcalar(0xffffff, ad).kalan));
    g.userData.kapaliArac = !acikMi(ad); g.userData.tekerler = [];
    for (const [geo, mat] of [[P, O.mBoya], [Q, O.mPlastik]]) { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m); }
    if (acikMi(ad)) {      // sürücü yeri + dönen direksiyon
      const d = O.tut.direksiyonYap({ r: 0.16 }); d.g.position.set(0, 1.0, 0.0); d.g.rotation.x = -0.42; g.add(d.g);
      O.tut.surucuYeri(g, 0, 0.83, 0.33, { olcek: 0.72, direk: d });
    }
    for (const s of [-1, 1]) for (const z of [-TEKER.z, TEKER.z]) { const t = new THREE.Mesh(tekerGeo(s), O.mPlastik); t.position.set(s * TEKER.x, TEKER.r, z); t.castShadow = true; g.add(t); g.userData.tekerler.push({ m: t, r: TEKER.r }); }
    return g;
  }
  const trafikAraba = (renk, tur = "ralli") => arabaYap(renk, tur);
  // Tek ağlı araba (yarış trafiği havuzu): boya parçaları da yüzey sistemindeki "vernik" ile
  function arabaGeo(renk, ustu = true) {
    const ad = ustu ? "ralli" : "spor", { boya, kalan } = parcalar(renk, ad), l = [...y("vernik", boya), ...kalan];
    for (const s of [-1, 1]) for (const z of [-TEKER.z, TEKER.z]) tekerL(l, s, s * TEKER.x, TEKER.r, z);
    return birlestir(l);
  }
  const boya = r => r;

  return { arabaYap, trafikAraba, arabaGeo, boya, MODEL, tekerL };
}

// ---------------------------------------------------------------------------------------------
//  GERÇEKÇİ ÇİM DOKUSU (kodla): kesintisiz gürültü lekeleri (koyu yeşil, zeytin, kuru sarımsı), binlerce ince çim teli.
//  Oyuncak papatyaları ve parlak yeşil yok. dokuYap(w, h, ciz, tx, ty) ile döşenir.
// ---------------------------------------------------------------------------------------------
export function gercekCimDoku(dokuYap, tx, ty) {
  return dokuYap(512, 512, (c, w, h) => {
    let t = 4242; const r = () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296;
    const n = 32, grid = Float32Array.from({ length: n * n }, r);
    const gur = (x, y, k) => {      // döşenebilir değer gürültüsü
      x *= k; y *= k; const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      const a = fx * fx * (3 - 2 * fx), b = fy * fy * (3 - 2 * fy), v = (i, j) => grid[((iy + j) % k) * n + (ix + i) % k];
      return (v(0, 0) * (1 - a) + v(1, 0) * a) * (1 - b) + (v(0, 1) * (1 - a) + v(1, 1) * a) * b;
    };
    const img = c.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h, leke = 0.24 * gur(u, v, 5) + 0.4 * gur(u, v, 13) + 0.36 * gur(u, v, 31), kuru = Math.max(0, gur(u + 0.37, v + 0.11, 11) - 0.62) * 1.3;
      const ton = 0.72 + leke * 0.5 + (r() - 0.5) * 0.18, o = (y * w + x) * 4;
      img.data[o] = (84 + kuru * 58) * ton; img.data[o + 1] = (138 + kuru * 22) * ton; img.data[o + 2] = (48 + kuru * 14) * ton; img.data[o + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    c.lineCap = "round";
    for (let i = 0; i < 9000; i++) {
      const x = r() * w, y = r() * h, boy = 3 + r() * 7, a = -Math.PI / 2 + (r() - 0.5) * 0.9, acik = r() > 0.55;
      c.strokeStyle = acik ? `rgba(${150 + r() * 50},${205 + r() * 35},${84 + r() * 34},${0.18 + r() * 0.2})` : `rgba(28,${76 + r() * 24},20,${0.22 + r() * 0.2})`;
      c.lineWidth = 0.6 + r() * 0.8;
      for (const ox of [0, x + boy > w ? -w : 0]) { c.beginPath(); c.moveTo(x + ox, y); c.lineTo(x + ox + Math.cos(a) * boy, y + Math.sin(a) * boy); c.stroke(); }
    }
  }, tx, ty);
}

// Yol yüzeyi (bütün yol oyunları): ince agrega taneleri, tekerlek izi, yama ve kılcal çatlak. ciz2d: şerit çizgilerini üstüne oyun çizer
export function asfaltCiz(c, w, h, serit = 0, renk = [92, 97, 108]) {
  let t = 5501; const r = () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296, im = c.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / w, i = (y * w + x) * 4, iz = serit ? 0.07 * Math.max(0, Math.cos((u * serit % 1 - 0.5) * 12.566)) : 0, a = r(), k = 1 - iz + 0.05 * Math.sin(u * 23 + 2 * Math.sin(y / h * 6.283)) * Math.sin(y / h * 12.566) + (a > 0.94 ? 0.3 : a < 0.08 ? -0.26 : (r() - 0.5) * 0.16);
    im.data[i] = renk[0] * k; im.data[i + 1] = renk[1] * k; im.data[i + 2] = renk[2] * k; im.data[i + 3] = 255;
  }
  c.putImageData(im, 0, 0);
  for (let i = 0; i < 7; i++) { let x = r() * w, y = r() * h; c.strokeStyle = "rgba(24,25,30,.42)"; c.lineWidth = 0.8 + r() * 0.8; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) c.lineTo(x += (r() - 0.5) * 26, y += (r() - 0.35) * 22); c.stroke(); }
}
// Boya çizgisi: kenarı hafif aşınmış
export function yolCizgi(c, x, y, w, h, renk = "#f4f5f2") {
  c.fillStyle = renk; c.fillRect(x, y, w, h); let t = 97 + Math.round(x); const r = () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < w * h / 26; i++) { c.fillStyle = "rgba(96,100,110,.34)"; c.fillRect(x + r() * w, y + r() * h, 1 + r() * 1.6, 1 + r() * 2); }
}

// Ortak gerçekçi zemin dokuları (iç / dış mekân tabanı). tur: parke, beton, toprak, asfalt, kum, kar, ay.
// Hepsi döşenebilir (kenarları birbirine uyar), tek tablo + tek çizim yolu.
const ZEMIN_TUR = {
  parke:  { renk: [118, 82, 52],  oyna: 0.22, kum: 0.04 },
  beton:  { renk: [138, 136, 130], oyna: 0.12, kum: 0.07 },
  toprak: { renk: [104, 84, 62],  oyna: 0.20, kum: 0.16 },
  asfalt: { renk: [74, 75, 77],   oyna: 0.10, kum: 0.20 },
  kum:    { renk: [196, 172, 128], oyna: 0.10, kum: 0.10 },
  kar:    { renk: [226, 232, 238], oyna: 0.06, kum: 0.03 },
  ay:     { renk: [132, 130, 126], oyna: 0.14, kum: 0.14 }
};
export function gercekZeminDoku(dokuYap, tur, tx, ty) {
  const A = ZEMIN_TUR[tur] || ZEMIN_TUR.beton;
  return dokuYap(512, 512, (c, w, h) => {
    let t = 9157 + tur.length * 131; const r = () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296;
    const n = 64, grid = Float32Array.from({ length: n * n }, r);
    const gur = (x, y, k) => {
      x *= k; y *= k; const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      const a = fx * fx * (3 - 2 * fx), b = fy * fy * (3 - 2 * fy), v = (i, j) => grid[((iy + j) % k) * n + (ix + i) % k];
      return (v(0, 0) * (1 - a) + v(1, 0) * a) * (1 - b) + (v(0, 1) * (1 - a) + v(1, 1) * a) * b;
    };
    const img = c.createImageData(w, h), [R0, G0, B0] = A.renk;
    const TAHTA = 6, tahtaBoy = [0.5, 0.75, 1, 0.6, 0.9, 0.7];      // parke: 6 sıra, kaydırılmış ek yerleri
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h, o = (y * w + x) * 4;
      let ton = 1 + (0.55 * gur(u, v, 4) + 0.3 * gur(u, v, 11) + 0.15 * gur(u, v, 29) - 0.5) * A.oyna * 2 + (r() - 0.5) * A.kum;
      if (tur === "parke") {
        const sira = Math.floor(u * TAHTA), su = u * TAHTA - sira, uz = tahtaBoy[sira], vv = (v + sira * 0.37) % 1;
        const parca = Math.floor(vv / uz * 2), pv = (vv / uz * 2) % 1;
        const kimlik = grid[(sira * 7 + parca * 13) % (n * n)];
        ton *= 0.86 + kimlik * 0.3;
        ton *= 1 + Math.sin((su * 9 + gur(u, v, 8) * 3.5 + kimlik * 6) * Math.PI * 2) * 0.05;      // damar
        if (su < 0.018 || su > 0.982 || pv < 0.006) ton *= 0.55;                                      // derz
      } else if (tur === "beton") {
        const kx = (u * 2) % 1, ky = (v * 2) % 1;
        if (kx < 0.004 || ky < 0.004) ton *= 0.7;                                                     // kesim derzi
        ton *= 1 - Math.max(0, gur(u + 0.2, v + 0.5, 3) - 0.62) * 0.35;                               // nem lekesi
      } else if (tur === "kum") {
        ton *= 1 + Math.sin((v * 22 + gur(u, v, 5) * 4) * Math.PI * 2) * 0.05;                        // rüzgâr dalgası
      } else if (tur === "kar") {
        ton *= 1 + (gur(u, v, 6) - 0.5) * 0.08;
      }
      img.data[o] = Math.min(255, R0 * ton); img.data[o + 1] = Math.min(255, G0 * ton);
      img.data[o + 2] = Math.min(255, B0 * ton * (tur === "kar" ? 1.02 : 1)); img.data[o + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    const tane = { toprak: 2600, asfalt: 3800, ay: 1400, kum: 900, beton: 500 }[tur] || 0;      // çakıl / taneler
    for (let i = 0; i < tane; i++) {
      const x = r() * w, y = r() * h, s = 0.6 + r() ** 3 * (tur === "toprak" ? 3.2 : 1.6), a = r() > 0.5;
      c.fillStyle = a ? "rgba(235,228,215,0.22)" : "rgba(20,18,16,0.25)";
      c.beginPath(); c.ellipse(x, y, s, s * (0.6 + r() * 0.4), r() * 3, 0, Math.PI * 2); c.fill();
    }
    if (tur === "ay") for (let i = 0; i < 26; i++) {      // küçük kraterler
      const x = 20 + r() * (w - 40), y = 20 + r() * (h - 40), s = 4 + r() ** 2 * 16;
      c.fillStyle = "rgba(30,30,30,0.18)"; c.beginPath(); c.arc(x + s * 0.15, y + s * 0.15, s, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "rgba(230,230,225,0.25)"; c.lineWidth = s * 0.18; c.beginPath(); c.arc(x - s * 0.1, y - s * 0.1, s, Math.PI * 0.9, Math.PI * 1.9); c.stroke();
    }
  }, tx, ty);
}

// Ortak gövde örücü (araçlar, tekne, denizaltı, uzay gemisi, lokomotif): z boyunca istasyonlar, her istasyonda
// süperelips kesit (n: 2 = elips, büyüdükçe köşeli kutu). ist: [{ z, w (yarı en), h (yarı yükseklik), y (merkez) , n? }]
// İstasyonlar arası Catmull-Rom ile yumuşar; uçlar kapanır. Tek çizim çağrısı için p()/birlestir ile kullanılır.
export function govdeOr(THREE, ist, { n = 2.4, adim = 32, seg = 28, alt = 1 } = {}) {
  const ara = (z) => {
    let i = 0; while (i < ist.length - 2 && ist[i + 1].z < z) i++;
    const a = ist[Math.max(0, i - 1)], b = ist[i], c = ist[i + 1], d = ist[Math.min(ist.length - 1, i + 2)];
    const t = Math.min(1, Math.max(0, (z - b.z) / (c.z - b.z))), t2 = t * t, t3 = t2 * t, o = {};
    for (const k of ["w", "h", "y", "n"]) {
      const A = a[k] ?? (k === "n" ? n : 0), B = b[k] ?? (k === "n" ? n : 0), C = c[k] ?? (k === "n" ? n : 0), D = d[k] ?? (k === "n" ? n : 0);
      o[k] = Math.max(k === "w" || k === "h" ? 0.001 : -1e9, 0.5 * (2 * B + (-A + C) * t + (2 * A - 5 * B + 4 * C - D) * t2 + (-A + 3 * B - 3 * C + D) * t3));
    }
    return o;
  };
  const z0 = ist[0].z, z1 = ist[ist.length - 1].z, poz = [], ix = [];
  for (let s = 0; s <= adim; s++) {
    const z = z0 + (z1 - z0) * s / adim, k = ara(z), e = 2 / k.n;
    for (let j = 0; j < seg; j++) {
      const a = j / seg * Math.PI * 2, c = Math.cos(a), si = Math.sin(a);
      const x = k.w * Math.sign(c) * Math.abs(c) ** e, yy = k.h * Math.sign(si) * Math.abs(si) ** e * (si < 0 ? alt : 1);
      poz.push(x, k.y + yy, z);
    }
  }
  for (let s = 0; s < adim; s++) for (let j = 0; j < seg; j++) {
    const a = s * seg + j, b = s * seg + (j + 1) % seg, c = a + seg, d = b + seg;
    ix.push(a, b, c, b, d, c);
  }
  for (const s of [0, adim]) {
    const m = poz.length / 3, k = ara(s ? z1 : z0); poz.push(0, k.y, s ? z1 : z0);
    for (let j = 0; j < seg; j++) { const a = s * seg + j, b = s * seg + (j + 1) % seg; if (s) ix.push(m, a, b); else ix.push(m, b, a); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3));
  g.setIndex(ix); g.computeVertexNormals();
  const uv = new Float32Array(poz.length / 3 * 2); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}
