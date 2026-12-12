// Zıpır — eski kurmalı oyuncak Zıpır'ın gerçek çocuk hâli (çizgi film tarzı, tatlı, hareketli oğlan).
// İmzaları korunur: önünde beyaz daire içinde sarı yıldız armalı kırmızı beyzbol şapkası (kavisli siperlik),
// şapkadan taşan kahverengi saç tutamları, sarı tişört, mavi kot tulum (göğüs önü/arkası, askılar, pirinç düğmeler, göğüs cebi),
// katlanmış paçalar ve turuncu spor ayakkabı. Kurma anahtarı, menteşe, vida yok.
// Şapka parçaları B.kepEkle ile işaretli (Kovboy oyununda çıkarılır); şapkasız da saç tam ve düzgün görünür.
const PI = Math.PI, PI2 = PI / 2;
const KIRMIZI = 0xe63946, KIRMIZI_KOYU = 0xc02330, BEYAZ = 0xffffff, YILDIZ = 0xffd23f;
const TULUM = 0x2f6fde, TULUM_KOYU = 0x2354b3, TULUM_ACIK = 0x7fb0ff, DIKIS = 0xffba38;

export default {
  id: "zipir", ad: "Zıpır", cinsiyet: "erkek",
  ust: "tisort", alt: "pantolon",
  renk: {
    ten: 0xfcc9a2, tenGolge: 0xeaa67e, yanak: 0xffa092,
    goz: 0x2f63b8, kirpik: 0x2a1a12, kas: 0x4f2c12,
    sac: 0x6b3f1d, sacAcik: 0x835129, sacKoyu: 0x4f2c12,
    ust: 0xffc93c, ust2: BEYAZ, yaka: 0xe8ac1d,
    alt: TULUM, kemer: TULUM_KOYU,
    corap: BEYAZ, ayakkabi: 0xff7b1c, taban: BEYAZ, bagcik: BEYAZ
  },

  sac(B) {
    const { p, kure, koni, kapsul, R, bas } = B;
    // Saç: tam kabuk + tepede dağınık tutamlar (şapka bunları örter, şapkasız oyunlarda saç dolu görünür)
    const s = [
      p(kure(24), R.sac, 0, 0.07, 0.035, 0, 0, 0, 0.318, 0.298, 0.308),
      p(kure(16), R.sacKoyu, 0, -0.02, 0.13, 0, 0, 0, 0.27, 0.22, 0.19)      // ense
    ];
    for (let i = 0; i < 7; i++) {      // tepe tutamları (şapka kubbesinin içinde kalır)
      const a = i / 7 * PI * 2;
      s.push(p(kure(10), i % 2 ? R.sacAcik : R.sac, Math.sin(a) * 0.14, 0.3, 0.03 + Math.cos(a) * 0.14, Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5, 0.09, 0.07, 0.09));
    }
    // Alnın üstünde, siperliğin altından taşan kakül tutamları (alt uç y ≥ 0.13)
    for (let i = -3; i <= 3; i++) {
      const a = Math.abs(i);
      s.push(p(koni(10), i % 2 ? R.sacAcik : R.sac, i * 0.058, 0.17 - a * 0.006, -0.262 + a * 0.024, -2.6, 0, i * 0.3 + 0.15, 0.05, 0.085, 0.04));
    }
    // Favoriler ve kulak üstü tutamlar
    for (const k of [-1, 1]) {
      s.push(
        p(kure(10), R.sac, k * 0.286, 0.06, -0.06, 0, 0, k * 0.2, 0.05, 0.1, 0.06),
        p(koni(8), R.sacAcik, k * 0.284, -0.01, -0.09, 2.9, 0, -k * 0.3, 0.032, 0.07, 0.03),
        p(koni(8), R.sac, k * 0.3, 0.1, 0.06, 0.3, 0, -k * 2.1, 0.04, 0.08, 0.04)
      );
    }
    // Ensede, şapkanın arkasından taşan tutamlar
    for (let i = -2; i <= 2; i++) {
      s.push(p(koni(10), i % 2 ? R.sacAcik : R.sac, i * 0.07, 0.0, 0.29 - Math.abs(i) * 0.03, -2.5, i * 0.2, i * 0.25, 0.05, 0.1, 0.045));
    }
    B.ag(s, bas);

    // ---- Kırmızı beyzbol şapkası: hafif geriye yatık, önü kalkık ----
    const kep = B.grup(bas, 0, 0.115, 0.03);
    kep.rotation.x = 0.16;
    const k = [
      p(B.yarimKure(28), KIRMIZI, 0, 0, 0, 0, 0, 0, 0.335, 0.29, 0.33),       // kubbe
      p(B.simit(0.33, 0.014), KIRMIZI_KOYU, 0, 0.004, 0, PI2, 0, 0, 1.015, 1, 1),   // alt kenar bandı
      p(kure(12), KIRMIZI, 0, 0.288, 0, 0, 0, 0, 0.04, 0.026, 0.04)           // tepe düğmesi
    ];
    for (let i = 0; i < 6; i++) {      // kubbe dilim dikişleri
      const a = i * PI / 3;
      k.push(p(B.simit(1, 0.018, PI / 2), KIRMIZI_KOYU, 0, 0, 0, 0, a + PI2, 0, 0.337, 0.292, 0.337));
    }
    // Kavisli siperlik: önden yana doğru aşağı kıvrılan dilimler
    for (let i = -3; i <= 3; i++) {
      const u = i / 3, kavis = (1 - u * u) * 0.03;
      k.push(
        p(B.yKutu(0.1, 0.026, 0.26 - Math.abs(u) * 0.07, 0.012), KIRMIZI, u * 0.2, 0.0 + kavis, -0.38 + Math.abs(u) * 0.075, -0.08, -u * 0.32, -u * 0.32),
        p(B.yKutu(0.098, 0.01, 0.255 - Math.abs(u) * 0.07, 0.004), KIRMIZI_KOYU, u * 0.2, -0.014 + kavis, -0.378 + Math.abs(u) * 0.075, -0.08, -u * 0.32, -u * 0.32)
      );
    }
    B.kepEkle(B.ag(k, kep));
    // Ön arma: beyaz daire + sarı beş köşeli yıldız (şapkayla birlikte çıkar)
    const ay = 0.16, az = -0.272, ax = 0.7;      // kubbe önünde, yüzeye yatık
    const arma = B.grup(kep, 0, ay, az); arma.rotation.x = ax;
    const ar = [p(kure(16), BEYAZ, 0, 0, 0, 0, 0, 0, 0.085, 0.085, 0.02)];
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * PI * 2 - PI2;
      ar.push(p(koni(6), YILDIZ, Math.cos(a) * 0.03, -Math.sin(a) * 0.03, -0.016, 0, 0, -a - PI2, 0.024, 0.062, 0.012));
    }
    ar.push(p(kure(8), YILDIZ, 0, 0, -0.016, 0, 0, 0, 0.032, 0.032, 0.012));
    B.kepEkle(B.ag(ar, arma, B.M.goz));
  },

  ekle(B) {
    const { p, kure, sil, simit, yKutu, kapsul, govde, K } = B;
    // Kot tulum: bel bölgesi, göğüs önü ve arka parçası, askılar, göğüs cebi, kontrast dikişler
    const t = [
      p(B.lathe([[0.19, -0.1], [0.236, -0.035], [0.25, 0.05], [0.252, 0.18], [0.238, 0.265], [0.2, 0.29]], 28), TULUM, 0, 0, 0, 0, 0, 0, 1, 1, 0.78),   // tulumun bel/kalça kısmı (düz yanlı)
      p(yKutu(0.27, 0.215, 0.034, 0.03), TULUM, 0, 0.325, -0.188, 0.1, 0, 0),       // göğüs önü
      p(yKutu(0.25, 0.2, 0.034, 0.03), TULUM, 0, 0.33, 0.186, -0.1, 0, 0),          // arka parça
      p(yKutu(0.15, 0.105, 0.02, 0.012), TULUM_KOYU, 0, 0.32, -0.207, 0.1, 0, 0),   // göğüs cebi
      p(yKutu(0.155, 0.022, 0.024, 0.008), TULUM, 0, 0.365, -0.21, 0.1, 0, 0),      // cep ağzı
      p(yKutu(0.022, 0.03, 0.012, 0.004), KIRMIZI, -0.058, 0.33, -0.219, 0.1, 0, 0) // küçük kırmızı etiket
    ];
    for (const k of [-1, 1]) {
      // Omuzdan önden arkaya geçen askı (yay)
      t.push(p(simit(1, 0.07, PI), TULUM, k * 0.118, 0.415, 0, 0, PI2, 0, 0.182, 0.162, 0.43));
    }
    for (let i = -3; i <= 3; i++) t.push(p(kapsul(0.0035, 0.02), DIKIS, i * 0.034, 0.235, -0.2, 0, 0, PI2));      // göğüs önü alt dikişi
    for (let i = 0; i < 3; i++) for (const k of [-1, 1]) t.push(p(kapsul(0.0035, 0.018), DIKIS, k * 0.122, 0.27 + i * 0.04, -0.199 - i * 0.003));
    B.ag(t, govde);
    // Pirinç tulum düğmeleri (askı uçlarında) ve cep perçinleri
    const d = [];
    for (const k of [-1, 1]) d.push(
      p(sil(14), 0, k * 0.105, 0.41, -0.205, PI2 - 0.1, 0, 0, 0.03, 0.02, 0.03),
      p(simit(0.026, 0.005), 0, k * 0.105, 0.41, -0.216, -0.1, 0, 0),
      p(kure(8), 0, k * 0.078, 0.36, -0.222, 0, 0, 0, 0.008)
    );
    B.ag(d, govde, B.M.metal);
    // Katlanmış açık mavi paçalar
    for (const diz of [K.solDiz, K.sagDiz]) {
      B.ag([
        p(simit(0.08, 0.026), TULUM_ACIK, 0, -0.262, 0, PI2, 0, 0),
        p(simit(0.083, 0.006), DIKIS, 0, -0.238, 0, PI2, 0, 0)
      ], diz);
    }
  }
};
