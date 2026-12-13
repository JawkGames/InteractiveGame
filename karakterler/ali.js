// Pıtır — erkek çocuk. Açık kahve dağınık saç (bereden alnına, şakaklarına ve kulak arkasına taşan tutamlar),
// turuncu örgü bere (alt kenarı katlı, tepesinde ponpon; Kovboy oyununda çıkarılır), sarı yağmurluk
// (önde çıtçıtlı pat, cep kapakları, arkada katlı kapüşon), mavi pantolon, koyu yeşil ayakkabı. Buğday ten, kahverengi gözler.
const PI = Math.PI;

// Elipsoid yüzeyinde bir nokta: en önde olan elipsoidin yüzeyi ve o noktadaki yön (rx, ry)
function yuzey(govdeler, x, y, d = 0) {
  let en = null;
  for (const [cx, cy, cz, a, b, c] of govdeler) {
    const t = 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2;
    if (t <= 0.01) continue;
    const z = cz - c * Math.sqrt(t);
    if (!en || z < en.z) en = { z, nx: (x - cx) / (a * a), ny: (y - cy) / (b * b), nz: (z - cz) / (c * c) };
  }
  const L = Math.hypot(en.nx, en.ny, en.nz), nx = en.nx / L, ny = en.ny / L, nz = en.nz / L;
  return { x: x + nx * d, y: y + ny * d, z: en.z + nz * d, ry: -Math.atan2(nx, -nz), rx: Math.atan2(ny, Math.hypot(nx, nz)) };
}
const GOVDE = [[0, 0.31, 0, 0.255, 0.255, 0.185], [0, 0.455, 0, 0.275, 0.115, 0.175]];
const KAFA = [[0, 0, 0, 0.3, 0.305, 0.285]];
// Yağmurluğun alt kısmı (hafif genişleyen etek): [yarıçap, y] profili, derinlik 0.8 oranında
const PALTO = [[0.278, -0.075], [0.274, -0.03], [0.262, 0.06], [0.25, 0.15], [0.236, 0.225]];
const PALTO_Z = 0.86;
function paltoR(y) {
  for (let i = 0; i < PALTO.length - 1; i++) {
    const [r0, y0] = PALTO[i], [r1, y1] = PALTO[i + 1];
    if (y <= y1) return r0 + (r1 - r0) * Math.max(0, (y - y0) / (y1 - y0));
  }
  return PALTO[PALTO.length - 1][0];
}
// Yağmurluk önü: y 0.22 üstü gövde, altı palto eteği
function onYuzey(x, y, d = 0) {
  if (y >= 0.225) return yuzey(GOVDE, x, y, d);
  const r = paltoR(y), c = r * PALTO_Z, z = -c * Math.sqrt(Math.max(0.02, 1 - (x / r) ** 2));
  const nx = x / (r * r), nz = z / (c * c), L = Math.hypot(nx, nz);
  return { x: x + nx / L * d, y, z: z + nz / L * d, ry: -Math.atan2(nx, -nz), rx: -0.12 };
}
// Berenin eğimi (önü yukarıda) ve merkezi
const BT = 0.35, BC = [0, 0.1, 0.058], BSX = 0.312, BSZ = 0.283;
// Bere çerçevesindeki bir noktayı kafa koordinatına çevirir (x ekseni etrafında BT kadar döndür + merkez)
const bere = (x, y, z) => [BC[0] + x, BC[1] + y * Math.cos(BT) - z * Math.sin(BT), BC[2] + y * Math.sin(BT) + z * Math.cos(BT)];

export default {
  id: "ali", ad: "Pıtır", cinsiyet: "erkek",
  ust: "uzunKol", alt: "pantolon",
  renk: {
    ten: 0xe2b48c, tenGolge: 0xcc9469, yanak: 0xf0957f, dudak: 0xb04a3f,
    goz: 0x6b4423, kirpik: 0x2a1c16, kas: 0x6e4a2a,
    sac: 0x9c6634, sacAcik: 0xbd8650, sacKoyu: 0x74481f,
    ust: 0xffcf2e, ust2: 0xf0b400, yaka: 0xf0b400,
    alt: 0x3d6fc0, kemer: 0x2c5596,
    corap: 0xe9e9e4, ayakkabi: 0x2f6b45, taban: 0xf3f2ea, bagcik: 0xdfeee2
  },
  sac(B) {
    const { p, kure, R, bas } = B;
    // Saç kabuğu (bere çıkarılınca görünür), biraz geride: alın temiz kalır
    const s = [p(kure(24), R.sac, 0, 0.07, 0.045, 0, 0, 0, 0.314, 0.292, 0.29)];
    // Alnına taşan tutamlar (berenin katlı kenarının altından), alt uçları kaşın üstünde
    // [x, y, eğim, boy, renk]: sivri uçlu, farklı yönlere dönük dağınık tutamlar
    const on = [[-0.17, 0.17, -0.55, 0.085, 0], [-0.105, 0.168, -0.2, 0.07, 1], [-0.035, 0.17, 0.3, 0.075, 0], [0.035, 0.168, -0.35, 0.068, 1], [0.1, 0.17, 0.15, 0.078, 0], [0.17, 0.175, 0.6, 0.075, 1]];
    for (const [x, y, rz, boy, c] of on) {
      const q = yuzey(KAFA, x, y, 0.018);
      s.push(p(B.koni(10), c ? R.sacAcik : R.sac, q.x, q.y, q.z, q.rx * 0.6, q.ry, PI + rz, 0.042, boy, 0.024));
    }
    // Şakaklarda ve kulak önünde aşağı inen sivri tutamlar
    for (const k of [-1, 1]) {
      const q = yuzey(KAFA, k * 0.238, 0.105, 0.014);
      s.push(p(B.koni(10), R.sac, q.x, q.y, q.z, 0.1, q.ry, PI - k * 0.3, 0.04, 0.12, 0.022));
      const q2 = yuzey(KAFA, k * 0.27, 0.06, 0.01);
      s.push(p(B.koni(10), R.sacKoyu, q2.x, q2.y, q2.z, 0, q2.ry, PI - k * 0.1, 0.03, 0.09, 0.02));
      // Kulak arkasında dışa kıvrılan tutamlar
      s.push(p(B.koni(10), R.sac, k * 0.285, 0.0, 0.11, 0.3, 0, PI - k * 0.5, 0.05, 0.13, 0.035));
      s.push(p(B.koni(10), R.sacAcik, k * 0.26, -0.06, 0.17, 0.4, 0, PI - k * 0.8, 0.045, 0.12, 0.03));
    }
    // Başın arkası ve ense: saç kabuğunu aşağı uzatan dolgu
    s.push(p(kure(18), R.sac, 0, -0.08, 0.06, 0, 0, 0, 0.285, 0.2, 0.27));
    // Ensede ve başın arkasında iki sıra sivri tutam
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.32, x = Math.sin(a) * 0.27, z = Math.cos(a) * 0.29 + 0.04;
      s.push(p(B.koni(10), i % 2 ? R.sacAcik : R.sac, x, -0.04, z + 0.015, -0.3 * Math.cos(a), 0, PI + i * 0.12, 0.07, 0.15, 0.04));
    }
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.36 + 0.16, x = Math.sin(a) * 0.2, z = Math.cos(a) * 0.235 + 0.06;
      s.push(p(B.koni(10), i % 2 ? R.sac : R.sacKoyu, x, -0.19, z, -0.5, 0, PI - i * 0.15, 0.065, 0.12, 0.035));
    }
    B.ag(s, bas);

    // ---------- Turuncu örgü bere ----------
    const T = 0xff7f1f, TK = 0xe8650c, TA = 0xffa04d;
    const b = [];
    // Kubbe (bere gövdesi)
    b.push(p(B.yarimKure(24), T, BC[0], BC[1], BC[2], BT, 0, 0, BSX, 0.34, BSZ));
    // Kubbede tepeye uzanan örgü çizgileri
    for (let i = 0; i < 6; i++) {
      const a = i * PI / 6, r = 1.005 / Math.hypot(Math.cos(a) / BSX, Math.sin(a) / BSZ);
      b.push(p(B.simit(1, 0.026, PI, 30), TK, BC[0], BC[1], BC[2], BT, a, 0, r, 0.342, r));
    }
    // Katlı alt kenar (kalın bant)
    b.push(p(B.lathe([[0.97, -0.05], [1.03, -0.045], [1.065, -0.012], [1.065, 0.022], [1.03, 0.05], [0.97, 0.055]], 30), T, BC[0], BC[1], BC[2], BT, 0, 0, BSX, 1, BSZ));
    // Bantta dikey örgü fitilleri
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * PI * 2, [x, y, z] = bere(Math.sin(a) * BSX * 1.05, 0.004, -Math.cos(a) * BSZ * 1.05);
      b.push(p(B.kapsul(0.011, 0.055), TK, x, y, z, BT, 0, 0));
    }
    // Ponpon (kabarık: büyük top + çevresinde küçük toplar)
    const [px, py, pz] = bere(0, 0.405, 0);
    const P = 0xfff1d8, PG = 0xf4e0c0;
    b.push(p(kure(16), P, px, py, pz, 0, 0, 0, 0.082));
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * PI * 2, e = i % 2 ? 0.35 : -0.25;
      b.push(p(kure(10), i % 2 ? PG : P, px + Math.cos(a) * 0.06 * Math.cos(e), py + Math.sin(e) * 0.06, pz + Math.sin(a) * 0.06 * Math.cos(e), 0, 0, 0, 0.042));
    }
    b.push(p(kure(10), PG, px, py + 0.065, pz, 0, 0, 0, 0.045));
    B.kepEkle(B.ag(b, bas));
  },
  ekle(B) {
    const { p, kure, kapsul, simit, yKutu, lathe, R, govde } = B;
    const m = [];
    // Yağmurluğun eteği (kalçayı örter) + etek ucu bandı
    m.push(p(lathe(PALTO, 30), R.ust, 0, 0, 0, 0, 0, 0, 1, 1, PALTO_Z));
    m.push(p(simit(0.272, 0.016, PI * 2, 30), R.ust2, 0, -0.068, 0, PI / 2, 0, 0, 1, PALTO_Z, 1));
    // Arkada katlı kapüşon
    m.push(p(simit(0.125, 0.052, PI * 2, 20), R.ust, 0, 0.535, 0.06, PI / 2 + 0.45, 0, 0, 1, 1.2, 1));
    m.push(p(kure(16), R.ust, 0, 0.43, 0.165, -0.25, 0, 0, 0.17, 0.12, 0.05));      // sırtta yatan kapüşon
    m.push(p(simit(0.125, 0.018, PI * 2, 20), R.ust2, 0, 0.58, 0.075, PI / 2 + 0.45, 0, 0, 1.25, 1.45, 1));
    // Önde pat (koyu sarı dikey bant)
    for (let y = -0.05; y <= 0.53; y += 0.045) {
      const q = onYuzey(0.012, y, 0.003);
      m.push(p(yKutu(0.05, 0.052, 0.012, 0.006), R.ust2, q.x, q.y, q.z, q.rx, q.ry, 0));
    }
    // Cep kapakları (palto eteğinde)
    const cit = [];
    for (const k of [-1, 1]) {
      const q = onYuzey(k * 0.15, 0.08, 0.006);
      m.push(p(yKutu(0.11, 0.05, 0.016, 0.01), R.ust2, q.x, q.y, q.z, q.rx, q.ry, 0));
      const q2 = onYuzey(k * 0.15, 0.0, 0.002);
      m.push(p(kapsul(0.006, 0.1), R.ust2, q2.x, q2.y, q2.z, q2.rx, q2.ry, PI / 2));      // cep ağzı alt çizgisi
      const q3 = onYuzey(k * 0.15, 0.075, 0.016);
      cit.push(p(kure(8), 0xeef0f2, q3.x, q3.y, q3.z, 0, q3.ry, 0, 0.013, 0.013, 0.006));
    }
    // Çıtçıtlar: gümüşi halka + koyu orta
    for (const y of [0.5, 0.39, 0.28, 0.16, 0.03]) {
      const q = onYuzey(0.012, y, 0.011);
      cit.push(p(simit(0.017, 0.006, PI * 2, 12), 0xeef0f2, q.x, q.y, q.z, q.rx, q.ry, 0));
      cit.push(p(kure(8), 0x8f96a3, q.x, q.y, q.z, q.rx, q.ry, 0, 0.01, 0.01, 0.006));
    }
    B.ag(m, govde);
    B.ag(cit, govde, B.M.goz);
  }
};
