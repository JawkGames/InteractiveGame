// Interactive Game — ORTAK 3D DOĞA VE ÇEVRE KÜTÜPHANESİ
// Tüm oyunlarda aynı yüksek kaliteli ağaçlar (yapraklı meşe, çam, palmiye), çalılar, kayalar, evler,
// tekerlekler, koniler, çitler, sokak lambaları, bulutlar ve temalı ufuk dekorları buradan gelir.
import kaplamaKur from "./kaplama.js";

export default function cevreKur(O) {
  const { THREE, R, PI, p, sil, kure, koni, simit, yKutu, birlestir, mPlastik, mParlak } = O;
  const kaplama = kaplamaKur(O);
  const BOX = new THREE.BoxGeometry(1, 1, 1);
  const kutu = (l, renk, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) => l.push(p(BOX, renk, x, y, z, rx, ry, rz, w, h, d));
  const silL = (l, renk, x, y, z, r, h, rx = 0, rz = 0, seg = 14) => l.push(p(sil(seg), renk, x, y, z, rx, 0, rz, r, h, r));
  const kureL = (l, renk, x, y, z, sx, sy, sz, seg = 12) => l.push(p(kure(seg), renk, x, y, z, 0, 0, 0, sx, sy, sz));
  const koniL = (l, renk, x, y, z, r, h, seg = 10) => l.push(p(koni(seg), renk, x, y, z, 0, 0, 0, r, h, r));

  // Parlak yüzeyler (cam, boyalı metal) oyunlara özgü kalır.
  const dogal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, envMapIntensity: 0.22 });
  const mid = new THREE.Vector3(), yon = new THREE.Vector3(), dikey = new THREE.Vector3(0, 1, 0);
  const donus = new THREE.Euler(), yerelDonus = new THREE.Euler(0, 0, 0, "YXZ"), q = new THREE.Quaternion();
  const dalGeo = new THREE.CylinderGeometry(0.44, 1, 1, 8);
  function dal(l, renk, ax, ay, az, bx, by, bz, r) {
    yon.set(bx - ax, by - ay, bz - az);
    const boy = yon.length();
    donus.setFromQuaternion(q.setFromUnitVectors(dikey, yon.normalize()));
    mid.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    l.push(p(dalGeo, renk, mid.x, mid.y, mid.z, donus.x, donus.y, donus.z, r, boy, r));
  }
  const yuzeyler = new Map();
  function yuzey(tur, en, boy = en, renk = 0xffffff) {
    const anahtar = [tur, en, boy, renk].join("/");
    if (yuzeyler.has(anahtar)) return yuzeyler.get(anahtar);
    const taban = { cim: "#819171", tas: "#999490", asfalt: "#888785", kum: "#b3aa96", salon: "#8f9195" }[tur];
    const doku = O.dokuYap(256, 256, (c, w, h) => {
      let tohum = 8471;
      const r = () => (tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0) / 4294967296;
      c.fillStyle = taban; c.fillRect(0, 0, w, h);
      const renkler = tur === "cim" ? [0xc0bd88, 0x505539, 0x91a577] : [0xf8f4e7, 0x544d45, 0xa9a59d];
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
    }, en / 12, boy / 12);
    const m = new THREE.MeshStandardMaterial({ color: renk, map: doku, bumpMap: doku, bumpScale: tur === "cim" ? 0.12 : 0.065, roughness: 0.91, envMapIntensity: 0.25 });
    kaplama.uygula(m, tur);
    yuzeyler.set(anahtar, m);
    return m;
  }

  // Organik çıkıntılar ve yassı kırık yüzeyler tek birer geometriyi tekrar kullanır.
  const tacGeo = new THREE.IcosahedronGeometry(1, 2);
  const tasGeo = new THREE.DodecahedronGeometry(1, 1);
  for (const [geo, genlik] of [[tacGeo, 0.13], [tasGeo, 0.16]]) {
    const konum = geo.attributes.position;
    for (let i = 0; i < konum.count; i++) {
      const x = konum.getX(i), y = konum.getY(i), z = konum.getZ(i);
      const r = 1 + genlik * Math.sin(7 * x + 3 * z) * Math.cos(9 * y - 4 * z);
      konum.setXYZ(i, x * r, y * r, z * r);
    }
    geo.computeVertexNormals();
  }

  // 1) ORTAK YAPRAKLI AĞAÇ (kök destekli gövde, yan dallar, 8 katmanlı 3 ton canlı yaprak tacı + opsiyonel meyveler)
  function yaprakAgacParca(l, x = 0, z = 0, s = 1, meyve = false) {
    const faz = x * 0.22 + z * 0.13;
    const govde = 0x705a46;
    dal(l, govde, x, 0, z, x + 0.12 * s, 2.42 * s, z, 0.26 * s);
    for (let i = 0; i < 5; i++) {
      const a = faz + i * 2.39996, dx = Math.cos(a) * s, dz = Math.sin(a) * s;
      dal(l, 0x665342, x + dx * 0.55, 0.04 * s, z + dz * 0.55, x, 0.38 * s, z, 0.15 * s);
      const y = (2.22 + i * 0.22) * s;
      dal(l, govde, x, y - 0.92 * s, z, x + dx * 0.95, y, z + dz * 0.95, 0.115 * s);
      const renk = [0x566b40, 0x687b4b, 0x6f8350, 0x718756, 0x85945f][i];
      for (let j = 0; j < 3; j++) {
        const b = a + j * 2.39996;
        l.push(p(tacGeo, renk, x + dx * 0.85 + Math.cos(b) * 0.34 * s, y + (j % 2) * 0.42 * s,
          z + dz * 0.85 + Math.sin(b) * 0.3 * s, 0.23, b, (j - 1) * 0.26,
          (0.63 + j * 0.07) * s, 0.65 * s, (0.54 + j * 0.09) * s));
      }
    }
    kureL(l, 0x798d54, x + 0.1 * s, 3.22 * s, z, 0.77 * s, 0.72 * s, 0.7 * s, 12);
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
      l.push(p(koni(14), rnk, x, y * s, z, 0, i * 0.45, 0, r * s, h * s, r * s));
      for (let j = 0; j < 7; j++) {
        const a = i * 0.56 + j * 0.8976;
        l.push(p(tacGeo, karli && (i + j) % 3 === 0 ? 0xdce7ed : [0x44664b, 0x507451, 0x68865b][j % 3],
          x + Math.cos(a) * r * 0.55 * s, (y - h * 0.22) * s, z + Math.sin(a) * r * 0.55 * s,
          0.15, -a, -0.32, r * 0.55 * s, h * 0.15 * s, r * 0.28 * s));
      }
      if (karli && i >= 1) {
        l.push(p(koni(9), 0xf4f9ff, x, (y + h * 0.16) * s, z, 0, i * 0.45, 0, r * 0.78 * s, h * 0.56 * s, r * 0.78 * s));
      }
    });
  }

  // 3) ORTAK TROPİK PALMİYE (boğumlu eğik gövde, hindistan cevizleri, 6 kavisli tropik yaprak)
  const yaprak = new THREE.SphereGeometry(1, 8, 6);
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
    for (let i = 0; i < 8; i++) {
      const a = i * PI / 4, cs = Math.cos(a), sn = Math.sin(a);
      const renk = [0x527542, 0x64894d, 0x78974e][i % 3];
      for (let j = 0; j < 5; j++) {
        const t = 0.35 + j * 0.29, y = 0.25 + t * 0.32 - t * t * 0.36;
        for (const yan of [-1, 1]) {
          const en = Math.sin((j + 1) * 0.46) * 0.32;
          l.push(p(yaprak, renk, tx + (cs * t + sn * yan * en * 0.44) * s, ty + y * s, tz + (sn * t - cs * yan * en * 0.44) * s,
            0, -a + yan * 0.76, -0.19 * j, 0.42 * s, 0.045 * s, en * 0.51 * s));
        }
      }
      dal(l, 0x849257, tx, ty + 0.22 * s, tz, tx + cs * 1.76 * s, ty - 0.25 * s, tz + sn * 1.76 * s, 0.033 * s);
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
    for (const [dx, dy, dz, sx, sy, sz, rnk] of pos) l.push(p(tacGeo, rnk, x + dx * s, dy * s, z + dz * s, 0, dx, dz, sx * s, sy * s, sz * s));
    const cr = [R.pembe, R.sari, R.beyaz, R.turuncu][Math.abs(Math.round(x * 3 + z * 5)) % 4];
    l.push(p(kure(6), cr, x - 0.16 * s, 0.64 * s, z + 0.22 * s, 0, 0, 0, 0.09 * s), p(kure(6), R.sari, x + 0.2 * s, 0.58 * s, z - 0.14 * s, 0, 0, 0, 0.08 * s));
  }

  function kayaL(l, x, z, s = 1, y = 0, yosun = true) {
    const parcalar = [[0, 0.38, 0, 0.88, 0.59, 0.72, 0x8c8b86], [0.49, 0.24, 0.28, 0.51, 0.43, 0.48, 0x777c7d],
      [-0.42, 0.22, -0.27, 0.45, 0.32, 0.38, 0xa2a39c]];
    for (const [dx, dy, dz, sx, sy, sz, renk] of parcalar) {
      l.push(p(tasGeo, renk, x + dx * s, y + dy * s, z + dz * s, dx + 0.23, z * 0.35 + dz, dy * 0.54, sx * s, sy * s, sz * s));
    }
    if (yosun) l.push(p(tacGeo, 0x748461, x - 0.12 * s, y + 0.89 * s, z, -0.12, 0.32, 0.19, 0.36 * s, 0.095 * s, 0.39 * s));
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
    const pos = [[0, 0, 0, 1.5, 0.95, 1.1], [-1.15, -0.15, 0.1, 1.05, 0.72, 0.9], [1.18, -0.12, -0.08, 1.12, 0.76, 0.92], [-0.45, 0.45, 0.05, 0.92, 0.68, 0.82], [0.52, 0.42, -0.06, 0.88, 0.64, 0.8]];
    for (const [dx, dy, dz, sx, sy, sz] of pos) l.push(p(kure(10), 0xffffff, x + dx * s, y + dy * s, z + dz * s, 0, 0, 0, sx * s, sy * s, sz * s));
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
    const cam = ayar.cam || l, kaplama = ayar.yanik ? 0x423b34 : 0x9c8d79;
    const cerceve = ayar.yanik ? 0x584c41 : 0xd9d0b8;
    const kursun = ayar.yanik ? 0x302b27 : 0x70695b;
    const ton = new THREE.Color();
    function ekle(renk, lx, ly, lz, en, yuk, boy, rx = 0, liste = l) {
      donus.setFromQuaternion(q.setFromEuler(yerelDonus.set(rx, ry, 0)));
      liste.push(p(BOX, renk, ...pt(lx, ly, lz), donus.x, donus.y, donus.z, en, yuk, boy));
    }
    ekle(kaplama, 0, 0.13, 0, w + 0.16, 0.26, d + 0.16);
    ekle(duvarR, 0, h / 2 + 0.23, 0, w, h, d);
    l.push(p(alinlik, duvarR, ...pt(0, taban, 0), 0, ry, 0, w, catiYuk, d));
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
          ekle(renk, dx, cy, cz, karo * 0.975, 0.095, d * 0.58 / (sira * Math.cos(aci)), yan * aci);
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
        ekle(ayar.yanik ? 0x252321 : 0x759ca7, wx, wy, uz * (f + 0.101), en, yuk, 0.035, 0, cam);
        ekle(cerceve, wx, wy, uz * (f + 0.13), 0.043, yuk + 0.02, 0.027);
        ekle(cerceve, wx, wy, uz * (f + 0.131), en, 0.041, 0.029);
        ekle(0xa3947e, wx, wy - yuk / 2 - 0.09, uz * (f + 0.12), en + 0.18, 0.13, 0.31);
        for (const s of [-1, 1]) ekle(kaplama, wx + s * (en * 0.69), wy, uz * (f + 0.055), en * 0.28, yuk + 0.17, 0.08);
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

  function binaL(l, x, z, w, h, d, renk, ry = 0, zemin = 0) {
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const ekle = (r, lx, ly, lz, w, h, d) =>
      kutu(l, r, x + lx * cs + lz * sn, ly + zemin, z - lx * sn + lz * cs, w, h, d, ry);
    ekle(renk, 0, h / 2, 0, w, h, d);
    ekle(0x7d827b, 0, h + 0.13, 0, w + 0.22, 0.26, d + 0.22);
    ekle(0x8b8f8a, w * 0.2, h + 0.39, d * 0.17, w * 0.28, 0.52, d * 0.28);
    const sutun = Math.max(2, Math.floor(w / 3.5)), derin = Math.max(2, Math.floor(d / 3.5));
    for (let y = 2.3, kat = 0; y < h - 0.8; y += 2.7, kat++) {
      for (const yon of [-1, 1]) {
        for (let i = 0; i < sutun; i++) {
          const px = ((i + 0.5) / sutun - 0.5) * w;
          ekle((i + kat) % 6 ? 0x718d96 : 0xb4a68d, px, y, yon * (d / 2 + 0.025), 1.02, 1.27, 0.065);
          ekle(0xaaa696, px, y - 0.66, yon * (d / 2 + 0.055), 1.19, 0.11, 0.21);
        }
        for (let i = 0; i < derin; i++) {
          const pz = ((i + 0.5) / derin - 0.5) * d;
          ekle((i + kat) % 5 ? 0x728b94 : 0xb2a88e, yon * (w / 2 + 0.027), y, pz, 0.068, 1.27, 1.02);
        }
      }
    }
    ekle(0x5d615b, 0, 1.05, d / 2 + 0.04, Math.min(w * 0.28, 1.5), 2.1, 0.12);
  }

  function lambaL(l, x, z, h = 4.2) {
    l.push(
      p(sil(10), 0x4b5563, x, 0.22, z, 0, 0, 0, 0.22, 0.44, 0.22),
      p(sil(8), 0x6b7280, x, h / 2, z, 0, 0, 0, 0.08, h, 0.08),
      p(koni(10), 0x3b404d, x, h + 0.25, z, 0, 0, 0, 0.34, 0.24, 0.34),
      p(kure(10), 0xfff2a8, x, h + 0.02, z, 0, 0, 0, 0.22)
    );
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

  function kasaL(l, x, z, s = 1, ry = 0, y = 0) {
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const ekle = (renk, dx, dy, dz, w, h, d, rz = 0) => {
      donus.setFromQuaternion(q.setFromEuler(yerelDonus.set(0, ry, rz)));
      l.push(p(BOX, renk, x + s * (dx * cs + dz * sn), y + dy * s, z + s * (dz * cs - dx * sn),
        donus.x, donus.y, donus.z, w * s, h * s, d * s));
    };
    ekle(0x866347, 0, 0.54, 0, 1.15, 1.08, 0.96);
    for (let i = 0; i < 5; i++) {
      const renk = [0xa78056, 0x9a724b, 0xb58b60][i % 3];
      for (const yan of [-1, 1]) {
        ekle(renk, 0, 0.12 + i * 0.21, yan * 0.48, 1.16, 0.188, 0.065);
        ekle(renk, yan * 0.57, 0.12 + i * 0.21, 0, 0.065, 0.188, 0.94);
      }
    }
    for (const z of [-0.52, 0.52]) {
      for (const x of [-0.5, 0.5]) ekle(0x69523f, x, 0.53, z, 0.124, 1.08, 0.08);
      ekle(0xb99670, 0, 0.54, z, 1.42, 0.12, 0.085, 0.69);
    }
    ekle(0xb08c64, 0, 1.06, 0, 1.22, 0.086, 1.03);
  }

  function varilL(l, x, z, renk = 0x6d8481, s = 1, y = 0) {
    const r = 0.44 * s;
    silL(l, renk, x, y + 0.56 * s, z, r, 1.12 * s, 0, 0, 20);
    for (const dy of [0.08, 0.31, 0.83, 1.08]) {
      silL(l, dy < 0.1 || dy > 1 ? 0x505a5c : renk, x, y + dy * s, z, r * 1.045, 0.067 * s, 0, 0, 20);
    }
    silL(l, 0x767e79, x, y + 1.13 * s, z, r * 0.94, 0.022 * s, 0, 0, 20);
    silL(l, 0x4c5554, x - 0.18 * s, y + 1.158 * s, z + 0.06 * s, r * 0.14, 0.06 * s, 0, 0, 8);
    for (const dir of [-1, 1]) {
      kutu(l, 0xbeb29b, x, y + 0.58 * s, z + dir * r, 0.2 * s, 0.27 * s, 0.025 * s);
      kutu(l, 0x807259, x, y + 0.66 * s, z + dir * (r + 0.017), 0.15 * s, 0.042 * s, 0.026 * s);
    }
  }

  function cayirL(l, x, z, s = 1) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + x + z, r = (0.13 + i / 23) * s;
      const h = (0.15 + i % 4 * 0.13) * s;
      l.push(p(koni(3), [0x60744a, 0x788657, 0x92986b][i % 3],
        x + Math.cos(a) * r, h / 2, z + Math.sin(a) * r, 0.18, a, i % 2 ? -0.29 : 0.25,
        (0.038 + i % 3 * 0.013) * s, h, 0.023 * s));
    }
  }

  // Detaylı tekerlek (kauçuk lastik + jant çemberi + göbek + 5 bijon)
  function teker(l, x, y, z, r, en) {
    const s = Math.sign(x) || 1;
    silL(l, 0x22202a, x, y, z, r, en, 0, PI / 2, 18);
    silL(l, 0xd2d8e4, x + s * en * 0.05, y, z, r * 0.58, en * 1.02, 0, PI / 2, 14);
    silL(l, 0x5c6473, x + s * en * 0.1, y, z, r * 0.24, en * 1.04, 0, PI / 2, 10);
    for (let i = 0; i < 12; i++) {
      const a = i * PI / 6;
      kutu(l, i % 2 ? 0x303032 : 0x3a3938, x, y + Math.cos(a) * r * 0.975,
        z + Math.sin(a) * r * 0.975, en * 0.91, r * 0.052, r * 0.15, 0, a);
    }
    for (let i = 0; i < 5; i++) {
      const a = i * 1.256;
      l.push(p(kure(6), 0x3b404d, x + s * (en * 0.52), y + Math.sin(a) * r * 0.38, z + Math.cos(a) * r * 0.38, 0, 0, 0, r * 0.08));
    }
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
        parca(0x43515b, 0, 8, -29, 58, 16, 0.7);
        parca(0x8b9698, 0, 4.1, -28.53, 58, 0.21, 0.2);
        parca(0x202b34, 0, 0.65, -28.38, 58, 1.3, 0.42);
        for (let x = -24; x <= 24; x += 6) {
          parca(0x66747b, x, 6.4, -28.45, 0.36, 12.8, 0.58);
          parca(0x30414a, x + 2.85, 8.8, -28.52, 4.2, 2.6, 0.12);
          for (let j = 0; j < 6; j++) parca(0x435560, x + 2.85, 7.8 + j * 0.4, -28.39, 4.0, 0.075, 0.12);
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
            for (let j = 0; j < 6; j++) kutu(l, (i + j + sira) % 4 ? 0x527c91 : 0x9d6761, x + taraf * 0.25, y + 0.16, z + j - 2.5, 0.72, 0.32, 0.85);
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
  function ufukDekor(grup, yari = 38, tema = "park") {
    const l = [], parlak = [], RENK = [R.kirmizi, R.sari, R.mavi, R.yesil, R.turuncu, R.mor, R.turkuaz];
    if (tema === "park" || tema === "sehir") {
      // Uzak ortak ağaç kuşağı + sevimli evler (veya şehir binaları)
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * PI * 2 + 0.1, r = yari + 8 + (i % 3) * 5, x = Math.sin(a) * r, z = Math.cos(a) * r;
        if (tema === "sehir" && i % 2 === 0) {
          const bh = 6 + (i % 4) * 3.5, bw = 4 + (i % 2) * 1.5;
          binaL(l, x, z, bw, bh, bw, [0xc6cac7, 0xcac1af, 0xbfb1aa, 0xb7c4c0][i % 4], a);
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
    if (l.length) { const m = new THREE.Mesh(birlestir(l), dogal); m.receiveShadow = true; grup.add(m); }
    if (parlak.length) grup.add(new THREE.Mesh(birlestir(parlak), mParlak));
  }

  return { bankL, kasaL, varilL, cayirL, kaplama, binaL, BOX, kutu, silL, kureL, koniL, suDoku, gezegen, salonGoster, dogal, yuzey, tasGeo, kayaGeo, yaprakAgacParca, camAgacParca, palmiyeParca, yaprakAgacGeo, camAgacGeo, palmiyeGeo, agacL, caliL, kayaL, bulutL, evL, lambaL, teker, konL, citYap, ufukDekor };
}
