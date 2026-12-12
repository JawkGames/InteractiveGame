// Zeynep — buğday tenli, koyu kahve gözlü kız. Uzun düz siyah saçı arkada beline inen tek kalın örgüde (ucunda toka),
// yanda sarı yıldız toka, kısa yan perçem. Mor uzun kollu tişört (önünde beyaz yıldız), pembe kısa etek, lacivert tayt, pembe ayakkabı.
const PI = Math.PI;

// Saç kabuğunun ön yüzeyi (kafa merkezine göre): perçem tutamlarını kabuğa oturtmak için
const kabukZ = (x, y) => 0.035 - 0.305 * Math.sqrt(Math.max(0.02, 1 - (x / 0.315) ** 2 - ((y - 0.07) / 0.295) ** 2));

// Beş kollu yıldız: (cx, cy, cz) merkez, ry ile yüzün baktığı yön döner (0 → önü, -z), r boyut
function yildiz(B, renk, cx, cy, cz, ry, r, kalin = 0.3) {
  const { p, kure } = B, s = [p(kure(10), renk, cx, cy, cz, 0, ry, 0, r * 0.42, r * 0.42, r * kalin)];
  for (let k = 0; k < 5; k++) {
    const a = PI / 2 + k * 2 * PI / 5, u = Math.cos(a) * r * 0.55, v = Math.sin(a) * r * 0.55;
    s.push(p(kure(8), renk, cx + u * Math.cos(ry), cy + v, cz - u * Math.sin(ry), 0, ry, a - PI / 2, r * 0.24, r * 0.6, r * kalin * 0.8));
  }
  return s;
}

export default {
  id: "zeynep", ad: "Zeynep", cinsiyet: "kiz",
  ust: "uzunKol", alt: "etek",
  renk: {
    ten: 0xe2b48c, tenGolge: 0xcb946c, yanak: 0xf08f86, dudak: 0xb8443f,
    goz: 0x3b2416, kirpik: 0x1b1210, kas: 0x221612,
    sac: 0x1d1719, sacAcik: 0x3a3036, sacKoyu: 0x0d0a0b,
    ust: 0x8c52d6, ust2: 0xb48cf0, yaka: 0xb48cf0,
    alt: 0xff86bb, kemer: 0xe8609d, etekSus: 0xffffff,
    tayt: 0x26305f, corap: 0xffffff,
    ayakkabi: 0xff6aa6, taban: 0xffffff, bagcik: 0xffffff
  },
  sac(B) {
    const { p, kure, kapsul, simit, R, bas } = B;
    const s = [
      p(kure(24), R.sac, 0, 0.07, 0.035, 0, 0, 0, 0.315, 0.295, 0.305),        // kabuk
      p(kure(20), R.sac, 0, -0.02, 0.085, 0, 0, 0, 0.275, 0.25, 0.255),       // arkaya taranmış ense dolgunluğu
      p(kure(12), R.sac, 0, -0.14, 0.235, 0.3, 0, 0, 0.11, 0.09, 0.07)         // örgünün başladığı topak
    ];
    // Kulak üstünden arkaya taranan yan saçlar
    for (const k of [-1, 1]) s.push(
      p(kure(14), R.sac, k * 0.258, 0.07, 0.06, 0, k * 0.25, k * 0.1, 0.06, 0.15, 0.2),
      p(kure(12), R.sac, k * 0.222, -0.05, 0.16, 0.35, k * 0.5, 0, 0.055, 0.09, 0.13)
    );
    // Düz saçın parlaklığı: kabuğun üstüne yatan iki ince açık parıltı
    for (const [x, z, ry] of [[-0.1, -0.03, 0.35], [0.05, 0.02, -0.15]]) {
      const yy = 0.07 + 0.295 * Math.sqrt(1 - (x / 0.315) ** 2 - ((z - 0.035) / 0.305) ** 2);
      const nx = x / 0.315 ** 2, ny = (yy - 0.07) / 0.295 ** 2, nz = (z - 0.035) / 0.305 ** 2, nl = Math.hypot(nx, ny, nz);
      s.push(p(kure(12), R.sacAcik, x, yy + 0.002, z, Math.atan2(nz, ny), ry, Math.asin(-nx / nl), 0.035, 0.006, 0.11));
    }
    // Ayrım çizgisi (sağda) tepeye doğru uzanır; oradan sola savrulan kısa yan perçem (alt ucu kaşın üstünde, y ≥ 0.13)
    s.push(p(kapsul(0.007, 0.16), R.sacKoyu, 0.09, 0.318, -0.1, 1.07, 0, 0, 1, 1, 1));
    const percem = [[0.07, 0.225, 0.85, 0.1, 0.055], [-0.005, 0.2, 0.95, 0.105, 0.056], [-0.085, 0.185, 1.05, 0.1, 0.054], [-0.165, 0.17, 1.15, 0.09, 0.05], [-0.225, 0.155, 1.25, 0.065, 0.042]];
    percem.forEach(([x, y, rz, l, w], i) => s.push(p(kure(14), i === 2 ? R.sacAcik : R.sac, x, y, kabukZ(x, y) - 0.006, -0.4, x * 1.3, rz, w, l, 0.035)));
    for (const [x, y, rz] of [[0.15, 0.215, -0.45], [0.215, 0.175, -0.35]]) s.push(p(kure(12), R.sac, x, y, kabukZ(x, y) - 0.005, -0.35, 0.55, rz, 0.055, 0.075, 0.032));   // ayrımın sağındaki kısa tutamlar
    B.ag(s, bas);

    // Arkada beline inen tek kalın örgü (sallanır): boğumlar sağ-sol dönüşümlü, ucunda toka ve püskül
    const g = B.orguEkle(B.grup(bas, 0, -0.16, 0.255));
    const o = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const y = -0.035 - i * 0.064, r = 0.078 - i * 0.003, z = 0.01 - i * 0.003, k = i % 2 ? 1 : -1;
      o.push(p(kure(12), i % 2 ? R.sac : R.sacAcik, k * r * 0.32, y, z, 0, 0, k * 0.55, r * 0.78, r * 1.05, r * 0.85));
      o.push(p(kure(10), R.sacKoyu, -k * r * 0.25, y - 0.03, z + 0.004, 0, 0, -k * 0.5, r * 0.55, r * 0.6, r * 0.7));
    }
    const yt = -0.035 - n * 0.064;
    o.push(p(simit(0.036, 0.015), 0xffd23c, 0, yt + 0.025, 0, PI / 2, 0, 0, 1, 1, 1.3));      // sarı toka
    o.push(p(kure(10), R.sac, 0, yt - 0.025, 0, 0, 0, 0, 0.04, 0.05, 0.04));               // püskül
    o.push(p(kure(10), R.sacAcik, 0.008, yt - 0.06, 0, 0, 0, 0.15, 0.028, 0.04, 0.028));
    B.ag(o, g);
  },
  ekle(B) {
    const { R, bas, govde } = B;
    // Solda (kulağın üstünde) sarı yıldız saç tokası
    B.ag(yildiz(B, 0xffcf2e, -0.262, 0.17, -0.12, 0.95, 0.1, 0.35), bas, B.M.goz);
    // Tişörtün önünde beyaz yıldız baskı
    B.ag(yildiz(B, 0xffffff, 0, 0.33, -0.183, 0, 0.11, 0.12), govde);
  }
};
