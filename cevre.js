// Interactive Game — ORTAK 3D DOĞA VE ÇEVRE KÜTÜPHANESİ
// Tüm oyunlarda aynı yüksek kaliteli ağaçlar (yapraklı meşe, çam, palmiye), çalılar, kayalar, evler,
// tekerlekler, koniler, çitler, sokak lambaları, bulutlar ve temalı ufuk dekorları buradan gelir.
import kaplamaKur from "./kaplama.js";
import { dogaKur } from "./doga.js";
import { gercekAracKur, gercekCimDoku, asfaltCiz, yolCizgi } from "./gercekci.js";
import { cimenKur } from "./cimen.js";

export default function cevreKur(O) {
  const { THREE, R, PI, p, sil, kure, koni, simit, yKutu, birlestir, mPlastik, mBoya, mMetal, mCelik, mCam, mParlak } = O;
  const kaplama = kaplamaKur(O);
  const BOX = new THREE.BoxGeometry(1, 1, 1);
  const kutu = (l, renk, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) => l.push(p(BOX, renk, x, y, z, rx, ry, rz, w, h, d));
  const silL = (l, renk, x, y, z, r, h, rx = 0, rz = 0, seg = 14) => l.push(p(sil(seg), renk, x, y, z, rx, 0, rz, r, h, r));
  const kureL = (l, renk, x, y, z, sx, sy, sz, seg = 12) => l.push(p(kure(seg), renk, x, y, z, 0, 0, 0, sx, sy, sz));
  const koniL = (l, renk, x, y, z, r, h, seg = 10) => l.push(p(koni(seg), renk, x, y, z, 0, 0, 0, r, h, r));

  // Parlak yüzeyler (cam, boyalı metal) oyunlara özgü kalır.
  const dogal = O.yuzeyli(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, envMapIntensity: 0.5 }));
  const doga = O.doga || (O.doga = dogaKur(THREE, { ince: O.dogaInce })), { y: yz } = { y: O.yuz };
  const mid = new THREE.Vector3(), yon = new THREE.Vector3(), dikey = new THREE.Vector3(0, 1, 0);
  const donus = new THREE.Euler(), yerelDonus = new THREE.Euler(0, 0, 0, "YXZ"), q = new THREE.Quaternion();
  const dalGeo = O.N.tonla(new THREE.CylinderGeometry(0.5, 1, 1, 12, 3), (x, y, z) => { const a = Math.atan2(z, x), v = 0.8 + 0.2 * Math.sin(a * 5 + y * 3) * Math.sin(a * 3 - y * 5); return [v, v * 0.98, v * 0.95]; }); dalGeo.userData.yuz = "ahsap";
  function dal(l, renk, ax, ay, az, bx, by, bz, r) {
    yon.set(bx - ax, by - ay, bz - az);
    const boy = yon.length();
    donus.setFromQuaternion(q.setFromUnitVectors(dikey, yon.normalize()));
    mid.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    l.push(p(dalGeo, renk, mid.x, mid.y, mid.z, donus.x, donus.y, donus.z, r, boy, r));
  }
  const boruGeo = new THREE.CylinderGeometry(1, 1, 1, 12);
  function boruL(l, renk, ax, ay, az, bx, by, bz, r) {
    yon.set(bx - ax, by - ay, bz - az);
    const boy = yon.length();
    if (boy <= 1e-5) return;
    donus.setFromQuaternion(q.setFromUnitVectors(dikey, yon.normalize()));
    l.push(p(boruGeo, renk, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2,
      donus.x, donus.y, donus.z, r, boy, r));
  }
  const yuzeyler = new Map();
  function yuzey(tur, en, boy = en, renk = 0xffffff) {
    const anahtar = [tur, en, boy, renk].join("/");
    if (yuzeyler.has(anahtar)) return yuzeyler.get(anahtar);
    if (tur === "cim" || tur === "asfalt") {      // çim ve asfalt bütün oyunlarda aynı doku
      const d = tur === "cim" ? gercekCimDoku(O.dokuYap, en / 9, boy / 9) : O.dokuYap(512, 512, (c, w, h) => asfaltCiz(c, w, h), en / 7, boy / 7);
      const m = new THREE.MeshStandardMaterial({ map: d, bumpMap: d, bumpScale: tur === "cim" ? 0.5 : 0.25, roughness: 0.9, envMapIntensity: 0.35 });
      kaplama.uygula(m, tur); yuzeyler.set(anahtar, m); return m;
    }
    const taban = { cim: "#659735", tas: "#8b867a", asfalt: "#777b85", kum: "#b5a172", salon: "#828b9e" }[tur];
    const doku = O.dokuYap(256, 256, (c, w, h) => {
      let tohum = 8471;
      const r = () => (tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0) / 4294967296;
      c.fillStyle = taban; c.fillRect(0, 0, w, h);
      const renkler = tur === "cim" ? [0xa3bb55, 0x3f6529, 0x7fa53a]
        : tur === "kum" ? [0xe9c27a, 0x8e673d, 0xd6a55e] : [0xe3dfd1, 0x54515e, 0xa29d91];
      for (let i = 0; i < 18000; i++) {
        const x = Math.floor(r() * w), y = Math.floor(r() * h);
        c.globalAlpha = i < 200 ? 0.06 : 0.16 + r() * 0.3;
        c.fillStyle = "#" + renkler[i % 3].toString(16);
        const a = i < 200 ? 12 + Math.floor(r() * 34) : 1 + Math.floor(r() * 3);
        const b = i < 200 ? 8 + Math.floor(r() * 20) : 1 + Math.floor(r() * (tur === "cim" ? 4 : 2));
        c.fillRect(x, y, a, b);
        if (x + a > w) c.fillRect(x - w, y, a, b);
        if (y + b > h) c.fillRect(x, y - h, a, b);
        if (x + a > w && y + b > h) c.fillRect(x - w, y - h, a, b);
      }
      c.globalAlpha = 1;
      if (tur === "cim") {
        for (let i = 0; i < 1450; i++) {
          const x = r() * w, y = r() * h;
          c.strokeStyle = i % 2 ? "#bdc95755" : "#364d2973"; c.lineWidth = 0.63;
          c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 0.5, y - 1.3, x + r() * 3 - 1.5, y - 4); c.stroke();
        }
      }
    }, en / 12, boy / 12);
    const m = new THREE.MeshStandardMaterial({ color: renk, map: doku, bumpMap: doku, bumpScale: tur === "cim" ? 0.12 : 0.065, roughness: 0.91, envMapIntensity: 0.25 });
    kaplama.uygula(m, tur);
    yuzeyler.set(anahtar, m);
    return m;
  }

  // v6.0: bütün oyunların ağacı, çalısı, çiçeği, kayası ve bulutu buradan. Yaprak / iğne / tel geometrileri doga.js'te, kaya nesne.js'te.
  let kaba = false;      // uzak / kayan şeritler kurulurken: hafif taç, dal ve kaya
  const kabaIle = f => (...a) => { const e = kaba; kaba = true; try { return f(...a); } finally { kaba = e; } };
  const { tacMini, camKaba, tacGeo, tacKaba, camKatGeo, camKarGeo, palmiyeYaprakGeo, cimenGeo, papatyaGeo, laleGeo, bulutGeo, bulutKucuk } = doga;
  const tasGeo = O.N.kayaGeo;
  const _ton = new THREE.Color(), tonK = (r, k) => _ton.set(r).multiplyScalar(k).getHex();
  // Taç renkleri (alttan üste): taze yeşil, zümrüt, limon yeşili; "cicek" pembe baharlık, "guz" sonbahar
  const TAC = {
    taze: [0x2f7a2c, 0x3f8f31, 0x55a338, 0x72b843, 0x93cb52], zumrut: [0x1f6a3c, 0x2b7f45, 0x3b934c, 0x54a957, 0x79c06a], limon: [0x4c8a24, 0x629f2b, 0x7cb436, 0x9ac744, 0xb8d85c],
    cicek: [0xd86a92, 0xe683a6, 0xf09ab8, 0xf7b3ca, 0xfdd0de], guz: [0xb8481c, 0xcf6420, 0xe08327, 0xeda132, 0xf5c04a]
  };
  const TAC_SIRA = ["taze", "zumrut", "taze", "limon"];

  // 1) YAPRAKLI AĞAÇ: köklü eğik gövde, çatallanan dallar, dal uçlarında yaprak kümeleri + tepe
  function yaprakAgacParca(l, x = 0, z = 0, s = 1, meyve = false, tur = null) {
    const h = Math.abs(Math.round(x * 3 + z * 5)), faz = x * 0.22 + z * 0.13, govde = [0x7a5c42, 0x6c523d, 0x86684c][h % 3], T = TAC[tur || TAC_SIRA[h % 4]];
    const eg = 0.1 * Math.sin(faz * 3), tx = x + eg * s, tz = z + 0.08 * Math.cos(faz * 5) * s;
    dal(l, govde, x, -0.05, z, x + eg * 0.5 * s, 1.35 * s, z, 0.27 * s); dal(l, govde, x + eg * 0.5 * s, 1.28 * s, z, tx, 2.7 * s, tz, 0.15 * s);
    for (let i = 0; i < 5; i++) {
      const a = faz + i * 2.39996, dx = Math.cos(a) * s, dz = Math.sin(a) * s, y = (2.1 + i * 0.23) * s;
      dal(l, tonK(govde, 0.9), x + dx * 0.5, -0.03, z + dz * 0.5, x, 0.46 * s, z, 0.13 * s);
      dal(l, govde, x + eg * 0.6 * s, y - 0.8 * s, z, x + dx * 0.98, y + 0.05 * s, z + dz * 0.98, 0.1 * s);
      for (let j = 0; j < 3; j++) {
        const b = a + j * 2.39996, k = 0.62 + j * 0.06;
        l.push(p(kaba ? tacKaba : tacGeo, T[Math.min(4, i + (j === 2 ? 1 : 0))], x + dx * 0.86 + Math.cos(b) * 0.36 * s, y + (0.05 + (j % 2) * 0.4) * s, z + dz * 0.86 + Math.sin(b) * 0.32 * s, 0.23, b, (j - 1) * 0.26, k * s, k * 0.9 * s, k * s));
      }
    }
    l.push(p(kaba ? tacKaba : tacGeo, T[4], tx, 3.28 * s, tz, 0, faz, 0, 0.8 * s, 0.72 * s, 0.78 * s), p(kaba ? tacKaba : tacGeo, T[2], tx, 2.62 * s, tz, 0, faz + 1, 0, 0.92 * s, 0.7 * s, 0.92 * s));
    if (meyve) for (let i = 0; i < 9; i++) {      // elma: saplı, iki tonlu
      const a = faz + i * 2.4, y = (2.0 + (i * 0.618 % 1) * 1.35) * s, r = (1.36 - Math.abs(y / s - 2.45) * 0.42) * s, ex = x + Math.cos(a) * r, ez = z + Math.sin(a) * r;
      l.push(...yz("parlak", p(kure(12), i % 3 ? 0xd8262c : 0xe8622f, ex, y, ez, 0, 0, 0, 0.1 * s, 0.094 * s, 0.1 * s)), p(sil(6), 0x5a3d22, ex, y + 0.11 * s, ez, 0.2, 0, 0.2, 0.008 * s, 0.07 * s, 0.008 * s));
    }
  }

  // 2) ÇAM: ince uzun gövde + yedi kat sarkık iğneli dal; karlı türde dalların üstünde kar yükü
  function camAgacParca(l, x = 0, z = 0, s = 1, karli = false) {
    const h = Math.abs(Math.round(x * 5 + z * 3)), R0 = [[0x1d5a35, 0x3f8f4c], [0x23633a, 0x4f9a4a], [0x1b5440, 0x3a8a5e]][h % 3], a = new THREE.Color(R0[0]), b = new THREE.Color(R0[1]);
    dal(l, 0x6b4a30, x, -0.05, z, x, 4.0 * s, z, 0.2 * s);
    for (let i = 0; i < 4; i++) { const f = i * 1.6 + h; dal(l, 0x5f4129, x + Math.cos(f) * 0.36 * s, -0.03, z + Math.sin(f) * 0.36 * s, x, 0.34 * s, z, 0.09 * s); }
    const kat = [[1.05, 1.42, 1.15], [1.6, 1.26, 1.08], [2.14, 1.08, 1.0], [2.66, 0.9, 0.94], [3.14, 0.71, 0.86], [3.58, 0.51, 0.76], [3.98, 0.31, 0.68]];
    kat.forEach(([y, r, b2, ], i) => {
      const rk = a.clone().lerp(b, i / 6).getHex();
      l.push(p(kaba ? camKaba : camKatGeo, rk, x, y * s, z, 0, i * 1.1 + h, 0, r * s, b2 * s, r * s));
      if (karli) l.push(p(camKarGeo, 0xf3f8fd, x, (y + 0.085) * s, z, 0, i * 1.1 + h, 0, r * 0.93 * s, b2 * 0.98 * s, r * 0.93 * s));
    });
  }

  // 3) PALMİYE: halkalı kıvrık gövde, hindistan cevizleri, iki kat sarkan yaprak
  function palmiyeParca(l, x = 0, z = 0, s = 1) {
    let px = 0, py = -0.05;
    for (let i = 0; i < 11; i++) {
      const t = (i + 1) / 11, nx = 0.56 * t * t, ny = 3.15 * t, r = (0.23 - 0.1 * t + (i ? 0 : 0.05)) * s;
      dal(l, i % 2 ? 0xa88560 : 0x94724f, x + px * s, py * s, z, x + nx * s, (ny + 0.05) * s, z, r * 1.12); px = nx; py = ny;
    }
    const tx = x + 0.56 * s, ty = 3.18 * s;
    for (let i = 0; i < 4; i++) { const a = i * 1.7; l.push(p(kure(12), i % 2 ? 0x6b4526 : 0x7f9a3a, tx + Math.cos(a) * 0.2 * s, ty - 0.12 * s, z + Math.sin(a) * 0.2 * s, 0, 0, 0, 0.13 * s, 0.15 * s, 0.13 * s)); }
    for (let i = 0; i < 15; i++) {
      const a = i * 2.39996, ust = i % 3, b = (1.95 - ust * 0.22 + (i % 2) * 0.12) * s;
      l.push(p(palmiyeYaprakGeo, [0x3f8a35, 0x57a03c, 0x7ab84a][ust], tx, ty + (0.05 + ust * 0.09) * s, z, 0, a, 0.02 + ust * 0.28, b, b, b * 1.15));
    }
  }

  // Önbellekli tekil ağaç BufferGeometry'leri (okcu, tank, oyunlar, oyunlar2 vb. InstancedMesh veya Mesh için)
  let _yaprakGeo = null, _camGeo = null, _camKarliGeo = null, _palmiyeGeo = null;
  const yaprakAgacGeo = () => _yaprakGeo || (_yaprakGeo = (() => { const l = []; yaprakAgacParca(l, 0, 0, 1, true); return birlestir(l); })());
  const camAgacGeo = (karli = false) => karli
    ? (_camKarliGeo || (_camKarliGeo = (() => { const l = []; camAgacParca(l, 0, 0, 1, true); return birlestir(l); })()))
    : (_camGeo || (_camGeo = (() => { const l = []; camAgacParca(l, 0, 0, 1, false); return birlestir(l); })()));
  const palmiyeGeo = () => _palmiyeGeo || (_palmiyeGeo = (() => { const l = []; palmiyeParca(l, 0, 0, 1); return birlestir(l); })());

  // Deterministik karışık ağaç (tüm yeniOrtak oyunları otomatik olarak hem yapraklı hem çam ağacı kazanır!)
  function agacL(l, x, z, s = 1, tip = null) {
    const h = Math.abs(Math.round(x * 7 + z * 13));
    const sec = tip || (h % 5 === 0 || h % 5 === 3 ? "cam" : "yaprak");
    if (sec === "cam") camAgacParca(l, x, z, s, false);
    else if (sec === "palmiye") palmiyeParca(l, x, z, s);
    else yaprakAgacParca(l, x, z, s, h % 4 === 0);
  }

  // 4) ORTAK ÇALI, KAYA, BULUT, EV, SOKAK LAMBASI, TEKERLEK, KONİ, ÇİT
  function cicekL(l, x, z, s = 1, renk = null, y0 = 0, tur = null) {      // saplı çiçek: papatya ya da lale, iki yaprak
    const h = Math.abs(Math.round(x * 37 + z * 53)), r = renk ?? [0xffffff, 0xffd23a, 0xff6f91, 0xb06cf0, 0xff8a3a, 0xf03b4b][h % 6], b = (0.3 + (h % 5) * 0.045) * s, lale = tur ? tur === "lale" : h % 3 === 0, e = 0.2 * Math.sin(h);
    const ux = x + e * b * 0.6, uz = z + 0.1 * s * Math.cos(h);
    l.push(p(doga.sapGeo, 0x4f9a35, x, y0, z, 0, h, e * -0.6, b * 0.9, b, b * 0.9));
    if (lale) l.push(p(laleGeo, r, ux, y0 + b + 0.05 * s, uz, 0, h, e * 0.4, 0.055 * s));
    else l.push(p(papatyaGeo, r, ux, y0 + b, uz, 0.35, h, e, 0.1 * s), p(doga.gobekGeo, r === 0xffd23a ? 0x7a4a1e : 0xffc72e, ux + 0.004 * s, y0 + b + 0.012 * s, uz + 0.006 * s, 0.35, 0, e, 0.032 * s, 0.024 * s, 0.032 * s));
  }
  function caliL(l, x, z, s = 1) {
    const h = Math.abs(Math.round(x * 3 + z * 5)), T = TAC[TAC_SIRA[(h + 1) % 4]];
    for (const [dx, dy, dz, r, k] of [[0, 0.36, 0, 0.5, 1], [-0.36, 0.27, 0.16, 0.38, 0], [0.35, 0.28, -0.14, 0.38, 1], [0.04, 0.55, 0.03, 0.34, 3], [0.1, 0.24, 0.32, 0.32, 2], [-0.12, 0.26, -0.32, 0.33, 0]])
      l.push(p(kaba ? tacKaba : tacGeo, T[k], x + dx * s, dy * s, z + dz * s, dx, dx * 9 + h, dz, r * 1.12 * s, r * 0.95 * s, r * 1.12 * s));
    if (kaba) return;
    const cr = [0xff7fa8, 0xffd84a, 0xffffff, 0xff9440, 0xc48bff][h % 5];
    for (let i = 0; i < 8; i++) { const a = i * 2.4 + h, y = 0.3 + (i * 0.618 % 1) * 0.5, q = 0.62 - Math.abs(y - 0.35) * 0.55; l.push(p(papatyaGeo, cr, x + Math.cos(a) * q * s, y * s, z + Math.sin(a) * q * s, Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9, 0.075 * s), p(doga.gobekGeo, 0xffc72e, x + Math.cos(a) * (q + 0.016) * s, (y + 0.016) * s, z + Math.sin(a) * (q + 0.016) * s, 0, 0, 0, 0.02 * s)); }
  }
  function mantarL(l, x, z, s = 1, renk = 0xe0352f) {      // benekli mantar
    dal(l, 0xf3e8d2, x, 0, z, x + 0.02 * s, 0.24 * s, z, 0.07 * s); l[l.length - 1].yuz = "boya";
    l.push(...yz("parlak", p(new THREE.SphereGeometry(1, 28, 12, 0, PI * 2, 0, PI * 0.56), renk, x + 0.02 * s, 0.2 * s, z, 0, 0, 0, 0.2 * s, 0.15 * s, 0.2 * s)), p(sil(24), 0xf0dfc4, x + 0.02 * s, 0.185 * s, z, 0, 0, 0, 0.19 * s, 0.02 * s, 0.19 * s));
    for (let i = 0; i < 7; i++) { const a = i * 2.4, t = i ? 0.45 + (i % 3) * 0.28 : 0, q = Math.sin(t); l.push(p(kure(10), 0xffffff, x + 0.02 * s + Math.cos(a) * q * 0.2 * s, (0.2 + Math.cos(t) * 0.15) * s, z + Math.sin(a) * q * 0.2 * s, Math.sin(a) * t, 0, -Math.cos(a) * t, 0.028 * s, 0.01 * s, 0.028 * s)); }
  }

  function kayaL(l, x, z, s = 1, y = 0, yosun = true) {
    const parcalar = [[0, 0.36, 0, 0.92, 0.66, 0.78, 0xa09c94], [0.62, 0.2, 0.32, 0.5, 0.4, 0.46, 0x8d8a86], [-0.52, 0.17, -0.3, 0.42, 0.32, 0.38, 0xb0aba0]];
    for (const [dx, dy, dz, sx, sy, sz, renk] of parcalar) l.push(p(kaba ? O.N.kayaKaba : tasGeo, renk, x + dx * s, y + dy * s, z + dz * s, dx * 0.5 + 0.1, z * 0.35 + x + dz * 4, dy * 0.4, sx * s, sy * s, sz * s));
    if (yosun) { l.push(p(O.N.yosunGeo, 0x6f9a3c, x - 0.1 * s, y + 0.9 * s, z, -0.08, 0.32, 0.12, 0.44 * s, 0.09 * s, 0.4 * s)); for (const [dx, dz] of [[0.95, 0.1], [-0.85, 0.3], [0.2, 0.8]]) l.push(p(cimenGeo, 0x6aa53a, x + dx * s, y - 0.02, z + dz * s, 0, dx * 5, 0, 0.42 * s, 0.34 * s, 0.42 * s)); }
  }
  // Çimenli tepe: yayvan, dalgalı sırt. Yarı ölçü 1, boy 1, taban y = 0 (+ altta etek)
  const tepeGeo = (() => {
    const n = 44, m = 14, P = [], I = [], C = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, t = j / m, r = t * (1 + 0.07 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 7)), x = Math.cos(a) * r, z = Math.sin(a) * r;
      const h = Math.pow(Math.cos(Math.min(1, t) * PI / 2), 1.25) * (1 + 0.07 * Math.sin(x * 5 + 1) * Math.cos(z * 6) * t); P.push(x, h - (t === 1 ? 0.06 : 0), z); const v = 0.86 + 0.16 * O.N.gurultu(x * 1.7, 0, z * 1.7) + 0.08 * h; C.push(v * 1.03, v, v * 0.94); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); g.userData.ton = true; g.userData.yuz = "cayir"; return g;
  })();
  function tepeL(l, x, z, rx, h, rz = rx, renk = 0x6fae45, agac = 0, y = 0) {
    l.push(p(tepeGeo, renk, x, y, z, 0, x * 0.3, 0, rx, h, rz));
    for (let i = 0; i < agac; i++) { const a = i * 2.4 + x, t = 0.3 + (i * 0.618 % 1) * 0.45, ax = x + Math.cos(a) * t * rx, az = z + Math.sin(a) * t * rz, ay = y + h * Math.pow(Math.cos(t * PI / 2), 1.25) - 0.35, b = l.length; kabaIle(i % 3 ? yaprakAgacParca : camAgacParca)(l, ax, az, 1.1 + (i % 3) * 0.25); for (let k = b; k < l.length; k++) l[k].y += ay; }
  }
  // Deniz dibi: dallı mercan, beyin mercanı, boru süngeri, yelpaze, salınan yosun
  const dalliGeo = (() => { const l = []; const kol = (x, y, z, a, e, b, r, d) => { const nx = x + Math.cos(a) * Math.sin(e) * b, ny = y + Math.cos(e) * b, nz = z + Math.sin(a) * Math.sin(e) * b; dal(l, 0xffffff, x, y, z, nx, ny, nz, r); l.push(p(kure(10), 0xffffff, nx, ny, nz, 0, 0, 0, r * 0.72)); if (d) for (let i = 0; i < (d > 1 ? 3 : 2); i++) kol(nx, ny, nz, a + (i - 0.7) * 2.1, Math.min(1.1, e * 0.6 + 0.36 + i * 0.1), b * 0.74, r * 0.68, d - 1); };
    for (let i = 0; i < 4; i++) kol(0, -0.05, 0, i * 1.57 + 0.4, 0.28 + (i % 2) * 0.22, 0.42, 0.085, 2); l.forEach(q => { q.yuz = "mat"; }); const g = birlestir(l); g.deleteAttribute("yuz"); g.userData.ton = true; g.userData.yuz = "mat"; return g; })();
  const beyinGeo = O.N.tonla(O.N.puruzle(O.N.kaynastir(new THREE.IcosahedronGeometry(1, 9)), [[0.05, 13], [0.04, 21]]), (x, y, z) => { const v = 0.8 + 0.3 * Math.sin(13 * x + 9.1 * z + 1.3) * Math.cos(14.3 * y - 7.8 * z); return [v, v, v]; }); beyinGeo.userData.yuz = "mat";
  function mercanL(l, x, y, z, s = 1, tur = 0, renk = 0xff6f61) {
    if (tur === 0) l.push(p(dalliGeo, renk, x, y, z, 0, x * 3, 0, s));
    else if (tur === 1) l.push(p(beyinGeo, renk, x, y + 0.2 * s, z, 0, x, 0, 0.6 * s, 0.46 * s, 0.6 * s));
    else if (tur === 2) for (let i = 0; i < 6; i++) { const a = i * 2.4, q = 0.2 * Math.sqrt(i) * s, h = (0.5 + (i * 0.618 % 1) * 0.7) * s; l.push(...yz("mat", p(new THREE.CylinderGeometry(0.12, 0.075, 1, 16, 3, true), renk, x + Math.cos(a) * q, y + h / 2, z + Math.sin(a) * q, Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14, s, h, s), p(simit(0.115, 0.022), renk, x + Math.cos(a) * (q + h * 0.07), y + h * 0.99, z + Math.sin(a) * (q + h * 0.07), PI / 2, 0, 0, s), p(sil(14), 0x2a1c2c, x + Math.cos(a) * (q + h * 0.066), y + h * 0.95, z + Math.sin(a) * (q + h * 0.066), 0, 0, 0, 0.1 * s, 0.02, 0.1 * s))); }
    else l.push(p(tacGeo, renk, x, y + 0.6 * s, z, 0, x, 0, 0.75 * s, 0.7 * s, 0.13 * s), p(dalGeo, renk, x, y + 0.1 * s, z, 0, 0, 0, 0.07 * s, 0.4 * s, 0.07 * s));
  }
  const yosunSerit = (() => { const a = doga.yap(), V = (x, y, z) => new THREE.Vector3(x, y, z), n = 9; let o = null; for (let i = 0; i <= n; i++) { const t = i / n, w = 0.075 * Math.sin(Math.min(1, t * 0.86 + 0.16) * PI) + 0.004, k = Math.sin(t * 7) * 0.06, N = V(0.3, 0.5, 1).normalize(), v = 0.6 + t * 0.6, q = [a.k(V(k - w, t, Math.cos(t * 5) * 0.05), N, v), a.k(V(k + w, t, Math.cos(t * 5) * 0.05 + 0.02), N, v * 1.1)]; if (o) { a.u(o[0], o[1], q[1], true); a.u(o[0], q[1], q[0], true); } o = q; } return a.bit("yaprak"); })();
  function denizYosunuL(l, x, y, z, s = 1, renk = 0x3f8f4a) { for (let i = 0; i < 7; i++) { const a = i * 2.4 + x, q = 0.12 * Math.sqrt(i) * s; l.push(p(yosunSerit, renk, x + Math.cos(a) * q, y - 0.05, z + Math.sin(a) * q, 0, a, 0, s, (1.5 + (i * 0.618 % 1) * 1.6) * s, s)); } }
  // Tribün seyircisi: çocuk; saçı, kolları, formasıyla (düşük bölüntülü, sabit geometri)
  const kS = new THREE.SphereGeometry(1, 12, 9), kolS = new THREE.CapsuleGeometry(1, 2.6, 3, 8); kS.userData.sabit = kolS.userData.sabit = true;
  function seyirciL(l, x, y, z, i = 0, s = 1, renk = null) {
    const f = renk ?? [R.kirmizi, R.mavi, R.sari, R.yesil, R.turuncu, R.mor, R.turkuaz, R.pembe][(i * 5) % 8], ten = [0xf6c6a0, 0xe0a070, 0x9a6240, 0xf8d2b4][(i * 3) % 4], sac = [0x3a2418, 0x7a4522, 0xe0a83c, 0x1d1715, 0xb8481f][(i * 7) % 5], u = i % 3 === 0;
    l.push(...yz("kumas", p(kS, f, x, y, z, 0, 0, 0, 0.25 * s, 0.32 * s, 0.18 * s)), ...yz("deri", p(kS, ten, x, y + 0.47 * s, z, 0, 0, 0, 0.19 * s, 0.2 * s, 0.185 * s)), ...yz("kumas", p(kS, sac, x, y + 0.53 * s, z - 0.03 * s, 0, 0, 0, 0.205 * s, 0.185 * s, 0.195 * s)));
    for (const k of [-1, 1]) { const yk = u || (i + k) % 4 === 0; l.push(...yz("kumas", p(kolS, f, x + k * 0.27 * s, y + (yk ? 0.3 : 0.02) * s, z + 0.03 * s, 0, 0, k * (yk ? -0.35 : 0.3), 0.062 * s)), ...yz("deri", p(kS, ten, x + k * (yk ? 0.35 : 0.33) * s, y + (yk ? 0.47 : -0.16) * s, z + 0.04 * s, 0, 0, 0, 0.07 * s), p(kS, 0x1c1518, x + k * 0.068 * s, y + 0.475 * s, z + 0.178 * s, 0, 0, 0, 0.022 * s, 0.03 * s, 0.012 * s))); }
  }

  const kayalar = new Map();
  function kayaGeo(s = 1) {
    if (!kayalar.has(s)) {
      const l = []; kayaL(l, 0, 0, s);
      kayalar.set(s, birlestir(l));
    }
    return kayalar.get(s);
  }

  function bulutL(l, x, y, z, s = 1) {
    const f = x * 0.7 + z * 0.3;
    l.push(p(bulutGeo, 0xffffff, x, y - 0.1 * s, z, 0, f, 0, 1.65 * s, 1.15 * s, 1.25 * s), p(bulutKucuk, 0xffffff, x - 1.45 * s, y - 0.22 * s, z + 0.12 * s, 0, f + 1, 0, 1.0 * s, 0.72 * s, 0.86 * s),
      p(bulutKucuk, 0xffffff, x + 1.5 * s, y - 0.2 * s, z - 0.08 * s, 0, f + 2.2, 0, 1.08 * s, 0.8 * s, 0.9 * s), p(bulutKucuk, 0xffffff, x + 0.45 * s, y + 0.42 * s, z - 0.1 * s, 0, f + 3.7, 0, 0.9 * s, 0.78 * s, 0.8 * s), p(bulutKucuk, 0xffffff, x - 2.15 * s, y - 0.3 * s, z, 0, f + 5, 0, 0.55 * s, 0.4 * s, 0.5 * s));
  }

  const alinlik = new THREE.BufferGeometry();
  alinlik.setAttribute("position", new THREE.Float32BufferAttribute([
    -0.5, 0, -0.5, -0.5, 1, 0, -0.5, 0, 0.5,
    0.5, 0, -0.5, 0.5, 1, 0, 0.5, 0, 0.5
  ], 3));
  alinlik.setIndex([0, 2, 1, 3, 4, 5, 0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4]);
  alinlik.computeVertexNormals();

  function evL(l, x, z, w = 3.2, h = 2.6, d = 2.8, duvarR = 0xcaac8c, catiR = 0x995e48, ry = 0, ayar = {}) {
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const pt = (lx, ly, lz) => [x + lx * cs + lz * sn, ly, z - lx * sn + lz * cs];
    const taban = h + 0.24, catiYuk = Math.min(d * 0.34, h * 0.57);
    const aci = Math.atan2(catiYuk, d / 2);
    const cam = ayar.cam || l, kaplama = ayar.yanik ? 0x423b34 : 0xa8a196;
    const cerceve = ayar.yanik ? 0x584c41 : 0xf7f3e8;
    const kursun = ayar.yanik ? 0x302b27 : 0xf1ebdd;
    const ton = new THREE.Color(), panjur = ayar.panjur || [0x3f7f8c, 0x4f8a4a, 0xb5523c, 0x3d5f94][Math.abs(Math.round(x + z * 3)) % 4], panjurK = new THREE.Color(panjur).multiplyScalar(0.8).getHex();
    function ekle(renk, lx, ly, lz, en, yuk, boy, rx = 0, liste = l, yuz = null) {
      donus.setFromQuaternion(q.setFromEuler(yerelDonus.set(rx, ry, 0)));
      liste.push(p(BOX, renk, ...pt(lx, ly, lz), donus.x, donus.y, donus.z, en, yuk, boy)); if (yuz) liste[liste.length - 1].yuz = yuz;
    }
    ekle(kaplama, 0, 0.13, 0, w + 0.16, 0.26, d + 0.16);
    ekle(duvarR, 0, h / 2 + 0.23, 0, w, h, d, 0, l, "mat");
    l.push(...yz("mat", p(alinlik, duvarR, ...pt(0, taban, 0), 0, ry, 0, w, catiYuk, d)));
    for (const yan of [-1, 1]) {
      const sutun = Math.max(5, Math.min(12, Math.round(w * 1.65)));
      const karo = (w + 0.34) / sutun;
      const sira = 7;
      for (let j = 0; j < sira; j++) {
        const t = (j + 0.5) / sira;
        const cy = taban + catiYuk * (1 - t) + 0.055;
        const cz = yan * t * (d / 2 + 0.13);
        for (let i = 0; i < sutun; i++) {
          const dx = (i + 0.5 - sutun / 2) * karo;
          const renk = ton.set(catiR).multiplyScalar(0.80 + ((i * 7 + j * 3 + Number(yan > 0)) % 9) * 0.032).getHex();
          ekle(renk, dx, cy, cz, karo * 0.965, 0.1, d * 0.6 / (sira * Math.cos(aci)), yan * (aci - 0.06), l, "tas");
        }
      }
      ekle(kursun, 0, taban - 0.018, yan * (d / 2 + 0.18), w + 0.42, 0.15, 0.12);
      ekle(kursun, -w / 2 + 0.16, h * 0.53, yan * (d / 2 + 0.15), 0.074, h, 0.073);
      for (let j = 0; j < 5; j++) {
        const y = 0.28 + (j + 1) * h / 6;
        const renk = ton.set(duvarR).multiplyScalar(j % 3 ? 0.87 : 0.79).getHex();
        ekle(renk, 0, y, yan * (d / 2 + 0.011), w, 0.033, 0.025);
        ekle(renk, yan * (w / 2 + 0.012), y, 0, 0.026, 0.033, d);
      }
      const wx = yan * w * 0.29, wy = h * 0.57, f = d / 2;
      const en = Math.min(1.3, w * 0.225), yuk = Math.min(1.4, h * 0.31);
      for (const uz of [-1, 1]) {
        ekle(kursun, wx, wy, uz * (f + 0.025), en + 0.12, yuk + 0.11, 0.12);
        ekle(ayar.yanik ? 0x252321 : 0x6fa6bd, wx, wy, uz * (f + 0.101), en, yuk, 0.035, 0, cam, "cam");
        if (!ayar.yanik && !kaba) { ekle(0x8a5a36, wx, wy - yuk / 2 - 0.02, uz * (f + 0.27), en + 0.05, 0.17, 0.19, 0, l, "ahsap"); for (const k of [-0.32, 0, 0.32]) l.push(p(tacMini, [0x5aa53a, 0xff6f91, 0xffc83a][(k > 0 ? 1 : k < 0 ? 2 : 0)], ...pt(wx + k * en, wy - yuk / 2 + 0.14, uz * (f + 0.28)), 0, k * 9, 0, en * 0.24, 0.13, 0.12)); }
        ekle(cerceve, wx, wy, uz * (f + 0.13), 0.043, yuk + 0.02, 0.027);
        ekle(cerceve, wx, wy, uz * (f + 0.131), en, 0.041, 0.029);
        ekle(0xa3947e, wx, wy - yuk / 2 - 0.09, uz * (f + 0.12), en + 0.18, 0.13, 0.31);
        for (const s of [-1, 1]) { ekle(ayar.yanik ? kaplama : panjur, wx + s * (en * 0.69), wy, uz * (f + 0.055), en * 0.3, yuk + 0.17, 0.07, 0, l, "boya"); if (!kaba) for (let k = 0; k < 6; k++) ekle(ayar.yanik ? kaplama : panjurK, wx + s * (en * 0.69), wy - yuk * 0.42 + k * yuk * 0.168, uz * (f + 0.094), en * 0.23, yuk * 0.05, 0.02, 0.5 * uz, l, "boya"); }
      }
      const burada = yan * (w / 2 + 0.027);
      ekle(kursun, burada, taban + catiYuk * 0.34, 0, 0.10, catiYuk * 0.39, d * 0.2);
      ekle(0x89a3a4, burada + yan * 0.06, taban + catiYuk * 0.34, 0, 0.035, catiYuk * 0.30, d * 0.15);
    }
    ekle(kursun, 0, taban + catiYuk + 0.10, 0, w + 0.39, 0.13, 0.18);
    const by = taban + catiYuk * 0.73, bx = w * 0.27, bz = -d * 0.19;
    for (let j = 0; j < 6; j++) {
      ekle(ton.set(ayar.yanik ? 0x554b43 : 0x835845).multiplyScalar(0.82 + j % 3 * 0.08).getHex(), bx, by - 0.51 + j * 0.2, bz, 0.44, 0.19, 0.44);
    }
    ekle(kursun, bx, by + 0.64, bz, 0.55, 0.12, 0.56);
    const kapEn = Math.min(w * 0.25, 1.3), kapBoy = Math.min(h * 0.58, 2.31), dz = d / 2;
    ekle(kursun, 0, kapBoy / 2 + 0.16, dz + 0.035, kapEn + 0.13, kapBoy + 0.13, 0.13);
    for (let i = -2; i <= 2; i++) {
      ekle(ton.set(ayar.kapi || 0x6d503b).multiplyScalar(0.84 + ((i + 4) % 3) * 0.08).getHex(),
        i * kapEn / 5, kapBoy / 2 + 0.13, dz + 0.108, kapEn * 0.19, kapBoy, 0.045);
    }
    ekle(0xbba47e, kapEn * 0.29, kapBoy * 0.55, dz + 0.156, 0.085, 0.088, 0.075);
    ekle(0xb1a392, 0, 0.11, dz + 0.25, kapEn + 0.32, 0.22, 0.58);
    ekle(0xa49b89, 0, 0.055, dz + 0.53, kapEn + 0.5, 0.11, 0.24);
  }

  function binaL(l, x, z, w, h, d, renk, ry = 0, zemin = 0, cepheDetayi = false) {
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const ekle = (r, lx, ly, lz, w, h, d, yuz = "mat") => {
      kutu(l, r, x + lx * cs + lz * sn, ly + zemin, z - lx * sn + lz * cs, w, h, d, ry); l[l.length - 1].yuz = yuz;
    };
    ekle(renk, 0, h / 2, 0, w, h, d, "tugla");
    for (const kx of [-1, 1]) for (const kz of [-1, 1]) ekle(0xece4d2, kx * w / 2, h / 2, kz * d / 2, 0.34, h, 0.34, "tas");      // köşe taşları
    ekle(0xece4d2, 0, 0.3, 0, w + 0.24, 0.6, d + 0.24, "tas"); ekle(0xf3ecdc, 0, h - 0.12, 0, w + 0.34, 0.24, d + 0.34, "tas"); ekle(0xf3ecdc, 0, 3.55, 0, w + 0.18, 0.14, d + 0.18, "tas");
    ekle(0x7d827b, 0, h + 0.13, 0, w + 0.22, 0.26, d + 0.22);
    ekle(0x8b8f8a, w * 0.2, h + 0.39, d * 0.17, w * 0.28, 0.52, d * 0.28);
    const sutun = Math.max(2, Math.floor(w / 3.5)), derin = Math.max(2, Math.floor(d / 3.5));
    for (let y = 2.3, kat = 0; y < h - 0.8; y += 2.7, kat++) {
      for (const yon of [-1, 1]) {
        for (let i = 0; i < sutun; i++) {
          const px = ((i + 0.5) / sutun - 0.5) * w;
          ekle(0xf6f1e6, px, y, yon * (d / 2 + 0.03), 1.24, 1.5, 0.09); ekle((i + kat) % 6 ? 0x4b7f9e : 0xffd98a, px, y, yon * (d / 2 + 0.062), 1.02, 1.27, 0.05, (i + kat) % 6 ? "cam" : "isik");
          ekle(0xf6f1e6, px, y, yon * (d / 2 + 0.09), 0.055, 1.28, 0.03); ekle(0xf6f1e6, px, y + 0.18, yon * (d / 2 + 0.09), 1.03, 0.05, 0.03); ekle(0xe6dcc8, px, y - 0.74, yon * (d / 2 + 0.1), 1.36, 0.1, 0.26, "tas");
          if (!cepheDetayi && (i * 3 + kat) % 4 === 0) { ekle(0x8a5a36, px, y - 0.6, yon * (d / 2 + 0.2), 1.05, 0.2, 0.2, "ahsap"); const cx = x + px * cs + yon * (d / 2 + 0.2) * sn, cz = z - px * sn + yon * (d / 2 + 0.2) * cs; for (const k of [-0.32, 0, 0.32]) l.push(p(tacMini, [0x5aa53a, 0xff6f91, 0xffc83a][(i + kat + Math.round(k * 3) + 6) % 3], cx + k * cs, y + zemin - 0.42, cz - k * sn, 0, k * 9, 0, 0.2, 0.15, 0.15)); }      // çiçekli saksı
        }
        for (let i = 0; i < derin; i++) {
          const pz = ((i + 0.5) / derin - 0.5) * d;
          ekle(0xf6f1e6, yon * (w / 2 + 0.03), y, pz, 0.09, 1.5, 1.24); ekle((i + kat) % 5 ? 0x4b7f9e : 0xffd98a, yon * (w / 2 + 0.062), y, pz, 0.05, 1.27, 1.02, (i + kat) % 5 ? "cam" : "isik"); ekle(0xf6f1e6, yon * (w / 2 + 0.09), y, pz, 0.03, 1.28, 0.055); ekle(0xe6dcc8, yon * (w / 2 + 0.1), y - 0.74, pz, 0.26, 0.1, 1.36, "tas");
        }
      }
    }
    ekle(0xf6f1e6, 0, 1.12, d / 2 + 0.03, Math.min(w * 0.28, 1.5) + 0.26, 2.3, 0.1); ekle(0x2c6a5a, 0, 1.05, d / 2 + 0.07, Math.min(w * 0.28, 1.5), 2.1, 0.12);
    for (const yan of [-1,1]) {
      
      
    }
    if (!cepheDetayi) return;

    const sove = new THREE.Color(renk).multiplyScalar(0.73).getHex();
    for (const yan of [-1, 1]) {
      ekle(sove, 0, 0.49, yan * (d / 2 + 0.047), w + 0.04, 0.98, 0.14);
      ekle(sove, yan * (w / 2 + 0.046), 0.49, 0, 0.14, 0.98, d);
      for (let kat = 0; kat < 3; kat++) {
        const y = 2.3 + kat * 2.7;
        if (y > h - 0.8) break;
        for (let i = 0; i < sutun; i++) {
          const px = ((i + 0.5) / sutun - 0.5) * w;
          ekle(0xf2c980, px, y + 0.66, yan * (d / 2 + 0.09), 1.29, 0.125, 0.21);
          ekle(0x4b7f9e, px, y, yan * (d / 2 + 0.094), 0.88, 1.1, 0.03, "cam");
          ekle(sove, px, y, yan * (d / 2 + 0.124), 0.057, 1.13, 0.046);
        }
        for (let i = 0; i < derin; i++) {
          const pz = ((i + 0.5) / derin - 0.5) * d;
          ekle(0x4b7f9e, yan * (w / 2 + 0.093), y, pz, 0.03, 1.11, 0.89, "cam");
          ekle(0xf2c980, yan * (w / 2 + 0.106), y - 0.64, pz, 0.21, 0.13, 1.25);
        }
      }
      for (const kose of [-1, 1]) {
        for (let i = 0; i < 5; i++) ekle(sove, kose * (w / 2 - 0.28), 0.52 + i * 0.36, yan * (d / 2 + 0.075), i % 2 ? 0.56 : 0.75, 0.27, 0.17);
      }
    }
    ekle(0x2b5a91, 0, 1.41, d / 2 + 0.125, 1.18, 0.75, 0.075);
    ekle(0xffbe28, 0.37, 0.78, d / 2 + 0.185, 0.13, 0.066, 0.08);
    ekle(0x814a39, 0, 2.56, d / 2 + 0.32, 2.23, 0.14, 0.61);
    for (let i = 0; i < 7; i++) ekle(i % 2 ? 0xf5bb4b : 0xdd4339, (i - 3) * 0.31, 2.63, d / 2 + 0.33, 0.296, 0.09, 0.62);
    ekle(0xb85539, 0, h + 0.28, -d / 2 + 0.19, w + 0.08, 0.25, 0.22);
    ekle(0xb85539, 0, h + 0.28, d / 2 - 0.19, w + 0.08, 0.25, 0.22);
  }

  function lambaL(l, x, z, h = 4.2) {      // park feneri: döküm kaide, halkalı direk, cam fanus, şapka
    const D = 0x2f4a48;
    l.push(p(new THREE.CylinderGeometry(0.13, 0.24, 0.42, 20), D, x, 0.21, z), p(sil(20), D, x, 0.46, z, 0, 0, 0, 0.15, 0.07, 0.15), p(new THREE.CylinderGeometry(0.048, 0.075, h - 0.7, 16), D, x, 0.45 + (h - 0.7) / 2, z));
    for (const y of [0.9, h * 0.6, h - 0.32]) l.push(p(kure(14), 0xc9a54a, x, y, z, 0, 0, 0, 0.085, 0.045, 0.085));
    for (const q of l.slice(-6)) q.yuz = "metal";
    l.push(...yz("cam", p(new THREE.CylinderGeometry(0.2, 0.13, 0.42, 20), 0xfff1c4, x, h - 0.02, z)), p(new THREE.CylinderGeometry(0.03, 0.29, 0.17, 20), D, x, h + 0.27, z), p(kure(12), 0xc9a54a, x, h + 0.39, z, 0, 0, 0, 0.045));
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.78; dal(l, D, x + Math.sin(a) * 0.15, h - 0.22, z + Math.cos(a) * 0.15, x + Math.sin(a) * 0.215, h + 0.19, z + Math.cos(a) * 0.215, 0.018); }
  }

  function bankL(l, x, z, ry = 0, s = 1) {
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const ekle = (renk, dx, y, dz, w, h, d) =>
      kutu(l, renk, x + s * (dx * cs + dz * sn), y * s, z + s * (dz * cs - dx * sn), w * s, h * s, d * s, ry);
    for (const sx of [-0.83, 0.83]) {
      ekle(0x3d4541, sx, 0.32, 0.02, 0.14, 0.64, 0.47);
      ekle(0x414743, sx, 0.87, -0.26, 0.12, 0.7, 0.13);
    }
    for (let i = 0; i < 4; i++) {
      ekle(i % 2 ? 0xa77e53 : 0xb58a5e, 0, 0.65, -0.25 + i * 0.16, 2.27, 0.086, 0.14);
      ekle(i % 2 ? 0xa97b50 : 0xb18556, 0, 0.83 + i * 0.128, -0.29, 2.24, 0.109, 0.082);
    }
  }

  // Sandık ve varil: ortak gerçekçi modeller (nesne.js); eski çağrı imzaları korunur
  function kasaL(l, x, z, s = 1, ry = 0, y = 0) { O.N.sandikL(l, x, y, z, 1.15 * s, ry, 0xb98550); }
  function varilL(l, x, z, renk = 0x3f8fc4, s = 1, y = 0) { O.N.varilL(l, x, y, z, renk, s * 1.3); }

  // Küçük yolcuların aynı renkte olanları geometri paylaşır.
  const yolcuModelleri = new Map();
  function yolcuYap(renk) {
    if (!yolcuModelleri.has(renk)) {
      const l = [], ten = [0xfac190,0xbb7047,0xe89a63][renk%3], lacivert = 0x173258;
      kureL(l,renk,0,0.635,0,0.264,0.326,0.193,14);
      kureL(l,ten,0,1.067,0,0.259,0.257,0.243,16);
      kureL(l,0x462236,0,1.165,-0.048,0.267,0.202,0.235);
      kureL(l,renk,0,1.254,0,0.287,0.166,0.264,14);
      kureL(l,0xffce42,0,1.234,0.174,0.274,0.028,0.201);
      l.push(p(yKutu(0.37,0.39,0.18,0.07),0xed8733,0,0.658,-0.192));
      for (const yan of [-1,1]) {
        kureL(l,0x291733,yan*0.093,1.066,0.224,0.031,0.044,0.021,10);
        kureL(l,0xffffff,yan*0.093,1.084,0.243,0.011,0.011,0.009,8);
        kureL(l,lacivert,yan*0.11,0.275,0,0.085,0.228,0.099);
        kureL(l,0xf6f3e7,yan*0.11,0.085,0.05,0.095,0.08,0.147);
        const y = yan>0 ? 1.108 : 0.46;
        boruL(l,renk,yan*0.20,0.776,0,yan*0.36,y,0.048,0.077);
        kureL(l,ten,yan*0.36,y,0.048,0.087,0.096,0.089);
        boruL(l,0xffc13d,yan*0.15,0.822,0.097,yan*0.14,0.641,0.171,0.026);
      }
      l.push(p(simit(0.061,0.011,PI,12),0x843426,0,0.993,0.235,0.41,0,PI,1,0.62,1));
      yolcuModelleri.set(renk,birlestir(l));
    }
    const yolcu = new THREE.Mesh(yolcuModelleri.get(renk),O.mKumas);
    yolcu.castShadow = yolcu.receiveShadow = true;
    return yolcu;
  }

  let yildizGeo;
  function yildizL(l, renk, x, y, z, boy, aci = 0) {
    if (!yildizGeo) {
      const sekil = new THREE.Shape();
      for (let j = 0; j < 10; j++) {
        const a = j * PI / 5, r = j % 2 ? 0.53 : 1;
        if (j === 0) sekil.moveTo(0, 1);
        else sekil.lineTo(r * Math.sin(a), r * Math.cos(a));
      }
      sekil.closePath();
      yildizGeo = new THREE.ExtrudeGeometry(sekil, { depth: 0.1, bevelSize: 0.028, bevelThickness: 0.03, bevelSegments: 2 });
    }
    l.push(p(yildizGeo, renk, x, y, z, 0, 0, aci, boy));
  }

  let kaporta;
  function kaportaAg(l, golge = true) {
    if (!kaporta) {
      const doku = O.dokuYap(128, 128, (c, w, h) => {
        c.fillStyle = "#f3f3f3"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 2200; i++) {
          const a = i * 2.39996;
          c.fillStyle = i % 4 ? "#d9dadc" : "#fff";
          c.globalAlpha = 0.18 + i % 5 * 0.09;
          c.fillRect(Math.sin(a) * w * 0.50 + w / 2, Math.cos(a * 2.13) * h * 0.5 + h / 2, 1 + i % 3, 1);
        }
      });
      kaporta = mBoya.clone();
      kaporta.map = doku; kaporta.roughnessMap = doku;
      kaporta.map = null; kaporta.roughness = 0.42; kaporta.clearcoat = 1; kaporta.clearcoatRoughness = 0.06; kaporta.envMapIntensity = 0.8;
    }
    // Boyalı parçalar vernikli kaporta; lastik, çelik, ahşap, cam rengindekiler yüzey sistemiyle ayrı ağ (en çok 2 çizim)
    const c = new THREE.Color(), boyali = [], kalan = [];
    for (const q of l) ((q.yuz ? q.yuz === "parlak" : (q.renk?.oyuncu !== undefined || O.yuzBul(c.set(q.renk), false) === "boya")) ? boyali : kalan).push(q);
    const m = new THREE.Mesh(birlestir(boyali.length ? boyali : kalan, true), boyali.length ? kaporta : mPlastik);
    m.castShadow = golge; m.receiveShadow = true;
    if (boyali.length && kalan.length) { const k = new THREE.Mesh(birlestir(kalan), mPlastik); k.castShadow = golge; k.receiveShadow = true; m.add(k); }
    return m;
  }

  function arkaDonanim(l, x, y, z, en, isaret = 0xffb62a, yon = -1) {
    const ekle = (renk, dx, dy, dz, w, h, d, r) =>
      l.push(p(yKutu(w, h, d, r), renk, x + dx, y + dy, z + yon * dz));
    ekle(0x27354a, 0, 0, 0.018, en, en * 0.19, en * 0.075, en * 0.035);
    ekle(0x566984, 0, en * 0.095, 0.06, en * 0.89, en * 0.035, en * 0.067, en * 0.012);
    for (const yan of [-1, 1]) {
      ekle(0x18263a, yan * en * 0.36, 0, en * 0.069, en * 0.185, en * 0.113, en * 0.061, en * 0.036);
      for (let i = 0; i < 3; i++) ekle(i === 2 ? isaret : 0xed2a47, yan * en * (0.30 + i * 0.061),
        0, en * 0.108, en * 0.041, en * 0.063, en * 0.017, en * 0.01);
      for (let i = 0; i < 3; i++) kureL(l, 0x9daec1, x + yan * en * (0.11 + i * 0.05), y - en * 0.061,
        z + yon * en * 0.054, en * 0.009, en * 0.010, en * 0.008, 8);
    }
    ekle(0xfbe4ad, 0, en * 0.006, en * 0.07, en * 0.164, en * 0.065, en * 0.02, en * 0.008);
    for (const dx of [-0.042, 0, 0.042]) ekle(0x243958, en * dx, en * 0.006, en * 0.083, en * 0.019, en * 0.032, en * 0.009, 0.004);
  }

  // Arabalar tek modelden (gercekci.js gercekAracKur): yarış, park, taksi, gokart ve trafik
  const { arabaYap, arabaGeo, trafikAraba, tekerL } = gercekAracKur(O);

  function cayirL(l, x, z, s = 1) {      // çimen öbeği + arada bir çiçek
    for (let i = 0; i < 4; i++) { const a = i * 2.4 + x + z, r = i * 0.13 * s; l.push(p(cimenGeo, [0x5b9a34, 0x6dab3a, 0x86bb48][i % 3], x + Math.cos(a) * r, -0.02, z + Math.sin(a) * r, 0, a, 0, 0.62 * s, (0.42 + (i % 3) * 0.13) * s, 0.62 * s)); }
    if (Math.abs(Math.round(x * 7 + z * 11)) % 2 === 0) cicekL(l, x + 0.18 * s, z + 0.12 * s, 1.25 * s);
  }
  // Büyük araç tekerleği (iş makinesi, tren, tank…): yuvarlak omuzlu lastik, tırnaklar, derin jant, göbek, bijonlar
  const lastikler = new Map();
  function lastikGeo(oran) {      // yarıçap 1; oran = en / yarıçap
    const k = oran.toFixed(2);
    if (!lastikler.has(k)) { const w = oran / 2, o = Math.min(0.16, w * 0.5), pr = [[0.6, -w * 0.86], [0.66, -w], [0.84, -w * 1.02], [0.93, -w * 0.94], [1 - o * 0.12, -w + o], [1, -w * 0.3], [1, w * 0.3], [1 - o * 0.12, w - o], [0.93, w * 0.94], [0.84, w * 1.02], [0.66, w], [0.6, w * 0.86]];
      lastikler.set(k, new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), 40).rotateZ(PI / 2)); }
    return lastikler.get(k);
  }
  function teker(l, x, y, z, r, en, renk = 0xd9dfe8, desen = "yol", s = Math.sign(x) || 1) {
    const X = k => x + s * en * k, bas = l.length;
    l.push(...yz("kaucuk", p(lastikGeo(en / r), 0x1f2025, x, y, z, 0, 0, 0, r, r, r)));
    const n = desen === "arazi" ? 22 : 30;
    for (let i = 0; i < n; i++) {
      const a = i * PI * 2 / n;
      if (desen === "arazi") for (const k of [-1, 1]) { const b = a + k * PI / n / 2; l.push(...yz("kaucuk", p(BOX, 0x292a30, x + k * en * 0.23, y + Math.cos(b) * r * 1.01, z + Math.sin(b) * r * 1.01, b, k * 0.42, 0, en * 0.48, r * 0.09, r * 0.12))); }
      else l.push(...yz("kaucuk", p(BOX, 0x25262b, x, y + Math.cos(a) * r * 0.995, z + Math.sin(a) * r * 0.995, a, 0.25, 0, en * 0.86, r * 0.022, r * 0.1)));
    }
    l.push(...yz("boya", p(new THREE.LatheGeometry([[0.001, 0.05], [0.2, 0.05], [0.26, 0.02], [0.5, -0.08], [0.56, 0.0], [0.6, 0.2], [0.64, 0.24]].map(([a, b]) => new THREE.Vector2(a, b)), 32), renk, X(0.24), y, z, 0, 0, -s * PI / 2, r, en, r)));
    l.push(...yz("metal", p(new THREE.CylinderGeometry(0.16, 0.2, 0.2, 20), 0xc3cad3, X(0.36), y, z, 0, 0, -s * PI / 2, r, en, r), p(kure(14), 0xe9eef3, X(0.46), y, z, 0, 0, 0, r * 0.05, r * 0.11, r * 0.11)));
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; l.push(...yz("metal", p(sil(6), 0x9aa3ae, X(0.27), y + Math.sin(a) * r * 0.3, z + Math.cos(a) * r * 0.3, 0, 0, PI / 2, r * 0.035, en * 0.1, r * 0.035)), ...yz("mat", p(sil(12), 0x23252c, X(0.19), y + Math.sin(a + 0.39) * r * 0.42, z + Math.cos(a + 0.39) * r * 0.42, 0, 0, PI / 2, r * 0.06, en * 0.06, r * 0.06))); }
    return bas;
  }

  const donenTekerGeometrileri = new Map();
  function tekerTak(arac, x, y, z, r, en, renk = 0xd6dff4, desen = "yol") {
    const yan = x < 0 ? -1 : 1, anahtar = [yan, r, en, renk, desen].join("/");
    if (!donenTekerGeometrileri.has(anahtar)) { const l = []; teker(l, 0, 0, 0, r, en, renk, desen, yan); donenTekerGeometrileri.set(anahtar, birlestir(l)); }
    const m = new THREE.Mesh(donenTekerGeometrileri.get(anahtar), mPlastik);
    m.position.set(x, y, z); m.castShadow = true; arac.add(m);
    (arac.userData.tekerler ||= []).push({ m, r });
    return m;
  }
  function tekerDondur(arac, mesafe) {
    for (const { m, r } of arac.userData.tekerler || []) m.rotation.x = (m.rotation.x + mesafe / r) % (2 * PI);
  }

  const koniG = [
    [0.235, 0.201, 0.18, 0.15, R.turuncu],
    [0.201, 0.182, 0.097, 0.286, 0xe0ded0],
    [0.182, 0.124, 0.16, 0.414, R.turuncu],
    [0.124, 0.097, 0.08, 0.534, 0xe0ded0],
    [0.097, 0.047, 0.1, 0.624, R.turuncu]
  ].map(([alt, ust, h, y, renk]) => [new THREE.CylinderGeometry(ust, alt, h, 18), y, renk]);
  // Gövdeyle aynı eğimde, kesintisiz reflektör şeritleri.
  function konL(l, x, z) {
    l.push(p(yKutu(0.56, 0.06, 0.56, 0.02), 0x333234, x, 0.03, z));
    for (const [geo, y, renk] of koniG) l.push(p(geo, renk, x, y, z));
  }

  // Detaylı şapkalı & köşe babalı oyuncak çit
  function citYap(yari, renk = R.beyaz, renk2 = R.kirmizi) {
    const l = [], n = Math.round(yari * 2 / 3);
    for (const [ax, az, rot] of [[0, 1, 0], [0, -1, 0], [1, 0, 1], [-1, 0, 1]]) {
      const bx = ax * yari, bz = az * yari;
      kutu(l, renk, bx, 0.85, bz, rot ? 0.14 : yari * 2 + 0.3, 0.15, rot ? yari * 2 + 0.3 : 0.14);
      kutu(l, renk2, bx, 0.45, bz, rot ? 0.12 : yari * 2 + 0.3, 0.14, rot ? yari * 2 + 0.3 : 0.12);
      for (let i = 0; i <= n; i++) {
        const t = -yari + i * (yari * 2 / n), px = rot ? bx : t, pz = rot ? t : bz;
        kutu(l, renk, px, 0.58, pz, 0.22, 1.16, 0.22);
        l.push(p(kure(8), renk2, px, 1.2, pz, 0, 0, 0, 0.14, 0.09, 0.14));
      }
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      l.push(p(yKutu(0.42, 1.45, 0.42, 0.05), renk, sx * yari, 0.72, sz * yari), p(kure(10), R.sari, sx * yari, 1.54, sz * yari, 0, 0, 0, 0.2));
    }
    const m = new THREE.Mesh(birlestir(l), mPlastik); m.castShadow = m.receiveShadow = true; return m;
  }

  let dalgaDoku;
  function suDoku(tx = 1, ty = 1) {
    if (!dalgaDoku) dalgaDoku = O.dokuYap(256, 256, (c, w, h) => {
      const img = c.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const x = i / w * PI * 2, y = j / h * PI * 2;
        const a = Math.sin(5 * x + 7 * y + Math.sin(2 * x - 3 * y) * 1.65);
        const b = Math.sin(-3 * x + 11 * y + Math.cos(x + 5 * y) * 1.33);
        const c = Math.sin(13 * x - 19 * y), alt = Math.sin(x + y) * 7 + Math.sin(3 * x - 2 * y) * 5;
        const parilti = Math.max(0, 0.59 * a + 0.35 * b + 0.06 * c) ** 5 * 88;
        const n = (j * w + i) * 4;
        img.data[n] = 54 + alt + parilti;
        img.data[n + 1] = 123 + alt + parilti;
        img.data[n + 2] = 146 + alt * 0.7 + parilti;
        img.data[n + 3] = 255;
      }
      c.putImageData(img, 0, 0);
    });
    const doku = dalgaDoku.clone();
    doku.repeat.set(tx, ty); doku.needsUpdate = true;
    return doku;
  }

  // Su (v6.0): doku yalnız akış kaydırmasını taşır (oyunlar map.offset oynatır); dalga, köpük ve parıltı metre ölçeğinde gölgelendiricide.
  let suNormal;
  function suNormalDoku() {
    return suNormal ||= (() => {
      const n = 256, H = new Float32Array(n * n), W = []; let t = 5; const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 46; i++) { const f = 2 + Math.floor(r() ** 1.6 * 26), a = r() * 6.283; W.push([Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), r() * 6.283, 1 / (f + 2)]); }
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let h = 0; for (const [a, b, c, g] of W) { const s = Math.sin((a * x + b * y) / n * 6.28318 + c); h += g * (1 - Math.abs(s)) ** 1.5; } H[y * n + x] = h; }
      let mn = 1e9, mx = -1e9; for (const h of H) { mn = Math.min(mn, h); mx = Math.max(mx, h); }
      const d = O.dokuYap(n, n, c => { const im = c.createImageData(n, n), q = (x, y) => (H[((y + n) % n) * n + (x + n) % n] - mn) / (mx - mn);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; im.data[i] = 127.5 + (q(x - 1, y) - q(x + 1, y)) * 640; im.data[i + 1] = 127.5 + (q(x, y - 1) - q(x, y + 1)) * 640; im.data[i + 2] = q(x, y) * 255; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); });
      d.colorSpace = THREE.NoColorSpace; return d;
    })();
  }
  function suMalzeme(doku, ayar = {}, maske) {
    const { bumpScale, derin = 0x07628f, sig = 0x1fa3bd, dalga = 0.42, ...kalan } = ayar, olcek = { value: new THREE.Vector2(10, 10) };
    const m = new THREE.MeshStandardMaterial({ map: doku, roughness: 0.14, metalness: 0, envMapIntensity: 0.62, ...kalan });
    m.onBeforeRender = (r, sh, k, g) => { const o = g.parameters; if (o && o.width && m.map) olcek.value.set(o.width / m.map.repeat.x, o.height / m.map.repeat.y); };
    m.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, { suN: { value: suNormalDoku() }, suOlcek: olcek, suZaman: O.yuzeyZaman, suDerin: { value: new THREE.Color(derin) }, suSig: { value: new THREE.Color(sig) } });
      maske?.(shader);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform sampler2D suN; uniform vec2 suOlcek; uniform float suZaman; uniform vec3 suDerin, suSig; vec3 suA, suB; float suUzak;")
        .replace("#include <map_fragment>", `
          vec2 suP = vMapUv * suOlcek;
          suA = texture2D(suN, suP * 0.055 + vec2(0.012, 0.019) * suZaman).rgb; suB = texture2D(suN, suP.yx * 0.14 + vec2(-0.031, 0.022) * suZaman).rgb;
          vec3 suC = texture2D(suN, suP * 0.021 - vec2(0.004, 0.006) * suZaman).rgb;
          suUzak = 1.0 - smoothstep(18.0, 120.0, vViewPosition.z);
          float suH = suA.b * 0.6 + suB.b * 0.25 + suC.b * 0.4;
          diffuseColor.rgb = mix(suDerin, suSig, clamp((suH - 0.34) * 1.45, 0.0, 1.0)) * diffuse;
          float kopuk = smoothstep(0.80, 0.98, suA.b * 0.62 + suB.b * 0.5) * suUzak;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.90, 0.97, 1.0), kopuk * 0.22);`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(roughness + 0.3, roughness, suUzak);")
        .replace("#include <normal_fragment_maps>", `
          vec2 suG = ((suA.rg - 0.5) * 0.55 + (suB.rg - 0.5) * 0.4 + (suC.rg - 0.5) * 0.35) * ${(0.95 * dalga).toFixed(2)} * (0.22 + 0.78 * suUzak);
          normal = normalize((viewMatrix * vec4(suG.x, 1.0, -suG.y, 0.0)).xyz);`)
        .replace("#include <opaque_fragment>", `
          float suF = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0);
          outgoingLight = mix(outgoingLight, vec3(0.42, 0.68, 0.86), suF * 0.42);
          outgoingLight += suSig * smoothstep(0.5, 0.95, suA.b) * 0.10;
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => (maske ? "su6-" + maske.toString() : "su6") + dalga;
    return m;
  }

  function surIsle(l, x, z, en, yuk, tas, kenar) {
    const parca = en / Math.ceil(en / (yuk * 0.54));
    const kat = yuk / 5;
    for (let j = 0; j < 5; j++) {
      const offset = j % 2 ? parca / 2 : 0;
      for (let dx = -en / 2 - offset; dx < en / 2 - 0.01; dx += parca) {
        const bas = Math.max(-en / 2, dx), son = Math.min(en / 2, dx + parca);
        const renk = new THREE.Color(tas).lerp(new THREE.Color(kenar), (Math.sin(dx * 9 + j * 2) + 1) * 0.22);
        kutu(l, renk.getHex(), x + (bas + son) / 2, (j + 0.5) * kat, z, son - bas - 0.023, kat * 0.91, 0.07);
      }
    }
    for (const y of [kat * 0.64, yuk]) kutu(l, kenar, x, y, z + 0.033, en + 0.06, kat * 0.19, 0.11);
  }

  function kuleIsle(l, x, z, r, yuk, tas, kenar) {
    for (const y of [0.15, yuk * 0.46, yuk * 0.84, yuk * 0.99]) {
      silL(l, kenar, x, y, z, r * 1.045, 0.075 + r * 0.06, 0, 0, 24);
    }
    for (const yon of [-0.82, 0, 0.82]) {
      const dx = Math.sin(yon) * r, dz = Math.cos(yon) * r;
      const en = r * 0.32, y = yuk * 0.66;
      l.push(p(yKutu(en + 0.15, r * 0.78, 0.13, 0.08), kenar, x + dx, y, z + dz, 0, yon, 0));
      l.push(p(yKutu(en, r * 0.59, 0.08, 0.07), 0x24293a, x + dx * 1.044, y, z + dz * 1.044, 0, yon, 0));
      kutu(l, tas, x + dx * 1.085, y - r * 0.35, z + dz * 1.085, en + 0.19, 0.065, 0.16, yon);
    }
  }

  const gezegenler = new Map();
  function gezegen(tur, r) {
    if (!gezegenler.has(tur)) {
      const dunya = tur === "dunya";
      const doku = O.dokuYap(512, 256, (c, w, h) => {
        const zemin = c.createLinearGradient(0, 0, 0, h);
        for (const [i, renk] of (dunya
          ? ["#bbcdd7", "#254e78", "#315a81", "#386486", "#dbe3e4"]
          : ["#a1a4a7", "#aa8265", "#c8aa82", "#805f54", "#b39d80"]).entries()) zemin.addColorStop(i / 4, renk);
        c.fillStyle = zemin; c.fillRect(0, 0, w, h);
        let tohum = dunya ? 6401 : 903;
        const rast = () => (tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0) / 4294967296;
        if (dunya) for (const [x, y, sx, sy] of [[90, 103, 63, 47], [143, 157, 26, 53], [290, 97, 86, 36], [279, 143, 37, 42], [415, 167, 35, 22]]) {
          for (let j = 0; j < 240; j++) {
            const a = rast() * PI * 2, r = Math.sqrt(rast());
            c.fillStyle = ["#697f55", "#8b9261", "#a9a479", "#536d55"][j % 4];
            c.beginPath(); c.ellipse(x + Math.cos(a) * sx * r, y + Math.sin(a) * sy * r, 2 + rast() * 7, 2 + rast() * 6, a, 0, 2 * PI); c.fill();
          }
        }
        for (let i = 0; i < 4300; i++) {
          const x = rast() * w, y = rast() * h;
          c.fillStyle = dunya ? "rgba(215,230,233,.14)" : i % 3 ? "rgba(225,202,167,.22)" : "rgba(102,66,56,.25)";
          c.fillRect(x, y, 2 + rast() * (dunya ? 21 : 74), 0.5 + rast() * 3);
        }
      });
      gezegenler.set(tur, new THREE.MeshStandardMaterial({ map: doku, emissiveMap: doku, emissive: 0x303030, roughness: 1, envMapIntensity: 0, fog: false }));
    }
    return new THREE.Mesh(new THREE.SphereGeometry(r, 40, 26), gezegenler.get(tur));
  }

  // BÜYÜK DÜNYA AĞI (v6.0): dünya boyu süs listesi karelere bölünür; kamera görmeyen kareler hiç çizilmez, sisin arkasındakiler gizlenir.
  // Dünya büyüklüğündeki her liste ag() yerine bununla eklenir.
  const kareler = [], kM = new THREE.Vector3();
  function parcaliAg(l, golge = true, malzeme = mPlastik, boy = 42) {
    const g = new THREE.Group(), K_ = new Map();
    for (const q of l) { const a = Math.round(q.x / boy) + "/" + Math.round(q.z / boy); if (!K_.has(a)) K_.set(a, []); K_.get(a).push(q); }
    for (const u of K_.values()) { const m = new THREE.Mesh(birlestir(u), malzeme); m.castShadow = golge; m.receiveShadow = true; g.add(m); kareler.push(m); }
    return g;
  }
  function karelerIzle(kamera) {
    const uzak = O.sahne.fog.far + 6;
    for (const m of kareler) { if (!m.parent || !m.parent.visible || (m.parent.parent && !m.parent.parent.visible)) continue; const b = m.geometry.boundingSphere; m.visible = kM.copy(b.center).applyMatrix4(m.matrixWorld).distanceTo(kamera.position) - b.radius < uzak; }
  }

  // GÖL: girintili kıyı, kum şeridi, gerçek su yüzeyi, kıyıda taş ve saz. l: taş / saz bu listeye eklenir, dönen grup sahneye konur
  function golYap(l, x, z, r, y = 0.09) {
    const g = new THREE.Group(), kiyi = (k, a) => k * r * (1 + 0.1 * Math.sin(a * 2 + x) + 0.06 * Math.sin(a * 3 + z) + 0.03 * Math.sin(a * 7));
    const disk = (k, yy, mal) => { const n = 72, P = [0, 0, 0], N = [0, 1, 0], U = [0.5, 0.5], C = [1, 1, 1], I = []; for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, q = kiyi(k, a), X = Math.sin(a) * q, Z = Math.cos(a) * q; P.push(X, 0, Z); N.push(0, 1, 0); C.push(1, 1, 1); U.push(0.5 + X / r / 2, 0.5 - Z / r / 2); if (i) I.push(0, i, i + 1); }
      const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); e.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); e.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); e.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); e.setIndex(I);
      const m = new THREE.Mesh(e, mal); m.position.set(x, yy, z); m.receiveShadow = true; g.add(m); };
    disk(1.1, y - 0.015, yuzey("kum", r / 2, r / 2, 0xe2cfa0)); disk(1, y + 0.02, suMalzeme(suDoku(Math.max(1, Math.round(r / 5)), Math.max(1, Math.round(r / 5)))));
    for (let i = 0; i < 9; i++) { const a = i * 2.4, q = kiyi(1.07, a); if (i % 3) kayaL(l, x + Math.sin(a) * q, z + Math.cos(a) * q, 0.4 + i % 4 * 0.12, y - 0.05, false); else for (let k = 0; k < 4; k++) l.push(p(cimenGeo, 0x4f8f3a, x + Math.sin(a + k * 0.05) * q, y, z + Math.cos(a + k * 0.05) * q, 0, k, 0, 0.8, 1.3, 0.8)); }
    return g;
  }

  // KAYAN KENAR ŞERİDİ (v5.169): oyuncunun z≈0'da durup dünyanın ona doğru aktığı oyunlarda (Dinozordan Kaç, Kayak)
  // yandaki ağaç / ev / dağ dekoru da dünyayla birlikte akmalı; yoksa oyuncuyla birlikte kayıyor gibi görünür.
  // uret(l) dekoru boy uzunluğunda bir parçaya koyar; 3 kopya arka arkaya dizilir, akış boy kadar ilerleyince sarar.
  // Ana döngü dünya adımını seritKaydir(adim) ile verir; görünmeyen (gizli grup içindeki) şeritler kaymaz.
  const seritler = [];
  function kayanSerit(uret, boy, malzeme = dogal) {
    const l = []; kabaIle(uret)(l);
    const geo = birlestir(l), g = new THREE.Group();
    const kop = [0, 1, 2].map(() => { const m = new THREE.Mesh(geo, malzeme); m.receiveShadow = true; g.add(m); return m; });
    const s = { g, ofs: 0, yerlestir() { kop.forEach((m, i) => { m.position.z = s.ofs - i * boy; m.visible = m.position.z > -168; }); },      // sisin arkasında kalan kopya çizilmez
     
      kaydir(adim) { s.ofs = ((s.ofs + adim) % boy + boy) % boy; s.yerlestir(); }, sifirla() { s.ofs = 0; s.yerlestir(); } };
    s.yerlestir(); seritler.push(s); return s;
  }
  const gorunur = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  function seritKaydir(adim) { for (const s of seritler) if (gorunur(s.g)) s.kaydir(adim); }

  let kosuUfku;
  function kosuUfukGoster(etkin) {
    if (!etkin) { if (kosuUfku) kosuUfku.g.visible = false; return; }
    if (!kosuUfku) {
      const BOY = 14 * 7.3;
      kosuUfku = kayanSerit(l => {
        for (const yan of [-1, 1]) {
          for (let i = 0; i < 14; i++) {
            const x = yan * (16.5 + i % 3 * 3.8), z = 9 - i * 7.3;
            if (i % 2) yaprakAgacParca(l, x, z, 0.83 + i % 4 * 0.14);
            else camAgacParca(l, x, z, 1 + i % 3 * 0.23);
            kayaL(l, x - yan * 2.7, z + 1.8, 0.7 + i % 3 * 0.23);
            caliL(l, x - yan * 4, z - 1.9, 0.72);
            if (i % 4 === 1) {
              const zK = z + 1.8, xK = x - yan * 2.4;
              kasaL(l, xK, zK, 0.78); kasaL(l, xK - yan, zK + 1.12, 0.62);
            }
          }
          for (let i = 0; i < 7; i++) {
            const x = yan * (29 + i % 3 * 10), z = 8 - i * BOY / 7;
            kureL(l, i % 2 ? 0x4d945e : 0x5aab5d, x, -1.2, z, 10, 5.2 + i % 3, 12, 18);
            for (let j = 0; j < 3; j++) camAgacParca(l, x + Math.sin(j * 2 + i) * 4, z - j * 2.8, 1.45);
          }
        }
      }, BOY);
      O.sahne.add(kosuUfku.g);
    }
    kosuUfku.sifirla(); kosuUfku.g.visible = true;
  }

  let oda;
  function odaGoster(id) {
    const etkin = id !== "ip2" && ["boks", "dans", "davul", "duvar", "ip", "kirma"].includes(id.replace(/2$/, ""));
    if (!etkin) { if (oda) oda.visible = false; return; }
    if (!oda) {
      oda = new THREE.Group();
      O.sahne.add(oda);
      const doku = O.dokuYap(1024, 1024, (c, w, h) => {      // gök mavisi duvar kâğıdı: sıva dokusu, bulutlar, yıldızlar, ince dikey bantlar
        let t = 77; const r = () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296;
        c.fillStyle = "#8fbfe6"; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "rgba(255,255,255,.07)" : "rgba(40,90,150,.05)"; c.fillRect(i * w / 8, 0, w / 8, h); }
        const bulut = (x, y, s) => { c.fillStyle = "rgba(255,255,255,.86)"; for (const [a, b, q] of [[-26, 6, 17], [-6, -6, 24], [18, -2, 20], [36, 8, 14], [4, 9, 22]]) { c.beginPath(); c.arc(x + a * s, y + b * s, q * s, 0, 7); c.fill(); } c.fillStyle = "rgba(120,165,205,.22)"; c.fillRect(x - 40 * s, y + 20 * s, 82 * s, 7 * s); };
        const yildiz = (x, y, s, a) => { c.fillStyle = "#ffd76a"; c.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? s * 0.46 : s, f = a + k * PI / 5; c.lineTo(x + Math.sin(f) * q, y - Math.cos(f) * q); } c.fill(); };
        for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = (i + 0.5 + (j % 2) * 0.5) % 4 * w / 4, y = (j + 0.5) * h / 4; if ((i + j) % 2) bulut(Math.min(w - 60, Math.max(60, x)), y, 1); else { yildiz(x, y, 20, r()); yildiz((x + 74) % w, y + 46, 9, r()); yildiz((x + w - 66) % w, y - 40, 11, r()); } }
        for (let i = 0; i < 26000; i++) { c.fillStyle = r() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(30,60,100,.05)"; c.fillRect(r() * w, r() * h, 2, 2); }
      }, 4, 1.8);
      const duvarM = new THREE.MeshStandardMaterial({ map: doku, bumpMap: doku, bumpScale: 0.25, roughness: 0.92, envMapIntensity: 0.5, fog: false });
      const arka = new THREE.Mesh(new THREE.PlaneGeometry(68, 29), duvarM);
      arka.position.set(0, 14.5, -24); arka.receiveShadow = true; oda.add(arka);
      for (const yan of [-1, 1]) {
        const duvar = new THREE.Mesh(arka.geometry, duvarM);
        duvar.position.set(yan * 31.5, 14.5, 7); duvar.rotation.y = -yan * PI / 2; oda.add(duvar);
      }
      const l = [], kumas = [], par = [];
      const yuvarlak = (liste, renk, x, y, z, w, h, d, r = 0.18, ry = 0, rx = 0, rz = 0) =>
        liste.push(p(yKutu(w, h, d, r), renk, x, y, z, rx, ry, rz));
      const ahsap = 0xd58e48, koyuAhsap = 0x974b29, turkuaz = 0x04a99f, lacivert = 0x243e9c;
      // Beyaz ahşap lambri: süpürgelik, dikey panolar, üst pervaz
      for (const [yan, uz] of [[0, 63], [-1, 54], [1, 54]]) {
        const ek = (renk, u, y, w_, h_, d_, cik = 0) => yan ? kutu(l, renk, yan * (31.32 - cik), y, 3 + u, d_, h_, w_) : kutu(l, renk, u, y, -23.82 + cik, w_, h_, d_);
        ek(0xfaf6ec, 0, 2.6, uz, 5.2, 0.2); ek(0xffffff, 0, 0.45, uz, 0.9, 0.3, 0.12); ek(0xffffff, 0, 5.25, uz, 0.26, 0.42, 0.16); ek(0xf1ebdc, 0, 5.05, uz, 0.12, 0.26, 0.1);
        for (let k = 0; k < uz / 2.6; k++) { const u = -uz / 2 + (k + 0.5) * 2.6; ek(0xffffff, u, 2.95, 2.1, 3.5, 0.07, 0.12); ek(0xf5efe1, u, 2.95, 1.7, 3.1, 0.07, 0.15); }
        for (const q of l.slice(-1)) q.yuz = "boya";
      }

      // Pencere, perdeler ve gece gökyüzü posteri.
      yuvarlak(l, 0xffffff, 0, 11.3, -23.58, 7.9, 8.75, 0.46);
      const manzara = O.dokuYap(512, 512, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h * 0.7); g.addColorStop(0, "#3f93dc"); g.addColorStop(1, "#d3ecf7"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        const s = c.createRadialGradient(w * 0.74, h * 0.2, 4, w * 0.74, h * 0.2, 130); s.addColorStop(0, "#fffdf0"); s.addColorStop(0.2, "rgba(255,244,190,.9)"); s.addColorStop(1, "rgba(255,240,190,0)"); c.fillStyle = s; c.fillRect(0, 0, w, h);
        let t = 31; const r = () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296;
        for (let i = 0; i < 260; i++) { const k = Math.floor(i / 65), f = r() * 6.28, q = Math.sqrt(r()) * 46; c.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.12})`; c.beginPath(); c.arc([90, 250, 400, 170][k] + Math.cos(f) * q * 1.7, [110, 190, 130, 60][k] + Math.sin(f) * q * 0.55, 8 + r() * 16, 0, 7); c.fill(); }
        for (const [y, renk] of [[330, "#7fae8a"], [365, "#6ba85a"], [400, "#5b9c40"]]) { c.fillStyle = renk; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x * 0.012 + y) * 22 + Math.sin(x * 0.03 + y * 2) * 7); c.lineTo(w, h); c.fill(); }
        for (const [x, y, b] of [[80, 400, 62], [420, 415, 78], [300, 395, 40]]) { c.fillStyle = "#6e4a2c"; c.fillRect(x - b * 0.07, y - b * 0.3, b * 0.14, b * 0.8); for (let i = 0; i < 420; i++) { const f = r() * 6.28, q = Math.sqrt(r()) * b * 0.62, yy = Math.sin(f) * q; c.fillStyle = `hsl(${92 + r() * 24},${48 + r() * 16}%,${26 + (0.5 - yy / b) * 22 + r() * 8}%)`; c.beginPath(); c.arc(x + Math.cos(f) * q, y - b * 0.72 + yy, 2 + r() * 4, 0, 7); c.fill(); } }
        for (let i = 0; i < 1500; i++) { c.fillStyle = `hsla(${88 + r() * 26},55%,${28 + r() * 26}%,.6)`; c.fillRect(r() * w, 420 + r() * 92, 1.4, 5 + r() * 7); }
      });
      const camM = new THREE.Mesh(new THREE.PlaneGeometry(7.16, 7.98), new THREE.MeshBasicMaterial({ map: manzara, fog: false })); camM.position.set(0, 11.3, -23.24); oda.add(camM);
      kutu(l, 0xffffff, 0, 11.3, -23.05, 7.19, 0.19, 0.24); kutu(l, 0xffffff, 0, 7.1, -22.8, 8.6, 0.24, 1.1);
      kutu(l, 0xffffff, 0, 11.3, -23.05, 0.22, 8.03, 0.24);
      silL(l, 0x353982, 0, 16, -22.98, 0.14, 10.5, 0, PI / 2, 14);
      for (const yan of [-1, 1]) {
        { const g = new THREE.PlaneGeometry(2.5, 8.6, 60, 14), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getY(i), bel = Math.exp(-Math.pow((v + 1.5) / 1.1, 2)); P.setXYZ(i, u * (1 - 0.42 * bel) + yan * 0.42 * bel, v, Math.sin(u * 17 + Math.sin(v * 0.7) * 0.5) * 0.14 * (1 - 0.35 * bel) + 0.1 * bel); } g.computeVertexNormals(); g.userData.yuz = "kumas"; kumas.push(p(g, 0xe4473f, yan * 4.65, 11.7, -22.6)); }
        kutu(l, 0xffc32d, yan * 4.98, 10.25, -22.42, 1.35, 0.2, 0.2); for (let i = 0; i < 9; i++) l.push(p(simit(0.2, 0.03), 0xd9b04a, yan * (3.5 + i * 0.29), 16, -22.98, 0, PI / 2));
      }

      // Sağda yüksek başlıklı yatak ve kapitone yorgan.
      const yatakX = 11.1, yatakZ = -16.6, e = 6.4, b = 10.4;
      for (const yan of [-1, 1]) {
        for (const uc of [-1, 1]) yuvarlak(l, koyuAhsap, yatakX + yan * 2.79, 0.71, yatakZ + uc * 4.7, 0.56, 1.42, 0.62);
        yuvarlak(l, ahsap, yatakX + yan * 3.13, 1.35, yatakZ, 0.39, 1.26, b);
      }
      yuvarlak(l, koyuAhsap, yatakX, 1.26, yatakZ, e - 0.25, 0.55, b - 0.12);
      yuvarlak(l, ahsap, yatakX, 2.8, yatakZ - 5.1, e + 0.25, 4.8, 0.58, 0.27);
      yuvarlak(l, 0xf6b95c, yatakX, 4.0, yatakZ - 4.78, e - 0.58, 1.92, 0.22);
      yuvarlak(l, ahsap, yatakX, 1.11, yatakZ + 5.05, e + 0.13, 1.58, 0.44, 0.22);
      yuvarlak(kumas, 0xffdfa0, yatakX, 2.16, yatakZ, e - 0.39, 0.71, b - 0.58, 0.27);
      yuvarlak(kumas, turkuaz, yatakX, 2.49, yatakZ + 1.1, e - 0.31, 0.33, b - 2.9);
      yuvarlak(kumas, lacivert, yatakX, 2.59, yatakZ - 2.52, e - 0.22, 0.26, 0.74);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) {
        const x = yatakX + (i - 2.5) * 0.94, z = yatakZ - 1.89 + j * 1.46;
        yuvarlak(kumas, [0x05a998, 0x0b95ba, 0x30c7aa, 0x127fc0][(i + j * 3) % 4], x, 2.676, z, 0.92, 0.135, 1.43, 0.056);
        if ((i + j) % 3 === 0) yuvarlak(kumas, 0xffc542, x, 2.748, z, 0.23, 0.025, 0.23, 0.01, PI / 4);
      }
      yuvarlak(kumas, 0x0a91a2, yatakX, 2.33, yatakZ + 4.81, 6.11, 0.52, 0.25, 0.11);
      for (const yan of [-1, 1]) {
        yuvarlak(kumas, 0x07a7a2, yatakX + yan * 3, 2.1, yatakZ + 1.1, 0.23, 0.98, 7.4, 0.09);
        yuvarlak(kumas, yan < 0 ? 0xffdb82 : 0xffbf52, yatakX + yan * 1.45, 2.79, yatakZ - 3.54, 2.6, 0.52, 1.59, 0.25, yan * 0.08);
      }
      yuvarlak(l, 0xffab39, 16.45, 1.17, -20.0, 2.6, 2.33, 2.5);
      for (let i = 0; i < 2; i++) {
        kutu(l, 0xe07730, 16.45, 0.81 + i * 0.83, -18.72, 2.25, 0.7, 0.09);
        kureL(l, 0x873625, 16.45, 0.81 + i * 0.83, -18.6, 0.17, 0.13, 0.11);
      }
      silL(l, 0x153b99, 16.45, 2.63, -20, 0.65, 0.14);
      silL(l, 0x2562c4, 16.45, 3.35, -20, 0.115, 1.32);
      l.push(p(new THREE.CylinderGeometry(0.44, 0.91, 0.95, 28), 0xff9c2f, 16.45, 4.16, -20));
      kureL(par, 0xffdc7d, 16.45, 3.86, -20, 0.38, 0.22, 0.38);

      // Solda çalışma masası, çekmeceler, sandalye, defter ve kalemlik.
      const masaX = -11.05, masaZ = -17.8;
      yuvarlak(l, ahsap, masaX, 4.18, masaZ, 7.9, 0.38, 4.7);
      yuvarlak(l, 0xe9aa60, masaX, 4.37, masaZ, 8.05, 0.16, 4.83);
      for (const x of [masaX - 3.53, masaX + 3.53]) for (const z of [masaZ - 1.91, masaZ + 1.91]) {
        yuvarlak(l, 0x293d99, x, 2.05, z, 0.34, 4.1, 0.36, 0.11);
      }
      yuvarlak(l, 0x1967cd, masaX - 2.3, 2.08, masaZ, 2.65, 4.05, 3.95);
      for (let i = 0; i < 4; i++) {
        const y = 0.72 + i * 0.88;
        yuvarlak(l, i % 2 ? 0x1762c8 : 0x2581e2, masaX - 2.3, y, masaZ + 2.04, 2.48, 0.74, 0.14, 0.055);
        yuvarlak(l, 0xffcb44, masaX - 2.3, y, masaZ + 2.19, 0.75, 0.115, 0.14, 0.05);
      }
      for (const yan of [-1, 1]) {
        yuvarlak(l, 0xad6536, -9.9 + yan * 1.16, 1.14, -13.1, 0.2, 2.28, 0.21, 0.065);
        yuvarlak(l, 0xad6536, -9.9 + yan * 1.16, 2.59, -11.39, 0.24, 5.16, 0.23, 0.078);
      }
      yuvarlak(l, turkuaz, -9.9, 2.26, -12.33, 2.72, 0.28, 2.22);
      yuvarlak(l, 0xe9a047, -9.9, 4.32, -11.38, 2.63, 1.54, 0.33, 0.2);
      yuvarlak(kumas, 0xf05a50, -9.9, 2.44, -12.38, 2.48, 0.23, 1.98);
      yuvarlak(l, 0x204ba7, -9.03, 4.5, -17.28, 2.51, 0.1, 1.65, 0.05, -0.2);
      yuvarlak(l, 0xffead5, -9.02, 4.57, -17.27, 2.42, 0.095, 1.55, 0.05, -0.2);
      for (let i = 0; i < 6; i++) kutu(l, 0x6ba1d1, -9.04 + i * 0.048, 4.622, -17.78 + i * 0.183, 1.82, 0.009, 0.018, -0.2);
      silL(l, 0xf15853, -13.45, 4.79, -16.97, 0.35, 0.7);
      for (let i = 0; i < 5; i++) kutu(l, [0xf3b72d, 0x2763e3, 0x15a270, 0xe43a54, 0x823be1][i], -13.66 + i * 0.12, 5.14 + i % 2 * 0.1, -16.98, 0.074, 0.78, 0.076, 0, 0, (i - 2) * 0.12);
      silL(l, 0x2264c9, -8.18, 4.54, -19.39, 0.56, 0.19);
      silL(l, 0x2264c9, -8.4, 5.48, -19.35, 0.103, 2.0, 0, 0.33);
      silL(l, 0x2264c9, -8.105, 6.27, -19.35, 0.091, 1.08, 0, -0.84);
      l.push(p(new THREE.CylinderGeometry(0.20, 0.59, 0.65, 20), 0x1c79dc, -7.78, 6.27, -19.35, 0, 0, -0.24));
      kureL(par, 0xffe696, -7.83, 5.99, -19.35, 0.24, 0.12, 0.24);
      yuvarlak(l, ahsap, -11, 8.6, -23.3, 6.51, 3.17, 0.3);
      kutu(l, 0xa66235, -11, 8.6, -23.1, 6.1, 2.79, 0.08);
      for (let i = 0; i < 4; i++) {
        const x = -13.35 + i * 1.46, y = 8.6 + (i % 2) * 0.27;
        kutu(l, [0xffc737, 0xff7957, 0x65baf6, 0x71d795][i], x, y, -23.02, 0.81, 1.13, 0.06, 0, 0, (i - 1.5) * 0.12);
        kureL(l, 0xffdd63, x, y + 0.4, -22.94, 0.07, 0.07, 0.04);
      }
      for (let i = 0; i < 4; i++) kasaL(l, -17.0 - i * 1.42, -20.6 + i * 0.88, 0.9, i * 0.48);

      const mobilya = new THREE.Mesh(birlestir(l), dogal);
      mobilya.castShadow = mobilya.receiveShadow = true;
      oda.add(mobilya, new THREE.Mesh(birlestir(kumas), O.mKumas), new THREE.Mesh(birlestir(par), mParlak));
    }
    oda.visible = true;
  }

  let kusGovde, kusKanat;
  function kusYap(renk = 0xbab9ad, acik = 0xe4dfc8) {
    const g = new THREE.Group();
    // Aynı iskelet ve tüy profili, farklı doğal renkler.
    kusGovde ||= new Map(); kusKanat ||= new Map();
    const anahtar = renk + ":" + acik;
    if (!kusGovde.has(anahtar)) {
      const l = [], k = [];
      l.push(
        p(kure(18), renk, 0, 0, 0, -0.04, 0, 0, 0.31, 0.29, 0.68),
        p(kure(16), acik, 0, -0.07, 0.25, -0.22, 0, 0, 0.29, 0.245, 0.51),
        p(kure(16), renk, 0, 0.18, 0.54, 0, 0, 0, 0.221, 0.217, 0.29),
        p(koni(12), 0xdc9b35, 0, 0.125, 0.91, PI / 2, 0, 0, 0.075, 0.29, 0.072)
      );
      for (const s of [-1, 1]) {
        l.push(p(kure(10), 0xc59147, s * 0.191, 0.227, 0.649, 0, 0, 0, 0.047));
        l.push(p(kure(8), 0x1b2024, s * 0.215, 0.227, 0.656, 0, 0, 0, 0.032));
      }
      for (let i = -3; i <= 3; i++) l.push(p(kure(10), i % 2 ? 0x515258 : renk, i * 0.065, 0.028, -0.65, -0.16, i * 0.15, 0, 0.065, 0.038, 0.43));
      k.push(p(kure(16), renk, 0.41, 0, -0.015, 0, 0.26, 0, 0.62, 0.095, 0.31));
      for (let i = 0; i < 9; i++) k.push(
        p(kure(10), i > 5 ? (i % 2 ? 0x4f5256 : 0x616366) : acik, 0.3 + i * 0.106, -0.022, -0.19 - i * 0.023, 0, -0.52 - i * 0.09, 0.014, 0.085, 0.041, 0.34 + i * 0.021)
      );
      kusGovde.set(anahtar, birlestir(O.sade(l))); kusKanat.set(anahtar, birlestir(O.sade(k)));
    }
    g.add(new THREE.Mesh(kusGovde.get(anahtar), dogal));
    const kanatlar = [];
    for (const s of [-1, 1]) {
      const k = new THREE.Group(), m = new THREE.Mesh(kusKanat.get(anahtar), dogal);
      k.position.x = s * 0.194; m.scale.x = s; k.add(m); g.add(k); kanatlar.push(k);
    }
    g.userData.solK = kanatlar[0]; g.userData.sagK = kanatlar[1];
    return g;
  }
  function kusCirp(g, faz) {
    const aci = 0.2 + Math.sin(faz) * 0.66;
    g.userData.solK.rotation.z = -aci; g.userData.sagK.rotation.z = aci;
  }

  let salon, salonDetay;
  function salonGoster(id) {
    const oyun = id.replace(/2$/, "");
    const etkin = ["bowling", "pence", "hafiza", "hokey"].includes(oyun);
    if (!etkin) {
      if (salon) salon.visible = false;
      return;
    }
    if (!salon) {
      salon = new THREE.Group();
      const l = [], aydinlatma = [];
      // Oyun alanının çevresindeki tribünler, servis panelleri ve tavan kirişleri.
      for (let yon = 0; yon < 4; yon++) {
        const a = yon * PI / 2, cs = Math.cos(a), sn = Math.sin(a);
        const parca = (renk, x, y, z, w, h, d) => kutu(l, renk, x * cs + z * sn, y, -x * sn + z * cs, w, h, d, a);
        parca(0x29476e, 0, 8, -29, 58, 16, 0.7);
        parca(0x1a436b, 0, 2.65, -28.53, 58, 2.25, 0.13);
        parca(0x177dad, 0, 4.1, -28.50, 58, 0.21, 0.2);
        parca(0x215a95, 0, 6.0, -28.51, 58, 0.13, 0.2);
        parca(0x202b34, 0, 0.65, -28.38, 58, 1.3, 0.42);
        for (let x = -24; x <= 24; x += 6) {
          parca(0x486791, x, 6.4, -28.45, 0.36, 12.8, 0.58);
          parca(0x213d69, x + 2.85, 8.8, -28.52, 4.2, 2.6, 0.12);
          for (let j = 0; j < 6; j++) parca(0x365782, x + 2.85, 7.8 + j * 0.4, -28.39, 4.0, 0.075, 0.12);
        }
      }
      for (const z of [-24, -12, 0, 12, 24]) {
        kutu(l, 0x33424e, 0, 13, z, 57, 0.42, 0.36);
        for (const x of [-20, -10, 0, 10, 20]) {
          kutu(l, 0x2b3842, x, 12.65, z, 3.6, 0.22, 0.7);
          kutu(aydinlatma, 0xffefcc, x, 12.51, z, 3.42, 0.075, 0.58);
        }
      }
      salon.add(new THREE.Mesh(birlestir(l), dogal), new THREE.Mesh(birlestir(aydinlatma), mParlak));
      salonDetay = new Map();
      O.sahne.add(salon);
    }
    if (!salonDetay.has(oyun)) {
      const l = [];
      for (const taraf of [-1, 1]) for (let i = 0; i < 7; i++) {
        const z = -20 + i * 6.5;
        if (oyun === "hokey") {
          for (let sira = 0; sira < 4; sira++) {
            const x = taraf * (20 + sira * 1.7), y = 0.36 + sira * 0.55;
            kutu(l, 0x46515c, x, y / 2, z, 1.72, y, 6.46);
            for (let j = 0; j < 6; j++) kutu(l, [0x0754b7, 0x078493, 0xec3745, 0xffb727][(i + j + sira) % 4], x + taraf * 0.25, y + 0.16, z + j - 2.5, 0.72, 0.32, 0.85);
          }
        } else {
          const x = taraf * 24;
          kutu(l, 0x7d6a58, x, 0.72, z, 2.6, 0.19, 4.0);
          kutu(l, 0x67584c, x + taraf, 1.05, z, 0.2, 0.72, 4.0);
          for (const dz of [-1.65, 1.65]) kutu(l, 0x39454f, x, 0.36, z + dz, 0.72, 0.72, 0.2);
        }
      }
      const m = new THREE.Mesh(birlestir(l), dogal);
      salon.add(m); salonDetay.set(oyun, m);
    }
    salon.visible = true;
    for (const [ad, m] of salonDetay) m.visible = ad === oyun;
  }

  // 5) ORTAK TEMALI UFUK & ARKA PLAN DEKORU (her açık hava / deniz / şehir / salon / uzay yeni oyununa tek satırda zengin çevre!)
  const ufukDekor = kabaIle(ufukKur);
  function ufukKur(grup, yari = 38, tema = "park") {
    const l = [], parlak = [], RENK = [R.kirmizi, R.sari, R.mavi, R.yesil, R.turuncu, R.mor, R.turkuaz];
    if (tema === "park" || tema === "sehir") {
      // Uzak ortak ağaç kuşağı + sevimli evler (veya şehir binaları)
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * PI * 2 + 0.1, r = yari + 8 + (i % 3) * 5, x = Math.sin(a) * r, z = Math.cos(a) * r;
        if (tema === "sehir" && i % 2 === 0) {
          const bh = 6 + (i % 4) * 3.5, bw = 4 + (i % 2) * 1.5;
          binaL(l, x, z, bw, bh, bw, [0x6296a7, 0xd4a653, 0xb67155, 0x629d80][i % 4], a);
        } else if (i % 3 === 0) {
          evL(l, x, z, 3.6, 2.8, 3.2, [0xf5ba60, 0x74b7d8, 0xeeb967][i % 3], RENK[i % 7], a);
        } else {
          agacL(l, x, z, 1.15 + (i % 3) * 0.25);
          if (i % 2) camAgacParca(l, x * 1.11, z * 1.11, 1.85 + i % 3 * 0.16);
        }
      }
      for (let i = 0; i < 12; i++) {
        const a = i * PI / 6 + 0.13, rr = yari + 8 + i % 3 * 3.8, x = Math.sin(a) * rr, z = Math.cos(a) * rr;
        caliL(l, x, z, 0.82);
        kayaL(l, x + 2.8, z + 2.4, 0.62 + i % 3 * 0.24);
        if (i % 3 === 0) { bankL(l, x - 2.5, z + 1.7, -a); lambaL(l, x - 4.1, z - 1.2, 3.6); }
      }
    } else if (tema === "deniz") {
      // Uzak tropik adalar + palmiyeler + deniz feneri + bulutlar
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * PI * 2 + 0.3, r = yari + 24 + (i % 2) * 10, x = Math.sin(a) * r, z = Math.cos(a) * r;
        l.push(p(kure(12), 0xe6c88a, x, -0.6, z, 0, 0, 0, 7 + (i % 3) * 2.5, 2.2, 6 + (i % 2) * 2));
        palmiyeParca(l, x + 1.2, z - 0.5, 1.4);
        if (i === 0) {
          l.push(p(sil(14), R.beyaz, x - 1.5, 3.5, z, 0, 0, 0, 1.1, 7, 1.1), p(sil(14), R.kirmizi, x - 1.5, 4.5, z, 0, 0, 0, 1.14, 1.4, 1.14), p(koni(14), R.kirmizi, x - 1.5, 7.6, z, 0, 0, 0, 1.3, 1.4, 1.3));
          parlak.push(p(kure(10), 0xfff3a0, x - 1.5, 6.7, z, 0, 0, 0, 0.72));
        }
      }
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * PI * 2, r = yari + 28;
        bulutL(l, Math.sin(a) * r, 16 + (i % 3) * 3, Math.cos(a) * r, 1.5);
      }
    } else if (tema === "uzay") {
      // Renkli gezegenler, halkalı Satürn ve yıldız kümeleri
      l.push(
        p(kure(16), 0xff8a4a, -36, 18, -58, 0, 0, 0, 8.5),
        p(simit(12.5, 1.2, PI * 2, 28), 0xffe09c, -36, 18, -58, 1.25, 0.3, 0),
        p(kure(16), 0x4ca6ff, 44, 24, -64, 0, 0, 0, 6.2),
        p(kure(14), 0xa86bff, 28, -14, -52, 0, 0, 0, 4.5)
      );
      for (let i = 0; i < 40; i++) {
        const a = i * 2.39996, r = 55 + (i % 5) * 10;
        parlak.push(p(kure(6), i % 3 ? 0xffffff : 0xffe69c, Math.sin(a) * r, -15 + (i % 9) * 6, Math.cos(a) * r, 0, 0, 0, 0.28 + (i % 3) * 0.14));
      }
    }
    if (l.length) grup.add(parcaliAg(l, false, dogal, 34));
    if (parlak.length) grup.add(new THREE.Mesh(birlestir(parlak), mParlak));
  }

  function baligiYap(renk) {
    const ag=(liste,_,mat)=>new THREE.Mesh(birlestir(liste),mat);
    const go = new THREE.Group(), l = [], kuyruk = new THREE.Group(), k = [], doga = dogal;
    kureL(l, renk, 0, 0, 0.01, 0.193, 0.22, 0.57, 18);
    kureL(l, 0xc6cbc3, 0, -0.11, 0.11, 0.175, 0.13, 0.46, 16);
    l.push(p(koni(4), 0x677a7c, 0, 0.24, -0.12, -0.36, 0, 0, 0.052, 0.33, 0.27));
    for (const dir of [-1, 1]) {
      kureL(l, 0xe6d095, dir * 0.14, 0.062, 0.369, 0.045, 0.064, 0.07, 12);
      kureL(l, 0x222833, dir * 0.174, 0.069, 0.382, 0.027, 0.037, 0.041, 10);
      for (let j = 0; j < 7; j++) {
        const z = 0.24 - j * 0.102, x = Math.sqrt(1 - (z / 0.60) ** 2) * 0.184 * dir;
        kureL(l, j % 2 ? 0xa7a274 : 0xd8c798, x, 0.045, z, 0.014, 0.031, 0.051, 8);
      }
      l.push(p(kure(10), renk, dir * 0.18, -0.079, -0.023, 0.11, dir * 0.71, dir * 0.42, 0.16, 0.032, 0.19));
    }
    k.push(p(kure(10), renk, 0, 0.016, -0.132, 0, 0, 0, 0.065, 0.13, 0.22));
    for (const dir of [-1, 1]) k.push(p(kure(12), 0x7e9893, 0, dir * 0.12, -0.24, dir * 0.75, 0, 0, 0.036, 0.095, 0.25));
    kuyruk.position.z = -0.47; kuyruk.add(ag(k, false, doga)); go.add(ag(l, false, doga), kuyruk);
    go.userData.kuyruk = kuyruk;
    return go;
  }

  const cimen = cimenKur(O, doga), cimDoku = (tx, ty) => gercekCimDoku(O.dokuYap, tx, ty);
  return { golYap, parcaliAg, karelerIzle, tepeL, mercanL, denizYosunuL, seyirciL, kabaIle, cimen, cimDoku, asfaltCiz, yolCizgi, doga, cicekL, mantarL, TAC, baligiYap, yolcuYap, yildizL, kaportaAg, arkaDonanim, boruL, tekerTak, tekerDondur, kosuUfukGoster, kayanSerit, seritKaydir, suMalzeme, surIsle, kuleIsle, odaGoster, kusYap, kusCirp, arabaYap, arabaGeo, trafikAraba, tekerL, bankL, kasaL, varilL, cayirL, kaplama, binaL, BOX, kutu, silL, kureL, koniL, suDoku, gezegen, salonGoster, dogal, yuzey, tasGeo, kayaGeo, yaprakAgacParca, camAgacParca, palmiyeParca, yaprakAgacGeo, camAgacGeo, palmiyeGeo, agacL, caliL, kayaL, bulutL, evL, lambaL, teker, konL, citYap, ufukDekor };
}
