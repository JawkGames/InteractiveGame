// Interactive Game — ORTAK 3D DOĞA VE ÇEVRE KÜTÜPHANESİ
// Tüm oyunlarda aynı yüksek kaliteli ağaçlar (yapraklı meşe, çam, palmiye), çalılar, kayalar, evler,
// tekerlekler, koniler, çitler, sokak lambaları, bulutlar ve temalı ufuk dekorları buradan gelir.
export default function cevreKur(O) {
  const { THREE, R, PI, p, sil, kure, koni, simit, yKutu, birlestir, mPlastik, mBoya, mCam, mParlak, mCelik } = O;
  const BOX = new THREE.BoxGeometry(1, 1, 1);
  const kutu = (l, renk, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) => l.push(p(BOX, renk, x, y, z, rx, ry, rz, w, h, d));
  const silL = (l, renk, x, y, z, r, h, rx = 0, rz = 0, seg = 14) => l.push(p(sil(seg), renk, x, y, z, rx, 0, rz, r, h, r));
  const kureL = (l, renk, x, y, z, sx, sy, sz, seg = 12) => l.push(p(kure(seg), renk, x, y, z, 0, 0, 0, sx, sy, sz));
  const koniL = (l, renk, x, y, z, r, h, seg = 10) => l.push(p(koni(seg), renk, x, y, z, 0, 0, 0, r, h, r));

  // 1) ORTAK YAPRAKLI AĞAÇ (kök destekli gövde, yan dallar, 8 katmanlı 3 ton canlı yaprak tacı + opsiyonel meyveler)
  function yaprakAgacParca(l, x = 0, z = 0, s = 1, meyve = false) {
    // Kök kaidesi + kalın kabuklu gövde + 2 yan dal
    l.push(
      p(sil(10), 0x6b4528, x, 0.18 * s, z, 0, 0, 0, 0.36 * s, 0.36 * s, 0.36 * s),
      p(sil(10), 0x7c502e, x, 1.05 * s, z, 0, 0, 0, 0.23 * s, 1.85 * s, 0.23 * s),
      p(sil(8), 0x6b4528, x - 0.3 * s, 1.55 * s, z + 0.08 * s, 0, 0, 0.65, 0.1 * s, 0.72 * s, 0.1 * s),
      p(sil(8), 0x6b4528, x + 0.28 * s, 1.72 * s, z - 0.08 * s, 0, 0, -0.62, 0.09 * s, 0.65 * s, 0.09 * s)
    );
    // 8 katmanlı dolgun yaprak bulutları (koyu gölge alt, canlı orta, parlak güneşli tepe)
    const tac = [
      [0, 2.35, 0, 1.18, 0.96, 1.18, 0x35823b],
      [-0.74, 2.25, 0.28, 0.78, 0.68, 0.78, 0x3d9442],
      [0.72, 2.3, -0.24, 0.8, 0.7, 0.8, 0x3d9442],
      [0.18, 2.22, 0.76, 0.74, 0.64, 0.74, 0x46a64b],
      [-0.22, 2.28, -0.74, 0.76, 0.66, 0.76, 0x35823b],
      [-0.36, 2.95, 0.22, 0.86, 0.74, 0.86, 0x52b852],
      [0.4, 2.92, -0.18, 0.82, 0.72, 0.82, 0x5ec45a],
      [0, 3.35, 0, 0.68, 0.56, 0.68, 0x76d668]
    ];
    for (const [dx, dy, dz, sx, sy, sz, rnk] of tac) {
      l.push(p(kure(12), rnk, x + dx * s, dy * s, z + dz * s, 0, 0, 0, sx * s, sy * s, sz * s));
    }
    if (meyve) {
      for (const [dx, dy, dz] of [[-0.65, 2.35, 0.65], [0.68, 2.55, 0.55], [0.15, 2.85, -0.72], [-0.45, 2.95, -0.45]]) {
        l.push(p(kure(6), R.kirmizi, x + dx * s, dy * s, z + dz * s, 0, 0, 0, 0.11 * s));
      }
    }
  }

  // 2) ORTAK ÇAM AĞACI (kök tabanlı gövde + 5 kademeli koyudan açığa çam katları + opsiyonel kar)
  function camAgacParca(l, x = 0, z = 0, s = 1, karli = false) {
    l.push(
      p(sil(10), 0x5c3c24, x, 0.15 * s, z, 0, 0, 0, 0.3 * s, 0.3 * s, 0.3 * s),
      p(sil(10), 0x6e482c, x, 0.72 * s, z, 0, 0, 0, 0.2 * s, 1.3 * s, 0.2 * s)
    );
    const katlar = [
      [1.45, 1.35, 1.25, 0x226634],
      [2.18, 1.12, 1.15, 0x2c7c3f],
      [2.85, 0.9, 1.05, 0x37944c],
      [3.45, 0.66, 0.92, 0x45ab59],
      [3.98, 0.4, 0.74, 0x57c268]
    ];
    katlar.forEach(([y, r, h, rnk], i) => {
      l.push(p(koni(9), rnk, x, y * s, z, 0, i * 0.45, 0, r * s, h * s, r * s));
      if (karli && i >= 1) {
        l.push(p(koni(9), 0xf4f9ff, x, (y + h * 0.16) * s, z, 0, i * 0.45, 0, r * 0.78 * s, h * 0.56 * s, r * 0.78 * s));
      }
    });
  }

  // 3) ORTAK TROPİK PALMİYE (boğumlu eğik gövde, hindistan cevizleri, 6 kavisli tropik yaprak)
  function palmiyeParca(l, x = 0, z = 0, s = 1) {
    const bogum = [[0, 0.45, 0, 0.05], [0.08, 1.2, 0, 0.12], [0.22, 1.95, 0, 0.18], [0.42, 2.68, 0, 0.22]];
    bogum.forEach(([dx, dy, dz, rz], i) => {
      const r = (0.24 - i * 0.035) * s;
      l.push(p(sil(10), i % 2 ? 0x9c6e42 : 0x875c34, x + dx * s, dy * s, z + dz * s, 0, 0, -rz, r, 0.82 * s, r));
    });
    const tx = x + 0.52 * s, ty = 3.12 * s, tz = z;
    for (let i = 0; i < 3; i++) {
      const a = i * 2.09;
      l.push(p(kure(8), 0x5c381e, tx + Math.cos(a) * 0.18 * s, ty - 0.12 * s, tz + Math.sin(a) * 0.18 * s, 0, 0, 0, 0.14 * s));
    }
    for (let i = 0; i < 6; i++) {
      const a = i * PI / 3, cs = Math.cos(a), sn = Math.sin(a);
      l.push(
        p(kure(8), i % 2 ? 0x3da348 : 0x4ebd56, tx + cs * 0.78 * s, ty + 0.12 * s, tz + sn * 0.78 * s, 0, -a, -0.35, 0.85 * s, 0.1 * s, 0.28 * s),
        p(kure(8), 0x5fd165, tx + cs * 1.45 * s, ty - 0.22 * s, tz + sn * 1.45 * s, 0, -a, -0.85, 0.62 * s, 0.08 * s, 0.2 * s)
      );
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
  function caliL(l, x, z, s = 1) {
    const pos = [[0, 0.36, 0, 0.56, 0.44, 0.56, 0x3d9442], [-0.36, 0.28, 0.18, 0.42, 0.34, 0.42, 0x4db052], [0.34, 0.28, -0.15, 0.4, 0.34, 0.4, 0x35823b], [0.05, 0.56, 0.05, 0.36, 0.28, 0.36, 0x62c762]];
    for (const [dx, dy, dz, sx, sy, sz, rnk] of pos) l.push(p(kure(10), rnk, x + dx * s, dy * s, z + dz * s, 0, 0, 0, sx * s, sy * s, sz * s));
    const cr = [R.pembe, R.sari, R.beyaz, R.turuncu][Math.abs(Math.round(x * 3 + z * 5)) % 4];
    l.push(p(kure(6), cr, x - 0.16 * s, 0.64 * s, z + 0.22 * s, 0, 0, 0, 0.09 * s), p(kure(6), R.sari, x + 0.2 * s, 0.58 * s, z - 0.14 * s, 0, 0, 0, 0.08 * s));
  }

  function kayaL(l, x, z, s = 1) {
    l.push(
      p(kure(8), 0x8a929e, x, 0.34 * s, z, 0.2, 0.4, 0.1, 0.72 * s, 0.48 * s, 0.62 * s),
      p(kure(8), 0x737b87, x + 0.42 * s, 0.22 * s, z + 0.24 * s, 0.1, 0.8, 0.2, 0.44 * s, 0.32 * s, 0.38 * s),
      p(kure(8), 0x9fa8b5, x - 0.32 * s, 0.2 * s, z - 0.22 * s, 0, 0.3, 0.3, 0.36 * s, 0.26 * s, 0.34 * s)
    );
  }

  function bulutL(l, x, y, z, s = 1) {
    const pos = [[0, 0, 0, 1.5, 0.95, 1.1], [-1.15, -0.15, 0.1, 1.05, 0.72, 0.9], [1.18, -0.12, -0.08, 1.12, 0.76, 0.92], [-0.45, 0.45, 0.05, 0.92, 0.68, 0.82], [0.52, 0.42, -0.06, 0.88, 0.64, 0.8]];
    for (const [dx, dy, dz, sx, sy, sz] of pos) l.push(p(kure(10), 0xffffff, x + dx * s, y + dy * s, z + dz * s, 0, 0, 0, sx * s, sy * s, sz * s));
  }

  function evL(l, x, z, w = 3.2, h = 2.6, d = 2.8, duvarR = 0xfff0d2, catiR = R.kirmizi, ry = 0) {
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const pt = (lx, ly, lz) => [x + lx * cs + lz * sn, ly, z - lx * sn + lz * cs];
    l.push(
      p(yKutu(w + 0.18, 0.32, d + 0.18, 0.04), 0x9aa0ab, ...pt(0, 0.16, 0), 0, ry, 0),
      p(yKutu(w, h, d, 0.08), duvarR, ...pt(0, h / 2 + 0.16, 0), 0, ry, 0),
      p(koni(4), catiR, ...pt(0, h + 0.95, 0), 0, ry + PI / 4, 0, w * 0.82, 1.75, d * 0.82),
      p(yKutu(0.45, 0.85, 0.45, 0.04), 0x8a5233, ...pt(w * 0.24, h + 1.15, -d * 0.14), 0, ry, 0),
      p(yKutu(0.75, 1.25, 0.12, 0.04), 0x7c4f2b, ...pt(0, 0.78, d / 2 + 0.03), 0, ry, 0),
      p(yKutu(0.62, 0.62, 0.1, 0.03), 0x8be2ff, ...pt(-w * 0.28, h * 0.56, d / 2 + 0.03), 0, ry, 0),
      p(yKutu(0.62, 0.62, 0.1, 0.03), 0x8be2ff, ...pt(w * 0.28, h * 0.56, d / 2 + 0.03), 0, ry, 0)
    );
  }

  function lambaL(l, x, z, h = 4.2) {
    l.push(
      p(sil(10), 0x4b5563, x, 0.22, z, 0, 0, 0, 0.22, 0.44, 0.22),
      p(sil(8), 0x6b7280, x, h / 2, z, 0, 0, 0, 0.08, h, 0.08),
      p(koni(10), 0x3b404d, x, h + 0.25, z, 0, 0, 0, 0.34, 0.24, 0.34),
      p(kure(10), 0xfff2a8, x, h + 0.02, z, 0, 0, 0, 0.22)
    );
  }

  // Detaylı tekerlek (kauçuk lastik + jant çemberi + göbek + 5 bijon)
  function teker(l, x, y, z, r, en) {
    const s = Math.sign(x) || 1;
    silL(l, 0x22202a, x, y, z, r, en, 0, PI / 2, 18);
    silL(l, 0xd2d8e4, x + s * en * 0.05, y, z, r * 0.58, en * 1.02, 0, PI / 2, 14);
    silL(l, 0x5c6473, x + s * en * 0.1, y, z, r * 0.24, en * 1.04, 0, PI / 2, 10);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.256;
      l.push(p(kure(6), 0x3b404d, x + s * (en * 0.52), y + Math.sin(a) * r * 0.38, z + Math.cos(a) * r * 0.38, 0, 0, 0, r * 0.08));
    }
  }

  // Detaylı trafik konisi (taban + çift reflektör bant)
  function konL(l, x, z) {
    l.push(
      p(yKutu(0.56, 0.06, 0.56, 0.02), 0x2a2733, x, 0.03, z),
      p(koni(12), R.turuncu, x, 0.36, z, 0, 0, 0, 0.24, 0.66, 0.24),
      p(sil(12), R.beyaz, x, 0.44, z, 0, 0, 0, 0.155, 0.1, 0.155),
      p(sil(12), R.beyaz, x, 0.24, z, 0, 0, 0, 0.205, 0.08, 0.205)
    );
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

  // 5) ORTAK TEMALI UFUK & ARKA PLAN DEKORU (her açık hava / deniz / şehir / salon / uzay yeni oyununa tek satırda zengin çevre!)
  function ufukDekor(grup, yari = 38, tema = "park") {
    const l = [], parlak = [], RENK = [R.kirmizi, R.sari, R.mavi, R.yesil, R.turuncu, R.mor, R.turkuaz];
    if (tema === "park" || tema === "sehir") {
      // Yeşil ufuk tepeleri + gökyüzü bulutları
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * PI * 2, r = yari + 42;
        l.push(p(kure(14), [0x6bbd62, 0x5aa854, 0x7eca70][i % 3], Math.sin(a) * r, -4, Math.cos(a) * r, 0, 0, 0, 22, 14 + (i % 3) * 3.5, 16));
      }
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * PI * 2 + 0.2, r = yari + 22 + (i % 3) * 8;
        bulutL(l, Math.sin(a) * r, 18 + (i % 3) * 3.5, Math.cos(a) * r, 1.4 + (i % 2) * 0.4);
      }
      // Uzak ortak ağaç kuşağı + sevimli evler (veya şehir binaları)
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * PI * 2 + 0.1, r = yari + 8 + (i % 3) * 5, x = Math.sin(a) * r, z = Math.cos(a) * r;
        if (tema === "sehir" && i % 2 === 0) {
          const bh = 6 + (i % 4) * 3.5, bw = 4 + (i % 2) * 1.5;
          l.push(p(yKutu(bw, bh, bw, 0.15), [0xe8f0ff, 0xfff0d2, 0xfce8f3, 0xdff5f0][i % 4], x, bh / 2, z, 0, a, 0));
          l.push(p(yKutu(bw + 0.25, 0.35, bw + 0.25, 0.06), RENK[i % 7], x, bh + 0.15, z, 0, a, 0));
        } else if (i % 3 === 0) {
          evL(l, x, z, 3.6, 2.8, 3.2, [0xfff0d2, 0xe8f4ff, 0xffe4c4][i % 3], RENK[i % 7], a);
        } else {
          agacL(l, x, z, 1.15 + (i % 3) * 0.25);
        }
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
    if (l.length) { const m = new THREE.Mesh(birlestir(l), mPlastik); m.receiveShadow = true; grup.add(m); }
    if (parlak.length) grup.add(new THREE.Mesh(birlestir(parlak), mParlak));
  }

  return { yaprakAgacParca, camAgacParca, palmiyeParca, yaprakAgacGeo, camAgacGeo, palmiyeGeo, agacL, caliL, kayaL, bulutL, evL, lambaL, teker, konL, citYap, ufukDekor };
}
