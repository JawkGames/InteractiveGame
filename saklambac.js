export default function saklambac(O) {
  const { THREE, R, PI, p, yKutu, sil, kure, koni, simit, birlestir, mPlastik, mBoya, mCam, mParlak, mCelik, sinirla } = O;
  const SINIR = 64;
  const ayarlar = new URLSearchParams(location.search);
  const sureAyari = (ad, varsayilan) => sinirla(Math.round(Number(ayarlar.get(ad))) || varsayilan, 5, 600);
  const SAKLANMA = sureAyari("saklanma", 30), ARAMA = sureAyari("arama", 120);
  const adlar = ["Ponçik", "Zıpır"];
  const T = y => O.t(y);      // ekrandaki yazılar oyunun diline çevrilir
  const oyuncular = [0, 1].map(i => ({ durus: i === 0 ? O.D : O.yeniDurus() }));
  const engeller = [];      // çarpışma kutuları { x, z, w, d, y0, h, dolap?, kapi?, giris?, ustZemin? }
  const kapilar = [];       // yaklaşınca açılan menteşeli ev / konteyner kapıları { kapi, x, z, y, acikAci, acikYari }
  const merdivenler = [];   // tırmanılabilir merdivenler { x, z, h, inX, inZ }
  const kameralar = [0, 1].map(() => ({ poz: new THREE.Vector3(), bak: new THREE.Vector3() }));
  const bulutlar = [];
  let grup, saklanan, evre, sure, skor, degirmen = null, suYuzey = null, cToggle = false;
  // İpucu sistemi: arayana sıcak-soğuk ve arama süresinin 2/3 ve 1/3'ünde saklananın "hapşu"su (yön oku)
  let ipucuOku = null, ipucuT = 0, ipucuSira = 0, sicaklik = "", sonKapi = new Set();
  const SICAKLIK = [[6, "🔥", "Çok sıcak!"], [12, "♨️", "Sıcak"], [22, "🌤", "Ilık"], [Infinity, "❄️", "Soğuk"]];

  const kutu = (l, renk, x, y, z, w, h, d, r = 0.06) => l.push(p(yKutu(w, h, d, Math.min(r, w * 0.4, h * 0.4, d * 0.4)), renk, x, y, z));
  const ekleEngel = (x, z, w, d, h, y0 = 0, ekstra = {}) => {
    const e = { x, z, w, d, y0, h, ...ekstra };
    engeller.push(e);
    return e;
  };

  // ---------------- YAPI & NESNE KURUCULARI ----------------
  // 1) İçi açılan, içi mobilyalı, dış merdivenli ve çatı terasında saklanma yerleri olan 3D köy evi!
  function evKur(B, x, z, w, d, h, duvarRenk, catiRenk) {
    const T = 0.28, kapiEn = 2.0, onSolW = (w - kapiEn) / 2, girisZ = z + d / 2;
    // Zemin ahşap döşeme + iç halı
    kutu(B.plastik, 0xb88a58, x, 0.06, z, w - 0.1, 0.12, d - 0.1, 0.02);
    kutu(B.plastik, catiRenk, x, 0.13, z - 0.3, w * 0.48, 0.03, d * 0.44, 0.01);
    // 4 duvar (ön duvarda kapı boşluğu) — çarpışma ayrı ayrı ince duvar olarak eklenir, oyuncu içeri girebilir!
    kutu(B.plastik, duvarRenk, x, h / 2, z - d / 2 + T / 2, w, h, T);
    ekleEngel(x, z - d / 2 + T / 2, w, T, h);
    for (const s of [-1, 1]) {
      kutu(B.plastik, duvarRenk, x + s * (w / 2 - T / 2), h / 2, z, T, h, d);
      ekleEngel(x + s * (w / 2 - T / 2), z, T, d, h);
      // Yan duvar pencereleri (çerçeve + cam)
      kutu(B.plastik, 0x5c4332, x + s * (w / 2 + 0.03), 1.85, z, 0.12, 1.15, 1.5, 0.03);
      kutu(B.cam, 0x8be2ff, x + s * (w / 2 + 0.05), 1.85, z, 0.08, 0.96, 1.32, 0.02);
      // Ön duvarın sol ve sağ parçaları
      const ox = x + s * (kapiEn / 2 + onSolW / 2);
      kutu(B.plastik, duvarRenk, ox, h / 2, girisZ - T / 2, onSolW, h, T);
      ekleEngel(ox, girisZ - T / 2, onSolW, T, h);
      kutu(B.plastik, 0x5c4332, ox, 1.85, girisZ + 0.04, Math.min(1.25, onSolW - 0.35), 1.05, 0.12, 0.03);
      kutu(B.cam, 0x8be2ff, ox, 1.85, girisZ + 0.06, Math.min(1.06, onSolW - 0.5), 0.86, 0.08, 0.02);
      // pencere kayıtları (artı şeklinde) + altında çiçek kutusu
      const pw = Math.min(1.06, onSolW - 0.5);
      kutu(B.plastik, 0xfff6e6, ox, 1.85, girisZ + 0.11, 0.06, 0.86, 0.04, 0.01); kutu(B.plastik, 0xfff6e6, ox, 1.85, girisZ + 0.11, pw, 0.06, 0.04, 0.01);
      kutu(B.plastik, 0x8a5a2a, ox, 1.22, girisZ + 0.24, pw + 0.2, 0.22, 0.3, 0.04);
      for (let i = 0; i < 5; i++) { const fx = ox - pw / 2 + 0.1 + i * (pw - 0.2) / 4; B.plastik.push(p(kure(12), [R.kirmizi, R.sari, R.pembe, R.mor, R.turuncu][(i + Math.round(x)) % 5], fx, 1.42, girisZ + 0.26, 0, 0, 0, 0.085)); B.plastik.push(p(kure(10), 0x4f9a3a, fx + 0.06, 1.36, girisZ + 0.3, 0, 0, 0, 0.07, 0.05, 0.07)); }
      // yan pencere kayıtları
      kutu(B.plastik, 0xfff6e6, x + s * (w / 2 + 0.1), 1.85, z, 0.04, 0.96, 0.06, 0.01); kutu(B.plastik, 0xfff6e6, x + s * (w / 2 + 0.1), 1.85, z, 0.04, 0.06, 1.32, 0.01);
    }
    // süpürgelik (duvar dibi koyu şerit) + kapı önü taş basamak + paspas
    kutu(B.plastik, 0x6e5a4a, x, 0.12, z - d / 2 - 0.02, w + 0.04, 0.24, 0.06, 0.02);
    for (const s of [-1, 1]) kutu(B.plastik, 0x6e5a4a, x + s * (w / 2 + 0.02), 0.12, z, 0.06, 0.24, d + 0.04, 0.02);
    kutu(B.plastik, 0xb9bfcc, x, 0.08, girisZ + 0.55, kapiEn + 0.6, 0.16, 0.7, 0.04); kutu(B.plastik, 0xc0392b, x, 0.17, girisZ + 0.5, kapiEn * 0.6, 0.02, 0.5, 0.01);
    // Kapı üstü lento + sundurma + sıcak kapı feneri
    kutu(B.plastik, duvarRenk, x, h - 0.38, girisZ - T / 2, kapiEn + 0.1, 0.76, T);
    kutu(B.boya, catiRenk, x, h - 0.65, girisZ + 0.45, kapiEn + 0.8, 0.16, 0.9, 0.04);
    B.parlak.push(p(kure(14), 0xffe485, x + kapiEn / 2 + 0.28, 2.35, girisZ + 0.16, 0, 0, 0, 0.13));

    // Menteşeli açılır ev kapısı (yaklaşınca otomatik açılır, içeri serbestçe girilir!)
    const kapiG = new THREE.Group();
    const kp = [];
    kutu(kp, 0x7c4f2b, kapiEn / 2, 1.32, 0, kapiEn - 0.06, 2.64, 0.12, 0.03);
    kutu(kp, 0x5c381c, kapiEn / 2, 0.65, 0.05, kapiEn * 0.72, 0.95, 0.06, 0.02);
    kutu(kp, 0x8be2ff, kapiEn / 2, 1.9, 0.04, kapiEn * 0.58, 0.72, 0.06, 0.02);
    kp.push(p(kure(14), R.sari, kapiEn - 0.24, 1.25, 0.11, 0, 0, 0, 0.08));
    const km = new THREE.Mesh(birlestir(kp), mPlastik); km.castShadow = true;
    kapiG.add(km); kapiG.position.set(x - kapiEn / 2, 0, girisZ - 0.08); grup.add(kapiG);
    kapilar.push({ kapi: kapiG, x, z: girisZ, y: 0, acikAci: -1.65 });

    // Evin İÇİ: saklanma eşyaları (paravan/kitaplık, ahşap masa, köşe sandığı, tavan lambası)
    // İç bölme paravanı (arkasına saklan!)
    kutu(B.plastik, 0x8f5f3a, x - w * 0.14, 1.1, z - 0.2, 0.22, 2.2, 2.1, 0.04);
    ekleEngel(x - w * 0.14, z - 0.2, 0.24, 2.1, 2.2);
    // Sağda masa + üstünde çaydanlık/vazo (eğilince arkasına gizlenebilirsin)
    kutu(B.plastik, 0xa87442, x + w * 0.24, 0.92, z - d * 0.18, 1.6, 0.14, 1.1, 0.03);
    for (const sx of [-0.65, 0.65]) for (const sz of [-0.4, 0.4]) kutu(B.plastik, 0x6e4426, x + w * 0.24 + sx, 0.44, z - d * 0.18 + sz, 0.12, 0.88, 0.12, 0.02);
    ekleEngel(x + w * 0.24, z - d * 0.18, 1.6, 1.1, 0.98);
    // Sol arka köşede büyük sandık
    kutu(B.plastik, 0x6b482c, x - w * 0.32, 0.58, z - d * 0.3, 1.25, 1.16, 1.0, 0.05);
    kutu(B.boya, R.sari, x - w * 0.32, 0.6, z - d * 0.3 + 0.51, 0.24, 0.2, 0.06, 0.02);
    ekleEngel(x - w * 0.32, z - d * 0.3, 1.25, 1.0, 1.16);
    // Tavan lambası
    B.parlak.push(p(kure(14), 0xfff3b8, x, h - 0.26, z, 0, 0, 0, 0.18));

    // ÇATI TERASI (üstüne çıkılabilen zemin + eğilerek saklanılacak parapet duvarlar, baca ve çatı sandıkları!)
    kutu(B.boya, catiRenk, x, h + 0.08, z, w + 0.42, 0.22, d + 0.42, 0.06);
    ekleEngel(x, z, w + 0.3, d + 0.3, h + 0.18, h - 0.15, { ustZemin: true });
    // Çatı parapet korkulukları (eğilince arkasına tamamen gizlenilir; merdiven ağzında boşluk var)
    const pH = 1.02, py = h + 0.18;
    kutu(B.plastik, duvarRenk, x, py + pH / 2, z - d / 2, w + 0.2, pH, 0.26);
    ekleEngel(x, z - d / 2, w + 0.2, 0.26, py + pH, py);
    kutu(B.plastik, duvarRenk, x - w / 2, py + pH / 2, z, 0.26, pH, d + 0.2);
    ekleEngel(x - w / 2, z, 0.26, d + 0.2, py + pH, py);
    kutu(B.plastik, duvarRenk, x, py + pH / 2, z + d / 2, w + 0.2, pH, 0.26);
    ekleEngel(x, z + d / 2, w + 0.2, 0.26, py + pH, py);
    // parapet üst taşı (açık renk kapak şeridi)
    kutu(B.plastik, 0xf3ead8, x, py + pH + 0.05, z - d / 2, w + 0.32, 0.1, 0.36, 0.03); kutu(B.plastik, 0xf3ead8, x - w / 2, py + pH + 0.05, z, 0.36, 0.1, d + 0.32, 0.03); kutu(B.plastik, 0xf3ead8, x, py + pH + 0.05, z + d / 2, w + 0.32, 0.1, 0.36, 0.03);
    // Çatı üstü baca + çatı sandığı + saksılı çalı (çatıdaki saklanma noktaları!)
    kutu(B.plastik, 0x8f4d3a, x - w * 0.28, py + 0.95, z - d * 0.25, 1.1, 1.9, 1.1, 0.05);
    kutu(B.plastik, 0x5c362c, x - w * 0.28, py + 1.92, z - d * 0.25, 1.28, 0.18, 1.28, 0.04);
    ekleEngel(x - w * 0.28, z - d * 0.25, 1.1, 1.1, py + 1.9, py);
    kutu(B.plastik, 0xb87e42, x + w * 0.16, py + 0.65, z - d * 0.22, 1.35, 1.3, 1.15, 0.05);
    ekleEngel(x + w * 0.16, z - d * 0.22, 1.35, 1.15, py + 1.3, py);

    // Sağ yan duvarda çatıya çıkan ahşap merdiven
    const mx = x + w / 2 + 0.22, mz = z + 0.3;
    for (const sz of [-0.45, 0.45]) kutu(B.plastik, 0x5c3e26, mx, (h + 0.3) / 2, mz + sz, 0.12, h + 0.3, 0.12, 0.02);
    for (let y = 0.35; y < h + 0.2; y += 0.34) kutu(B.plastik, 0xd4ad76, mx, y, mz, 0.12, 0.09, 0.96, 0.02);
    merdivenler.push({ x: mx + 0.35, z: mz, h: py, inX: x + w / 2 - 0.75, inZ: mz });
  }

  // 2) İçi açılan oluklu kargo konteyneri (kapısı açılır, içine girilir + yan merdivenle üstüne çıkılır, üstünde sandıklar var!)
  function konteynerKur(B, x, z, w, d, h, renk) {
    const T = 0.22, girisZ = z + d / 2;
    kutu(B.boya, renk, x, h / 2, z - d / 2 + T / 2, w, h, T);
    ekleEngel(x, z - d / 2 + T / 2, w, T, h);
    for (const s of [-1, 1]) {
      kutu(B.boya, renk, x + s * (w / 2 - T / 2), h / 2, z, T, h, d);
      ekleEngel(x + s * (w / 2 - T / 2), z, T, d, h);
      for (let dz = -d / 2 + 0.35; dz < d / 2 - 0.2; dz += 0.62) kutu(B.boya, renk, x + s * (w / 2 + 0.04), h / 2, z + dz, 0.12, h * 0.92, 0.14, 0.03);
    }
    // köşe dökümleri (8 köşe) + ön yüzde sarı-siyah uyarı şeridi
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const yy of [0.12, h - 0.12]) kutu(B.celik, 0, x + sx * (w / 2 - 0.08), yy, z + sz * (d / 2 - 0.08), 0.26, 0.24, 0.26, 0.03);
    for (let i = 0; i < 6; i++) kutu(B.boya, i % 2 ? 0x222222 : R.sari, x - w * 0.42 + i * w * 0.168, 0.28, girisZ + 0.1, w * 0.16, 0.14, 0.04, 0.01);
    // Tavan + üstte saklanılacak 2 ahşap kasa ve varil
    kutu(B.boya, renk, x, h - 0.1, z, w + 0.08, 0.2, d + 0.08, 0.04);
    ekleEngel(x, z, w, d, h, h - 0.2, { ustZemin: true });
    kutu(B.plastik, 0xb87e42, x - w * 0.2, h + 0.65, z - d * 0.18, 1.4, 1.3, 1.3, 0.05);
    ekleEngel(x - w * 0.2, z - d * 0.18, 1.4, 1.3, h + 1.3, h);
    B.boya.push(p(sil(22), R.sari, x + w * 0.24, h + 0.62, z - d * 0.2, 0, 0, 0, 0.5, 1.24, 0.5));
    ekleEngel(x + w * 0.24, z - d * 0.2, 1.0, 1.0, h + 1.24, h);
    // Konteyner içi zemin + arka köşede saklanma sandığı
    kutu(B.plastik, 0x5c4a38, x, 0.06, z, w - 0.3, 0.12, d - 0.3, 0.02);
    kutu(B.plastik, 0x9c6e3c, x + w * 0.18, 0.62, z - d * 0.28, 1.35, 1.24, 1.15, 0.04);
    ekleEngel(x + w * 0.18, z - d * 0.28, 1.35, 1.15, 1.24);
    // Çift kanat açılır konteyner kapısı (sol kapı açılır, sağ sabit veya tek büyük açılır)
    const kapiG = new THREE.Group();
    const kp = [];
    kutu(kp, renk, w * 0.45, h / 2, 0, w * 0.9, h - 0.14, 0.14, 0.04);
    kutu(kp, 0xdce4f0, w * 0.8, h * 0.5, 0.1, 0.12, h * 0.72, 0.08, 0.02);
    for (const xx of [0.25, 0.6]) { kutu(kp, 0xaab3bf, w * xx, h * 0.5, 0.12, 0.07, h * 0.86, 0.06, 0.02); kutu(kp, 0x3a3a44, w * xx, h * 0.5, 0.17, 0.16, 0.1, 0.06, 0.02); }      // kilit kolları + kollar
    for (let yy = 0.45; yy < h - 0.2; yy += 0.42) kutu(kp, renk, w * 0.45, yy, 0.09, w * 0.86, 0.08, 0.04, 0.02);      // oluklu kapı yüzeyi
    const km = new THREE.Mesh(birlestir(kp), mBoya); km.castShadow = true;
    kapiG.add(km); kapiG.position.set(x - w * 0.45, 0, girisZ); grup.add(kapiG);
    kapilar.push({ kapi: kapiG, x, z: girisZ, y: 0, acikAci: -1.75 });
    // Sağ yanda üste çıkan metal merdiven
    const mx = x + w / 2 + 0.18, mz = z;
    for (const sz of [-0.42, 0.42]) kutu(B.celik, 0, mx, h / 2, mz + sz, 0.1, h, 0.1, 0.02);
    for (let y = 0.35; y < h; y += 0.34) kutu(B.celik, 0, mx, y, mz, 0.1, 0.08, 0.88, 0.02);
    merdivenler.push({ x: mx + 0.35, z: mz, h, inX: x + w / 2 - 0.7, inZ: mz });
  }

  // 3) Klasik içine girilen saklanma dolabı / kırmızı telefon kulübesi (saklanan içine girince tamamen gizlenir!)
  function dolapKur(B, x, z, renk, kulubeTipi = false) {
    const w = 2.1, d = 2.0, h = 2.7, girisZ = z + d / 2;
    const e = ekleEngel(x, z, w, d, h, 0, { dolap: true, giris: girisZ });
    kutu(B.boya, renk, x, h * 0.5, z - d / 2 + 0.08, w, h, 0.16);
    for (const s of [-1, 1]) kutu(B.boya, renk, x + s * (w / 2 - 0.08), h * 0.5, z, 0.16, h, d);
    kutu(B.boya, renk, x, h - 0.08, z, w + 0.16, 0.18, d + 0.16, 0.06);
    if (kulubeTipi) {
      kutu(B.boya, renk, x, h + 0.14, z, w * 0.86, 0.24, d * 0.86, 0.08);
      B.parlak.push(p(kure(14), 0xfff2a8, x, h + 0.3, z, 0, 0, 0, 0.16));
    }
    e.kapi = new THREE.Group();
    const kap = [];
    kutu(kap, renk, w / 2, h / 2, 0, w, h - 0.06, 0.12, 0.04);
    kutu(kap, kulubeTipi ? 0x9de6ff : 0x5c3e26, w / 2, h * 0.56, 0.04, w * 0.62, h * 0.52, 0.06, 0.02);
    kap.push(p(kure(14), R.sari, w * 0.86, h * 0.48, 0.12, 0, 0, 0, 0.09));
    const km = new THREE.Mesh(birlestir(kap), mBoya); km.castShadow = true;
    e.kapi.add(km); e.kapi.position.set(x - w / 2, 0, girisZ); grup.add(e.kapi);
  }

  // 4) Detaylı oyuncak kamyon & araba (kamyonun üstüne merdivenle çıkılır, kasada saklanacak sandıklar var!)
  function aracKur(B, tur, x, z, renk) {
    const kamyon = tur === "kamyon";
    const w = kamyon ? 4.0 : 2.8, d = kamyon ? 8.2 : 5.2, h = kamyon ? 2.6 : 1.3;
    ekleEngel(x, z, w, d, h);
    kutu(B.boya, renk, x, h / 2 + 0.18, z, w, h - 0.36, d, 0.14);
    const kabinH = kamyon ? 1.45 : 0.92;
    kutu(B.boya, kamyon ? 0x3b6e8c : renk, x, h + kabinH / 2, z - d * 0.28, w * 0.9, kabinH, d * 0.38, 0.14);
    kutu(B.cam, 0x8be2ff, x, h + kabinH * 0.52, z - d * 0.47, w * 0.78, kabinH * 0.62, 0.1, 0.03);
    kutu(B.celik, 0, x, 0.55, z - d * 0.51, w + 0.1, 0.26, 0.22, 0.05);
    for (const s of [-1, 1]) {
      B.parlak.push(p(kure(14), 0xfff5b8, x + s * w * 0.34, 0.95, z - d * 0.51, 0, 0, 0, 0.22));
      for (const t of [-1, 1]) {
        B.plastik.push(p(sil(24), 0x24222c, x + s * (w / 2 + 0.02), 0.52, z + t * d * 0.32, 0, 0, PI / 2, 0.52, 0.34, 0.52));
        B.celik.push(p(sil(20), 0, x + s * (w / 2 + 0.1), 0.52, z + t * d * 0.32, 0, 0, PI / 2, 0.28, 0.24, 0.28));
      }
    }
    if (kamyon) {
      // Kasa yan korkulukları + kasada saklanılacak 2 ahşap sandık + arka merdiven!
      for (const s of [-1, 1]) {
        kutu(B.plastik, 0x7a4e2a, x + s * (w / 2 - 0.12), h + 0.48, z + d * 0.14, 0.18, 0.92, d * 0.54, 0.04);
        ekleEngel(x + s * (w / 2 - 0.12), z + d * 0.14, 0.2, d * 0.54, h + 0.94, h);
      }
      kutu(B.plastik, 0xb87e42, x - 0.7, h + 0.6, z + 0.8, 1.3, 1.2, 1.3, 0.05);
      ekleEngel(x - 0.7, z + 0.8, 1.3, 1.3, h + 1.2, h);
      const mz = z + d / 2 + 0.18;
      for (const sx of [-0.45, 0.45]) kutu(B.celik, 0, x + sx, h / 2, mz, 0.1, h, 0.1, 0.02);
      for (let y = 0.35; y < h; y += 0.34) kutu(B.celik, 0, x, y, mz, 0.96, 0.08, 0.1, 0.02);
      merdivenler.push({ x, z: mz + 0.35, h, inX: x, inZ: z + d / 2 - 0.8 });
    }
  }

  // 5) Ahşap gözetleme kulesi / ağaç ev (merdivenle çıkılır, üstünde korkuluk + sandık + çatı!)
  function kuleKur(B, x, z, h = 3.2) {
    const w = 4.4, d = 4.4;
    for (const sx of [-1.85, 1.85]) for (const sz of [-1.85, 1.85]) {
      B.plastik.push(p(sil(18), 0x7c4e28, x + sx, (h + 2.4) / 2, z + sz, 0, 0, 0, 0.18, h + 2.4, 0.18));
      ekleEngel(x + sx, z + sz, 0.45, 0.45, h);
    }
    // Platform döşemesi
    kutu(B.plastik, 0xb8844c, x, h - 0.1, z, w, 0.22, d, 0.05);
    ekleEngel(x, z, w, d, h, h - 0.25, { ustZemin: true });
    // Korkuluklar (3 kenarda, eğilince tamamen gizlenilir) + üstte 1 sandık + piramit çatı
    const pH = 1.05;
    kutu(B.plastik, 0x8a562a, x, h + pH / 2, z - d / 2 + 0.12, w, pH, 0.22, 0.04);
    ekleEngel(x, z - d / 2 + 0.12, w, 0.22, h + pH, h);
    for (const s of [-1, 1]) {
      kutu(B.plastik, 0x8a562a, x + s * (w / 2 - 0.12), h + pH / 2, z, 0.22, pH, d, 0.04);
      ekleEngel(x + s * (w / 2 - 0.12), z, 0.22, d, h + pH, h);
    }
    kutu(B.plastik, 0xc98f4d, x - 0.9, h + 0.62, z - 0.8, 1.25, 1.24, 1.2, 0.05);
    ekleEngel(x - 0.9, z - 0.8, 1.25, 1.2, h + 1.24, h);
    B.boya.push(p(koni(4), R.kirmizi, x, h + 3.25, z, 0, PI / 4, 0, 3.6, 1.8, 3.6));
    // Ön merdiven
    const mz = z + d / 2 + 0.18;
    for (const sx of [-0.45, 0.45]) kutu(B.plastik, 0x5c3e26, x + sx, h / 2, mz, 0.12, h, 0.12, 0.02);
    for (let y = 0.35; y < h; y += 0.34) kutu(B.plastik, 0xd4ad76, x, y, mz, 0.96, 0.09, 0.12, 0.02);
    merdivenler.push({ x, z: mz + 0.35, h, inX: x, inZ: z + d / 2 - 0.85 });
  }

  // 6) İçi açık kamp çadırı (içine yürüyüp eğilerek saklan!)
  function cadirKur(B, x, z, renk) {
    const w = 3.4, d = 3.6, h = 2.4;
    kutu(B.plastik, 0xdcc59b, x, 0.05, z, w - 0.2, 0.1, d - 0.2, 0.02);
    for (const s of [-1, 1]) {
      B.plastik.push(p(yKutu(0.18, 2.75, d, 0.04), renk, x + s * 0.92, 1.2, z, 0, 0, s * 0.62));
      ekleEngel(x + s * 1.45, z, 0.35, d, h);
    }
    kutu(B.plastik, renk, x, 1.15, z - d / 2 + 0.1, w * 0.85, 2.3, 0.18, 0.04);
    ekleEngel(x, z - d / 2 + 0.1, w * 0.85, 0.2, h);
  }

  // 7) Dere yatağı + park arazi + çok detaylı çevre (köprü, su, çeşme, pazar, orman, çalılar, lambalar, tepeler, bulutlar)
  function arazi(x, z) {
    return -4.6 * sinirla((12 - Math.abs(z - 22)) / 7, 0, 1);
  }

  function parkKur(B) {
    const geo = new THREE.PlaneGeometry(340, 340, 160, 160);
    geo.rotateX(-PI / 2);
    const konum = geo.attributes.position, renkler = [], renk = new THREE.Color();
    for (let i = 0; i < konum.count; i++) {
      const x = konum.getX(i), z = konum.getZ(i), y = arazi(x, z);
      konum.setY(i, y);
      const meydan = Math.hypot(x, z + 10) < 12;
      const yol = Math.abs(x) < 3.6 || Math.abs(z + 10) < 3.0 || Math.abs(z - 42) < 2.6;
      renk.set(y < -3.1 ? 0x9b825e : y < -1.2 ? 0xa99268 : meydan ? 0xd9c7a4 : yol ? 0xcfb88f : 0x79b259);
      renk.multiplyScalar(0.92 + 0.08 * Math.cos(x * 0.55 + Math.sin(z * 0.45)));
      renk.toArray(renkler, renkler.length);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(renkler, 3));
    geo.computeVertexNormals();
    const yer = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }));
    yer.receiveShadow = true; grup.add(yer);

    // Dere yatağında parlayan saydam su şeridi (sığ dere — içinden/altından geçilebilir!)
    suYuzey = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 10.5),
      new THREE.MeshPhysicalMaterial({ color: 0x3ec8ff, roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.62, clearcoat: 1 })
    );
    suYuzey.rotation.x = -PI / 2; suYuzey.position.set(0, -4.18, 22); grup.add(suYuzey);

    // Dere kıyısında sazlıklar, kayalar ve köprü altı gizli sandıklar
    for (let x = -54; x <= 54; x += 9) {
      if (Math.abs(x) < 5) continue;
      const dz = x % 2 ? 15.5 : 28.5;
      B.plastik.push(p(kure(18), 0x8b929e, x, arazi(x, dz) + 0.35, dz, 0, 0, 0, 0.9, 0.55, 0.75));
      for (let k = -1; k <= 1; k++) B.plastik.push(p(sil(10), 0x4b8f42, x + k * 0.25, arazi(x, dz) + 0.85, dz + 0.5, 0, 0, k * 0.15, 0.05, 1.4, 0.05));
    }
    // Köprü altı gizli saklanma sandıkları
    for (const [sx, sz] of [[-2.1, 18.5], [2.1, 25.5]]) {
      const sy = arazi(sx, sz);
      kutu(B.plastik, 0x9c6b3b, sx, sy + 0.65, sz, 1.4, 1.3, 1.4, 0.06);
      ekleEngel(sx, sz, 1.4, 1.4, sy + 1.3, sy);
    }

    // Ahşap köprü (kalaslı, taş ayaklı, halatlı korkuluklu, fenerli)
    for (let z = 10; z <= 34; z += 0.5) kutu(B.plastik, z % 2 ? 0x9e7450 : 0xb58a5e, 0, -0.18, z, 6.2, 0.36, 0.48, 0.03);
    for (const x of [-3.05, 3.05]) {
      kutu(B.plastik, 0x6e4e34, x, 1.12, 22, 0.16, 0.16, 24.4, 0.03);
      kutu(B.plastik, 0x8a6544, x, 0.62, 22, 0.1, 0.1, 24, 0.02);
      for (let z = 10; z <= 34; z += 3) {
        const dip = arazi(x, z);
        kutu(B.plastik, 0x73695e, x, (1.2 + dip) / 2, z, 0.28, 1.25 - dip, 0.28, 0.04);
        if (z === 10 || z === 22 || z === 34) {
          kutu(B.celik, 0, x, 1.55, z, 0.14, 0.55, 0.14, 0.02);
          B.parlak.push(p(kure(14), 0xffe485, x, 1.85, z, 0, 0, 0, 0.18));
        }
      }
    }

    // Meydan ortası süs çeşmesi (eğilip arkasına saklanılabilir!)
    B.plastik.push(
      p(sil(20), 0xc4cad6, 0, 0.42, -10, 0, 0, 0, 2.35, 0.84, 2.35),
      p(simit(2.25, 0.16, PI * 2, 22), 0xd8dde8, 0, 0.84, -10, PI / 2, 0, 0),
      p(sil(24), 0xb0b8c8, 0, 1.35, -10, 0, 0, 0, 0.45, 1.9, 0.45),
      p(sil(24), 0xd8dde8, 0, 2.15, -10, 0, 0, 0, 1.05, 0.22, 1.05)
    );
    B.cam.push(p(sil(18), 0x52d4ff, 0, 0.72, -10, 0, 0, 0, 2.05, 0.12, 2.05));
    ekleEngel(0, -10, 4.4, 4.4, 0.9);

    // Sokak lambaları & park bankları (meydan ve yollar boyunca)
    for (const [lx, lz] of [[-6, -4], [6, -4], [-6, -16], [6, -16], [-18, -10], [18, -10], [-7, 42], [7, 42]]) {
      B.celik.push(p(sil(14), 0, lx, 2.3, lz, 0, 0, 0, 0.09, 4.6, 0.09), p(sil(18), 0, lx, 0.22, lz, 0, 0, 0, 0.24, 0.44, 0.24));
      B.parlak.push(p(kure(18), 0xfff0a8, lx, 4.72, lz, 0, 0, 0, 0.26));
    }

    // Siper/sandık yardımcısı
    const siper = (x, z, w, d, h, renk) => { kutu(B.plastik, renk, x, h / 2, z, w, h, d, 0.06); ekleEngel(x, z, w, d, h); };

    // Batı Yük İstifi: ahşap sandıklar + üst üste istifler + renkli variller
    for (let i = 0; i < 12; i++) {
      const x = -52 + (i % 4) * 5.2, z = -38 + Math.floor(i / 4) * 7.2, h = 1.65 + (i % 3) * 0.6;
      siper(x, z, 3.4, 2.7, h, 0xb8844c);
      for (const dx of [-1.15, 1.15]) kutu(B.plastik, 0x6b4828, x + dx, h / 2, z, 0.16, h + 0.06, 2.76, 0.03);
      if (i % 2 === 0) B.boya.push(p(sil(22), [R.kirmizi, R.mavi, R.sari][i % 3], x + 2.2, 0.58, z, 0, 0, 0, 0.45, 1.16, 0.45));
    }

    // Doğu Renkli Pazar Meydanı: çizgili tenteli tezgâhlar, meyve-sebze kasaları (arkasına eğilerek saklan!)
    for (let i = 0; i < 6; i++) {
      const x = 28 + (i % 3) * 9.2, z = -18 - Math.floor(i / 3) * 13;
      siper(x, z, 5.0, 2.0, 1.25, 0xa87648);
      for (const dx of [-2.35, 2.35]) kutu(B.plastik, 0x5c422c, x + dx, 2.15, z, 0.15, 2.4, 0.15, 0.02);
      for (let j = 0; j < 7; j++) kutu(B.boya, j % 2 ? 0xfff2d2 : [R.kirmizi, R.turkuaz, R.mavi][i % 3], x + (j - 3) * 0.78, 3.35, z, 0.79, 0.18, 3.6, 0.04);
      for (let j = 0; j < 6; j++) B.boya.push(p(kure(18), [R.kirmizi, R.turuncu, R.yesil, R.sari][(i + j) % 4], x - 1.7 + j * 0.68, 1.48, z, 0, 0, 0, 0.3));
    }

    // Ormanlık alan: katmanlı gür ağaçlar + çamlar + EĞİLEREK SAKLANILABİLEN YOĞUN ÇALI ÖBEKLERİ + çiçekler!
    for (let i = 0; i < 44; i++) {
      const a = i * 2.39996, r = 38 + (i % 5) * 4.2, x = Math.sin(a) * r, z = Math.cos(a) * r;
      if (Math.abs(z - 22) < 13 || (x < -28 && z < -16) || (x > 20 && z < -10)) continue;
      const camMi = i % 3 === 0;
      if (camMi) {
        siper(x, z, 0.75, 0.75, 2.4, 0x6e4a2e);
        B.plastik.push(
          p(koni(18), 0x2f7d42, x, 3.1, z, 0, a, 0, 2.3, 2.6, 2.3),
          p(koni(18), 0x3b9650, x, 4.7, z, 0, a + 0.5, 0, 1.85, 2.3, 1.85),
          p(koni(18), 0x4db062, x, 6.1, z, 0, a + 1.0, 0, 1.25, 1.9, 1.25)
        );
      } else {
        siper(x, z, 0.85, 0.85, 3.0, 0x6e4a2e);
        for (let j = 0; j < 6; j++) B.plastik.push(p(kure(20), [0x458f42, 0x5aa84d, 0x73bf5a][j % 3], x + Math.sin(j * 1.9) * 1.2, 3.6 + (j % 3) * 0.55, z + Math.cos(j * 1.9) * 1.2, 0, a, 0, 1.65, 1.4, 1.65));
      }
    }
    // Eğilip içine/arkasına saklanabileceğin 28 adet büyük çalı öbeği (çarpışmasız — içine girip eğilebilirsin!)
    for (let i = 0; i < 28; i++) {
      const a = i * 2.15 + 0.4, r = 11 + (i % 6) * 8.2, bx = Math.sin(a) * r, bz = Math.cos(a) * r;
      if (Math.abs(bz - 22) < 12 || Math.abs(bx) < 4.5) continue;
      for (let k = 0; k < 4; k++) B.plastik.push(p(kure(18), k % 2 ? 0x4ca346 : 0x3b8a39, bx + Math.sin(k * 1.6) * 0.65, 0.62 + (k % 2) * 0.25, bz + Math.cos(k * 1.6) * 0.65, 0, 0, 0, 0.92, 0.78, 0.92));
      B.boya.push(p(kure(12), [R.pembe, R.sari, R.beyaz][i % 3], bx, 1.22, bz, 0, 0, 0, 0.14));
    }

    // Güney piknik alanı: piknik masaları + kamp çadırları
    for (const x of [-20, -12, 12, 20]) {
      const z = 46;
      siper(x, z, 3.4, 1.3, 1.05, 0x9c6a42);
      for (const dz of [-1.25, 1.25]) kutu(B.plastik, 0xb07c4e, x, 0.52, z + dz, 3.6, 0.18, 0.55, 0.03);
    }
    cadirKur(B, -28, 46, R.turuncu);
    cadirKur(B, 28, 46, R.turkuaz);
    cadirKur(B, -24, -44, R.mavi);

    // Park çevresi taş + ahşap çit duvarı, köşe kuleleri, uzak tepeler, yel değirmeni ve süzülen bulutlar
    for (const s of [-1, 1]) {
      kutu(B.plastik, 0x8f96a6, 0, 1.1, s * 66, 134, 2.2, 0.85, 0.08);
      kutu(B.plastik, 0xb2b8c7, 0, 2.3, s * 66, 134, 0.25, 1.05, 0.05);
      kutu(B.plastik, 0x8f96a6, s * 66, 1.1, 0, 0.85, 2.2, 134, 0.08);
      kutu(B.plastik, 0xb2b8c7, s * 66, 2.3, 0, 1.05, 0.25, 134, 0.05);
    }
    for (const sx of [-66, 66]) for (const sz of [-66, 66]) {
      B.plastik.push(p(sil(24), 0x9aa0b0, sx, 3.4, sz, 0, 0, 0, 2.4, 6.8, 2.4));
      B.boya.push(p(koni(24), R.kirmizi, sx, 8.2, sz, 0, 0, 0, 3.0, 3.2, 3.0));
    }
    // Dönen uzak yel değirmeni
    const dx = -76, dz = -44;
    B.plastik.push(p(sil(22), 0xfff0d2, dx, 5.5, dz, 0, 0, 0, 2.4, 11, 2.4));
    B.boya.push(p(koni(22), R.kirmizi, dx, 12.6, dz, 0, 0, 0, 2.8, 3.4, 2.8));
    degirmen = new THREE.Mesh(birlestir([
      p(kure(18), 0x855226, 0, 0, 0, 0, 0, 0, 0.6),
      ...[0, 1, 2, 3].map(i => p(yKutu(0.95, 5.8, 0.16, 0.04), R.beyaz, Math.sin(i * PI / 2) * 2.9, Math.cos(i * PI / 2) * 2.9, 0, 0, 0, -i * PI / 2))
    ]), mPlastik);
    degirmen.position.set(dx + 2.5, 9.6, dz + 0.5); degirmen.rotation.y = PI / 2; grup.add(degirmen);

    // Katmanlı yeşil ufuk tepeleri + gökyüzünde süzülen kabarık bulutlar
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * PI * 2;
      B.kaba.push(p(kure(14), [0x6bbd62, 0x5aa854, 0x7eca70][i % 3], Math.sin(a) * 125, -5, Math.cos(a) * 125, 0, 0, 0, 34, 20 + (i % 3) * 5, 24));
    }
    for (let i = 0; i < 10; i++) {
      const bp = [];
      for (let k = 0; k < 4; k++) bp.push(p(kure(18), 0xffffff, k * 2.6 - 3.9, Math.sin(k * 2) * 0.7, 0, 0, 0, 0, 2.6 + (k % 2) * 0.9, 1.6 + (k % 2) * 0.5, 2.0));
      const bm = new THREE.Mesh(birlestir(bp), mPlastik);
      bm.position.set(-90 + i * 20, 28 + (i % 3) * 5, -60 + (i % 4) * 38);
      grup.add(bm); bulutlar.push({ m: bm, hiz: 0.75 + (i % 3) * 0.28 });
    }
  }

  function icinde(e, x, z, pay = 0) {
    return Math.abs(x - e.x) < e.w / 2 + pay && Math.abs(z - e.z) < e.d / 2 + pay;
  }
  function yatayEngel(x, z, y, boy, pay = 0.35) {
    return engeller.some(e => !e.ustZemin && y < e.h - 0.08 && y + boy > e.y0 + 0.08 && icinde(e, x, z, pay));
  }

  function turBaslat() {
    evre = "saklan"; sure = SAKLANMA; cToggle = false; ipucuSira = 0; ipucuT = 0; if (ipucuOku) ipucuOku.visible = false;
    O.cal("dudukKisa", 0.7);
    oyuncular.forEach((s, i) => Object.assign(s, {
      x: i === saklanan ? 0 : -4, y: 0, z: i === saklanan ? 3 : -4,
      yon: 0, yuruyor: 0, adim: 0, egim: 0, egik: false, dikY: null, once: null, tirman: false, iceri: null, merdiven: null
    }));
    for (const e of engeller) if (e.kapi) e.kapi.rotation.y = 0;
    for (const kp of kapilar) kp.kapi.rotation.y = 0;
  }

  function bitir(kazanan) {
    skor[kazanan]++;
    oyuncular.forEach(s => { s.yuruyor = 0; });
    evre = "sonuc"; sure = 3; if (ipucuOku) ipucuOku.visible = false;
    O.cal(kazanan === saklanan ? "kazan" : "yakalandi", 0.9); O.parAt(oyuncular[saklanan].x, oyuncular[saklanan].y + 1.5 + grup.position.y, oyuncular[saklanan].z, 24, 0xffd23f, 6, 0.12);
    O.durumYaz(adlar[kazanan] + " " + T(kazanan === saklanan ? "saklanmayı başardı!" : "buldu!"));
  }

  function hareket(s, i, dt) {
    const t = O.tus;
    const ileri = !!(t.ArrowUp || t.w), geri = !!(t.ArrowDown || t.s);
    const gaz = ileri || geri ? Number(ileri) - Number(geri) : O.kameraKontrol() ? sinirla((s.adim - 0.25) / 2, 0, 1) : 0;
    const yonTus = Number(!!(t.ArrowRight || t.d)) - Number(!!(t.ArrowLeft || t.a));
    const don = yonTus || (O.kameraKontrol() ? s.egim : 0);
    // Eğilme: klavyede Shift/Control basılı ya da C toggle; kamerada çömelme (poz() içinde s.egik güncellenir)
    if (!O.kameraKontrol()) s.egik = !!(t.Shift || t.Control || cToggle);
    s.yon -= don * 1.75 * dt;
    s.yuruyor = gaz;
    const fx = Math.sin(s.yon), fz = Math.cos(s.yon);
    const boy = s.egik ? 1.05 : 1.7;

    // Klasik dolap / telefon kulübesi etkileşimi
    const dolap = engeller.find(e => e.dolap && Math.abs(s.x - e.x) < e.w / 2 && Math.abs(s.z - e.giris) < 1.6);
    if (dolap && s.y < 0.25) {
      if (i !== saklanan && oyuncular[saklanan].iceri === dolap && gaz > 0.15 && fz < -0.35) {
        dolap.kapi.rotation.y = 1.5;
        bitir(i); return;
      }
      if (i === saklanan && gaz > 0.15 && fz < -0.35 && !s.iceri && !(t.Enter || t.e || s.tirman)) {
        s.iceri = dolap; s.x = dolap.x; s.z = dolap.z; return;
      }
    }
    if (s.iceri) {
      if (gaz > 0.15 && fz > 0.45) { s.z = s.iceri.giris + 0.55; s.iceri = null; }
      return;
    }

    // Merdiven tırmanma (ev çatısı, konteyner üstü, gözetleme kulesi, kamyon kasası)
    const merd = merdivenler.find(m => Math.hypot(s.x - m.x, s.z - m.z) < 1.45 && s.y < m.h - 0.3);
    if (merd && gaz > 0.15 && (t.Enter || t.e || s.tirman) && !s.merdiven) { s.merdiven = merd; O.cal("adim", 0.6, 1.2); }
    if (s.merdiven) {
      const m = s.merdiven;
      s.x = m.x; s.z = m.z; s.y = Math.min(m.h, s.y + dt * 3.0);
      if (s.y >= m.h - 0.01) { s.x = m.inX; s.z = m.inZ; s.y = m.h; s.merdiven = null; }
      return;
    }

    const hiz = s.egik ? 4.0 : 6.2;
    const x = sinirla(s.x + fx * gaz * dt * hiz, -SINIR, SINIR);
    const z = sinirla(s.z + fz * gaz * dt * hiz, -SINIR, SINIR);
    if (!yatayEngel(x, s.z, s.y, boy, 0.35)) s.x = x;
    if (!yatayEngel(s.x, z, s.y, boy, 0.35)) s.z = z;

    // Yerçekimi ve üst zeminlere (çatı, konteyner, kamyon, kule, köprü) basma
    let taban = arazi(s.x, s.z);
    if (Math.abs(s.x) <= 3.1 && Math.abs(s.z - 22) <= 12.2 && s.y >= -0.4) taban = Math.max(taban, 0);
    for (const e of engeller) {
      if (icinde(e, s.x, s.z, 0.05) && s.y >= e.h - 0.25) taban = Math.max(taban, e.h);
    }
    s.y = Math.max(taban, s.y - dt * 7.5);
  }

  function sahne(dt = 0) {
    const zm = O.zaman();
    if (degirmen) degirmen.rotation.z -= dt * 0.75;
    for (const b of bulutlar) { b.m.position.x += b.hiz * dt; if (b.m.position.x > 95) b.m.position.x = -95; }
    if (suYuzey) suYuzey.position.y = -4.18 + Math.sin(zm * 2.2) * 0.04;

    O.oyuncular().forEach((k, i) => {
      const s = oyuncular[i], c = kameralar[i];
      k.kok.position.set(s.x, s.y, s.z); k.kok.rotation.y = s.yon + PI;
      k.kok.visible = !s.iceri || evre === "sonuc";
      O.durusSifir(s.durus);
      const adim = Math.sin(zm * 12) * (s.yuruyor || 0) * (s.egik ? 0.38 : 0.65);
      if (s.egik && !s.merdiven) {
        // Çömelmiş / eğilmiş saklanma pozu (süre bitince de arayan ararken aynen korunur!)
        s.durus.kalcaY = -0.46;
        s.durus.lUst = 1.15 + adim; s.durus.rUst = 1.15 - adim;
        s.durus.lAlt = -1.65; s.durus.rAlt = -1.65;
        s.durus.govdeX = -0.35; s.durus.basX = 0.28;
        s.durus.lKolX = 0.45 - adim * 0.5; s.durus.rKolX = 0.45 + adim * 0.5;
        s.durus.lDirX = 0.75; s.durus.rDirX = 0.75;
      } else {
        s.durus.lUst = adim; s.durus.rUst = -adim;
        s.durus.lAlt = Math.max(0, -adim); s.durus.rAlt = Math.max(0, adim);
        s.durus.lKolX = -adim * 0.8; s.durus.rKolX = adim * 0.8;
      }
      if (s.merdiven) {
        s.durus.lKolX = -1.6 + adim; s.durus.rKolX = -1.6 - adim;
      }
      O.durusUygula(k, s.durus);
      const fx = Math.sin(s.yon), fz = Math.cos(s.yon);
      const icerideEv = engeller.some(e => e.ustZemin && s.y < e.h - 0.5 && icinde(e, s.x, s.z, 0.1));
      let geri = icerideEv ? 2.8 : 5.0;
      const kamY = s.egik ? 1.85 : (icerideEv ? 2.1 : 2.6);
      while (geri > 0.6 && engeller.some(e => !e.ustZemin && s.y + kamY - 0.2 < e.h && s.y + 0.5 > e.y0 && icinde(e, s.x - fx * geri, s.z - fz * geri, 0.2))) geri -= 0.45;
      c.poz.set(s.x - fx * geri, s.y + kamY, s.z - fz * geri);
      if (s.y < -1 && Math.abs(c.poz.x) < 3.4 && Math.abs(c.poz.z - 22) < 12.5) c.poz.y = Math.min(-0.65, c.poz.y);
      c.bak.set(s.x + fx * 4, s.y + (s.egik ? 0.75 : 1.15), s.z + fz * 4);
    });
    const etkin = evre === "ara" ? 1 - saklanan : saklanan;
    O.hPoz.copy(kameralar[etkin].poz); O.hBak.copy(kameralar[etkin].bak);
    O.hPoz.y += grup.position.y; O.hBak.y += grup.position.y;
    O.solYaz(adlar[0] + "  " + skor[0]);
    O.sagYaz(adlar[1] + "  " + skor[1]);
    if (evre !== "sonuc") {
      const saniye = Math.ceil(sure);
      const egikYazi = oyuncular[etkin].egik ? " · " + T("Eğik") : "";
      if (ipucuT <= 0) O.durumYaz(adlar[etkin] + " · " + T(evre === "saklan" ? "Saklan" : "Ara") + " " + Math.floor(saniye / 60) + ":" + String(saniye % 60).padStart(2, "0") + egikYazi + (evre === "ara" && sicaklik ? " · " + sicaklik : "") + " · " + adlar[1 - etkin] + " " + T("ekrana bakmasın"));
    }
  }

  return {
    id: "saklambac", ad: "Saklambaç", ikiKisi: true, elSerbest: true, ayakGerek: true,
    ipucu: "Yerinde yürü, yana eğilerek dön, çömelerek saklan! Merdivene yürürken elini kaldır. Arayan sıcak-soğuk ipucuyla arar, saklanan arada hapşırır! Klavye: ↑/↓ yürü, ←/→ dön, Shift/C eğil, Enter tırman.",
    kur() {
      grup = new THREE.Group(); grup.visible = false; O.sahne.add(grup);
      grup.position.y = 5;
      const B = { plastik: [], boya: [], cam: [], parlak: [], celik: [], kaba: [] };
      parkKur(B);

      // 4 adet İçi Açılan + Çatı Teraslı Renkli Köy Evi (meydan çevresinde)
      evKur(B, -16, -24, 6.6, 5.6, 3.4, 0xfff0d2, R.kirmizi);
      evKur(B, 16, -24, 6.6, 5.6, 3.4, 0xe8f4ff, R.mavi);
      evKur(B, -15, 5, 6.2, 5.2, 3.3, 0xffe4c4, R.turuncu);
      evKur(B, 15, 5, 6.2, 5.2, 3.3, 0xf5e8ff, R.turkuaz);

      // 4 adet İçi Açılan + Üstüne Çıkılabilen Oluklu Kargo Konteyneri
      konteynerKur(B, -30, -6, 4.4, 6.8, 3.2, 0x2ec4b6);
      konteynerKur(B, 30, 4, 4.4, 6.8, 3.2, 0x3a86ff);
      konteynerKur(B, -19, 39, 4.4, 6.4, 3.1, 0xff8a2a);
      konteynerKur(B, 19, 39, 4.4, 6.4, 3.1, 0x8f5bff);

      // 2 adet Ahşap Gözetleme Kulesi / Ağaç Ev (merdivenle çıkılır, üstte korkuluk & sandık!)
      kuleKur(B, -34, 38, 3.2);
      kuleKur(B, 34, 38, 3.2);

      // Detaylı Oyuncak Kamyonlar ve Arabalar
      aracKur(B, "kamyon", -28, -22, R.sari);
      aracKur(B, "kamyon", 26, -38, R.yesil);
      aracKur(B, "araba", -9, -15, R.kirmizi);
      aracKur(B, "araba", 11, -13, R.mavi);
      aracKur(B, "araba", 0, 38, R.turuncu);

      // Klasik içine girilen gizli dolaplar ve kırmızı telefon kulübeleri
      dolapKur(B, -8, 6, R.kirmizi, true);
      dolapKur(B, 8, 6, R.kirmizi, true);
      dolapKur(B, -12, 41, 0x8f5e38, false);
      dolapKur(B, 12, 41, 0x5c7d96, false);
      dolapKur(B, -24, -13, R.kirmizi, true);
      dolapKur(B, 22, -11, 0x698761, false);

      // hapşu yön oku: arayanın başının üstünde, saklananın yönünü gösterir
      ipucuOku = new THREE.Group(); const okG = new THREE.Group(); ipucuOku.add(okG);
      okG.add(new THREE.Mesh(birlestir([p(koni(18), 0xff8a2a, 0, 0, 0.55, PI / 2, 0, 0, 0.32, 0.5, 0.12), p(yKutu(0.22, 0.12, 0.6, 0.04), 0xff8a2a, 0, 0, 0.05), p(kure(12), R.beyaz, 0, 0.2, -0.3, 0, 0, 0, 0.22)]), mParlak));
      ipucuOku.visible = false; grup.add(ipucuOku);
      const ekleGrup = (liste, mat, golge = true) => {
        if (!liste.length) return;
        const m = new THREE.Mesh(birlestir(liste), mat);
        m.castShadow = golge; m.receiveShadow = true; grup.add(m);
      };
      ekleGrup(B.plastik, mPlastik, true);
      ekleGrup(B.boya, mBoya, true);
      ekleGrup(B.cam, mCam, false);
      ekleGrup(B.celik, mCelik, true);
      ekleGrup(B.parlak, mParlak, false);
      ekleGrup(B.kaba, mPlastik, false);
    },
    ac() {
      grup.visible = true; O.zeminGoster(false); O.fov(66);
      O.oyuncular().forEach(k => O.karakterTak(k, grup, 0, 0, 0, 1, 0));
      skor = [0, 0]; saklanan = 1; turBaslat(); sahne(0);
    },
    kapat() { grup.visible = false; O.zeminGoster(true); },
    bekle(dt) { sahne(dt || 0); },
    tus(k) { if (k === "c" || k === "C") cToggle = !cToggle; },
    guncelle(dt) {
      const once = sure; sure -= dt;
      if (evre !== "sonuc" && Math.ceil(sure) !== Math.ceil(once) && sure > 0 && sure <= 5) O.cal("geriSayim", 0.6);      // son 5 saniye tik tak
      if (evre === "saklan") {
        hareket(oyuncular[saklanan], saklanan, dt);
        if (sure <= 0) {
          // Süre bitti: saklanan oyuncunun egik durumu AYNEN korunur! Arayan ayakta başlar.
          evre = "ara"; sure = ARAMA; sicaklik = ""; O.cal("dudukUzun", 0.8);
          oyuncular[saklanan].yuruyor = 0;
          oyuncular[1 - saklanan].egik = false;
          cToggle = false;
        }
      } else if (evre === "ara") {
        const arayan = 1 - saklanan, a = oyuncular[arayan], b = oyuncular[saklanan];
        hareket(a, arayan, dt);
        const mesafe = Math.hypot(a.x - b.x, a.z - b.z, a.y - b.y);
        if (evre === "ara" && !b.iceri && mesafe < 1.65 &&
          !engeller.some(e => !e.ustZemin && e.h > Math.min(a.y, b.y) + 0.4 && Math.min(a.y, b.y) + 1.2 > e.y0 && icinde(e, (a.x + b.x) / 2, (a.z + b.z) / 2))) {
          bitir(arayan);
        }
        if (evre === "ara" && sure <= 0) bitir(saklanan);
        // Sıcak-soğuk: arayan saklanana yaklaştıkça ısınır; saklanan eğikse (çömelmişse) bir derece daha soğuk görünür
        if (evre === "ara") {
          const kat = SICAKLIK.findIndex(([m]) => mesafe < m), sk = SICAKLIK[Math.min(SICAKLIK.length - 1, kat + (b.egik || b.iceri ? 1 : 0))], yazi = sk[1] + " " + T(sk[2]);
          if (yazi !== sicaklik && sicaklik) O.cal("tikla", 0.4, kat < 2 ? 1.4 : 0.8); sicaklik = yazi;
          // Hapşu ipucu: arama süresinin 2/3'ü ve 1/3'ü kalınca saklanan hapşırır, arayanın başında yön oku belirir
          const esik = [ARAMA * 2 / 3, ARAMA / 3][ipucuSira];
          if (esik !== undefined && sure <= esik) { ipucuSira++; ipucuT = 4; O.cal("ipucuBoing", 0.9); O.durumYaz("🤧 " + adlar[saklanan] + " " + T("hapşırdı! Oka bak"), true); }
          if (ipucuT > 0) {
            ipucuT -= dt; ipucuOku.visible = ipucuT > 0;
            ipucuOku.position.set(a.x, a.y + 2.55, a.z); ipucuOku.rotation.set(0, Math.atan2(b.x - a.x, b.z - a.z), 0);
            ipucuOku.children[0].position.y = Math.sin(O.zaman() * 8) * 0.08;
          }
        }
      } else if (sure <= 0) {
        saklanan = 1 - saklanan; turBaslat();
      }
      // Dolap kapıları ve içi açılan ev/konteyner kapıları yaklaşınca yumuşakça açılır
      const etkin = evre === "ara" ? oyuncular[1 - saklanan] : oyuncular[saklanan];
      for (const e of engeller) if (e.kapi && evre !== "sonuc") {
        const acik = !etkin.iceri && Math.abs(etkin.x - e.x) < e.w / 2 && Math.abs(etkin.z - e.giris) < 2.5;
        e.kapi.rotation.y += ((acik ? 1.5 : 0) - e.kapi.rotation.y) * Math.min(1, dt * 9);
      }
      for (const kp of kapilar) {
        const acik = Math.hypot(etkin.x - kp.x, etkin.z - kp.z) < 3.1 && Math.abs(etkin.y - kp.y) < 1.2;
        if (acik && !sonKapi.has(kp)) { sonKapi.add(kp); O.cal("tikla", 0.5, 0.7); } else if (!acik) sonKapi.delete(kp);
        kp.kapi.rotation.y += ((acik ? kp.acikAci : 0) - kp.kapi.rotation.y) * Math.min(1, dt * 8);
      }
      sahne(dt); return 0;
    },
    poz(_, dt) {
      O.ikiP().forEach((h, i) => {
        // Arama aşamasında saklanan oyuncunun pozisyonu ve eğik durumu dondurulur (değişmez!)
        if (evre === "ara" && i === saklanan) return;
        const s = oyuncular[i];
        if (!h.var || h.kalcaG < 0.4) { s.once = null; s.adim = s.egim = 0; s.tirman = false; return; }
        const boy = Math.max(0.05, h.tgovde || 0.25);
        const egim = (h.ox - h.kalcaX) * h.oran / boy * O.has();
        s.egim = Math.sign(egim) * sinirla((Math.abs(egim) - 0.15) * 2.4, 0, 1);
        const v = [h.dizSol, h.dizSag, h.ayakSol, h.ayakSag].map(a => a.g > 0.4 ? (a.y - h.kalcaY) / boy : null);
        const farklar = s.once ? v.flatMap((a, j) => a !== null && s.once[j] !== null ? [Math.abs(a - s.once[j])] : []) : [];
        const enerji = farklar.reduce((a, b) => a + b, 0) / Math.max(1, farklar.length) / Math.max(0.02, dt || 0.033);
        s.adim += (enerji - s.adim) * 0.25;
        s.once = v;
        s.tirman = [h.sol, h.sag].some(el => el.g > 0.4 && el.y < h.oy - boy * 0.2);
        // Çömelme / eğilme algılama: omuz yüksekliği referans dik duruşun altına inerse veya dizler kalçaya çok yaklaşırsa
        if (s.dikY === null || h.oy < s.dikY) s.dikY = s.dikY === null ? h.oy : s.dikY + (h.oy - s.dikY) * 0.12;
        const dizY = [h.dizSol, h.dizSag].filter(a => a.g > 0.4).map(a => (a.y - h.kalcaY) / boy);
        const dizYakin = dizY.length > 0 && dizY.reduce((a, b) => a + b, 0) / dizY.length < 0.44;
        s.egik = (h.oy - s.dikY) > boy * 0.32 || dizYakin;
      });
    },
    onizle() {
      this.ac();
      oyuncular[0].x = 3; oyuncular[0].z = 9;
      sahne(0);
    }
  };
}
