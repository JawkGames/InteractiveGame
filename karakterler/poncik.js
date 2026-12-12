// Ponçik — eski bez bebek Ponçik'in gerçek çocuk hâli (çizgi film tarzı, tatlı kız).
// İmzaları korunur: turuncu-kızıl saç, iki yanda sallanan örgüler ve sarı fiyonklar, tepede sarı fiyonk,
// turkuaz elbise + beyaz Peter Pan yaka + sarı kuşak (arkada fiyonk), pembe-beyaz çizgili tayt, mor ayakkabı, çiller.
// Düğme göz, dikiş, bez dokusu yok: yüz cocuk.js'deki parlak çizgi film gözleriyle, insan teniyle çizilir.
const PI = Math.PI, PI2 = PI / 2;
const SARI = 0xffd23f, SARI_KOYU = 0xe0a91c, BEYAZ = 0xffffff, PEMBE = 0xff5c9a;

export default {
  id: "poncik", ad: "Ponçik", cinsiyet: "kiz",
  ust: "elbise",
  cil: true,
  renk: {
    ten: 0xffd9bf, tenGolge: 0xf0b994, yanak: 0xff9a9a, cil: 0xdb7f57,
    goz: 0x3d8a4e, kirpik: 0x3a1e14, kas: 0xb94a1c,
    sac: 0xff7130, sacAcik: 0xff9150, sacKoyu: 0xd9561f,
    ust: 0x00bfa9, ust2: BEYAZ, yaka: BEYAZ, etekSus: BEYAZ,
    tayt: PEMBE, corap: BEYAZ,
    ayakkabi: 0x7a3fd1, taban: BEYAZ, bagcik: 0x7a3fd1
  },

  sac(B) {
    const { p, kure, simit, koni, kapsul, R, bas } = B;
    const s = [
      p(kure(24), R.sac, 0, 0.07, 0.035, 0, 0, 0, 0.32, 0.3, 0.31),          // saç kabuğu (alın y≈0.17'den yukarı)
      p(kure(16), R.sacAcik, 0, 0.225, 0.03, 0, 0, 0, 0.25, 0.135, 0.25),    // tepe kabarıklığı
      p(kure(18), R.sacKoyu, 0, -0.03, 0.12, 0, 0, 0, 0.27, 0.24, 0.2),      // ense / arka hacim
      p(kapsul(0.007, 0.2), R.sacKoyu, 0, 0.352, 0.05, PI2 + 0.25, 0, 0)     // ortadan ayrım çizgisi (örgülere yakışır)
    ];
    // Hafif yana taranmış kakül (alt ucu kaşların üstünde, y ≥ 0.13)
    for (let i = -3; i <= 3; i++) {
      const a = Math.abs(i);
      s.push(p(kure(12), i % 2 ? R.sacAcik : R.sac, i * 0.062 + 0.01, 0.208 - a * 0.012, -0.238 + a * 0.022, 0.5, 0, i * 0.18 + 0.28, 0.06, 0.074, 0.052));
    }
    // Yanlarda, kulak önünde inen tutamlar + uçta kıvrım
    for (const k of [-1, 1]) {
      s.push(
        p(kure(12), R.sac, k * 0.272, 0.08, -0.105, 0.15, 0, k * 0.18, 0.068, 0.14, 0.078),
        p(simit(0.034, 0.013, PI * 1.2), R.sacAcik, k * 0.276, -0.04, -0.13, 0.2, k * 0.6, k > 0 ? 0.3 : 1.7)
      );
    }
    // Arkaya inen kabartma saç dilimleri
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * PI * 1.3;
      s.push(p(kure(10), i % 2 ? R.sacAcik : R.sac, Math.sin(a) * 0.255, 0.11, 0.05 + Math.cos(a) * 0.255, 0, -a, Math.sin(a) * 0.35, 0.075, 0.21, 0.1));
    }
    B.ag(s, bas);

    // Tepede sarı fiyonk (iki kanat + düğüm + iki kurdele ucu)
    const f = [
      p(kure(14), SARI, -0.085, 0.355, 0.02, 0, 0.15, 0.42, 0.095, 0.062, 0.045),
      p(kure(14), SARI, 0.085, 0.355, 0.02, 0, -0.15, -0.42, 0.095, 0.062, 0.045),
      p(kure(8), SARI_KOYU, -0.072, 0.355, -0.004, 0, 0.15, 0.42, 0.04, 0.02, 0.02),
      p(kure(8), SARI_KOYU, 0.072, 0.355, -0.004, 0, -0.15, -0.42, 0.04, 0.02, 0.02),
      p(kure(12), SARI, 0, 0.352, 0.015, 0, 0, 0, 0.035, 0.034, 0.035),
      p(B.yKutu(0.036, 0.08, 0.014, 0.006), SARI, -0.035, 0.31, 0.045, 0.55, 0, -0.4),
      p(B.yKutu(0.036, 0.08, 0.014, 0.006), SARI, 0.035, 0.31, 0.045, 0.55, 0, 0.4)
    ];
    B.ag(f, bas, B.M.goz);

    // İki yanda sallanan örgüler: tokalı bağlantı, örgü boğumları, sarı fiyonk ve püskül uç
    for (const k of [-1, 1]) {
      const g = B.orguEkle(B.grup(bas, k * 0.275, 0.03, 0.085));
      const o = [p(kure(12), R.sac, 0, -0.01, 0, 0, 0, 0, 0.075, 0.07, 0.075)];
      for (let i = 0; i < 5; i++) {
        const y = -0.06 - i * 0.053, r = 0.074 - i * 0.006, x = k * (0.022 + i * 0.012);
        o.push(
          p(kure(10), i % 2 ? R.sacAcik : R.sac, x - k * 0.014, y, 0.008, 0.2, 0, -0.45, r * 0.8, r * 1.05, r * 0.78),
          p(kure(10), i % 2 ? R.sac : R.sacKoyu, x + k * 0.02, y - 0.02, -0.008, -0.2, 0, 0.45, r * 0.8, r * 1.05, r * 0.78)
        );
      }
      const yb = -0.335, xb = k * 0.078;
      o.push(
        p(koni(12), R.sac, xb, -0.39, 0, 0, 0, 0, 0.058, 0.09, 0.058),          // püskül uç
        p(koni(8), R.sacAcik, xb - 0.016, -0.387, -0.014, 0.15, 0, 0.2, 0.032, 0.08, 0.032),
        p(koni(8), R.sacKoyu, xb + 0.016, -0.387, 0.014, -0.15, 0, -0.2, 0.032, 0.08, 0.032)
      );
      B.ag(o, g);
      B.ag([
        p(simit(0.045, 0.014), SARI, k * 0.012, -0.03, 0, PI2, 0, 0),                    // üstte saç tokası
        p(kure(10), SARI, xb - 0.05, yb, -0.01, 0, 0, 0.45, 0.055, 0.036, 0.028),        // örgü ucu fiyonğu
        p(kure(10), SARI, xb + 0.05, yb, -0.01, 0, 0, -0.45, 0.055, 0.036, 0.028),
        p(kure(8), SARI_KOYU, xb, yb, -0.012, 0, 0, 0, 0.024, 0.024, 0.024),
        p(simit(0.04, 0.012), SARI, xb, yb + 0.012, 0, PI2, 0, 0)
      ], g, B.M.goz);
    }
  },

  ekle(B) {
    const { p, kure, sil, simit, yKutu, R, govde, K } = B;
    // Elbise: beyaz Peter Pan yaka, sarı kuşak, arkada fiyonk, etek altından görünen beyaz fırfır
    const e = [
      p(kure(14), BEYAZ, -0.074, 0.505, -0.148, -0.85, 0.32, 0.18, 0.105, 0.022, 0.082),     // Peter Pan yaka kanatları
      p(kure(14), BEYAZ, 0.074, 0.505, -0.148, -0.85, -0.32, -0.18, 0.105, 0.022, 0.082),
      p(simit(0.238, 0.028), SARI, 0, 0.155, 0, PI2, 0, 0, 1, 0.78, 1),                  // kuşak
      p(kure(12), SARI, -0.085, 0.165, 0.2, 0, 0.25, 0.45, 0.09, 0.055, 0.035),          // sırt fiyonğu
      p(kure(12), SARI, 0.085, 0.165, 0.2, 0, -0.25, -0.45, 0.09, 0.055, 0.035),
      p(kure(10), SARI_KOYU, 0, 0.16, 0.205, 0, 0, 0, 0.03, 0.03, 0.025),
      p(yKutu(0.04, 0.13, 0.014, 0.006), SARI, -0.03, 0.08, 0.2, -0.15, 0, -0.25),
      p(yKutu(0.04, 0.13, 0.014, 0.006), SARI, 0.03, 0.08, 0.2, -0.15, 0, 0.25)
    ];
    for (let i = 0; i < 18; i++) {      // fırfır
      const a = i / 18 * PI * 2;
      e.push(p(kure(8), BEYAZ, Math.sin(a) * 0.35, -0.215, Math.cos(a) * 0.35, 0, 0, 0, 0.042, 0.03, 0.042));
    }
    B.ag(e, govde);

    // Pembe-beyaz çizgili tayt: üst bacakta (etek altında kalan kısım) ve alt bacakta beyaz şeritler
    for (const kk of [[K.solKalca, K.solDiz, -1], [K.sagKalca, K.sagDiz, 1]]) {
      B.ag([0.24, 0.32].map(y => p(sil(14), BEYAZ, 0, -y, 0, 0, 0, 0, 0.0855, 0.036, 0.0855)), kk[0]);
      const a = [-0.03, -0.1, -0.17, -0.24].map(y => p(sil(14), BEYAZ, 0, y, 0, 0, 0, 0, 0.069, 0.034, 0.069));
      for (let i = 0; i < 8; i++) {      // bilekte çorap fırfırı
        const t = i / 8 * PI * 2;
        a.push(p(kure(6), BEYAZ, Math.sin(t) * 0.072, -0.268, Math.cos(t) * 0.072, 0, 0, 0, 0.02));
      }
      B.ag(a, kk[1]);
      // Mor ayakkabıda bant ve altın toka
      B.ag([p(yKutu(0.162, 0.022, 0.034, 0.008), R.ayakkabi, 0, -0.335, -0.035, -0.15, 0, 0)], kk[1], B.M.goz);
      B.ag([p(kure(8), SARI, kk[2] * 0.082, -0.338, -0.035, 0, 0, 0, 0.012, 0.016, 0.016)], kk[1], B.M.metal);
    }
  }
};
