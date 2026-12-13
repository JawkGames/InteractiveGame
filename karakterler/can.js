// Haylaz — 7-8 yaşlarında, açık tenli, koyu kahve gözlü erkek çocuk. Tepede hafif dikleştirilmiş kısa siyah saçı
// (sivri tutamlar, kısa yanlar), kanguru cepli ve beyaz kapüşon ipli kırmızı sweatshirt'ü, koyu mavi kotu
// ve siyah-beyaz spor ayakkabısıyla tanınır. Sadece B yapım setiyle çizilir (bkz. karakterler/STIL.md).
export default {
  id: "can", ad: "Haylaz", cinsiyet: "erkek",
  ust: "kapusonlu", alt: "pantolon",
  renk: {
    ten: 0xf7d2b4, tenGolge: 0xe5ae8c, yanak: 0xffa08f, dudak: 0xc04840,
    goz: 0x3b2414, kirpik: 0x1c1410, kas: 0x1e1814,
    sac: 0x1d1917, sacAcik: 0x332d29, sacKoyu: 0x0f0c0b,
    ust: 0xd8302c, ust2: 0xb92623, yaka: 0xb92623, kemer: 0xb92623,
    alt: 0x2f4a7c, corap: 0xffffff, ayakkabi: 0x1f2125, taban: 0xffffff, bagcik: 0xffffff
  },

  sac(B) {
    const { p, kure, koni, R, bas } = B;
    // saç kabuğunun yüzeyi (tutamları oturtmak için)
    const sx = 0.31, sy = 0.29, sz = 0.3, cy = 0.07, cz = 0.03;
    const ust = (x, z) => cy + sy * Math.sqrt(Math.max(0, 1 - (x / sx) ** 2 - ((z - cz) / sz) ** 2));
    const s = [
      p(B.yarimKure(24), R.sac, 0, cy, cz, 0.33, 0, 0, sx, sy, sz),   // kısa, başa oturan kabuk (eğik kesik: önde saç çizgisi, arkada ense)
      p(kure(18), R.sac, 0, 0.27, 0.0, -0.15, 0, 0, 0.22, 0.09, 0.22),     // tepe hacmi
      p(kure(18), R.sac, 0, -0.02, 0.11, 0.35, 0, 0, 0.255, 0.16, 0.2)      // ense ve arka (kısa kesim)
    ];
    // tepede sivri, hafif öne ve dışa yatık tutamlar
    const tut = [
      // [x, z, boy, öneYatma, dışaYatma]
      [-0.12, -0.17, 0.12, -0.75, 0.25], [-0.04, -0.19, 0.14, -0.85, 0.05], [0.05, -0.19, 0.14, -0.8, -0.1], [0.13, -0.16, 0.12, -0.7, -0.3],
      [-0.17, -0.08, 0.11, -0.4, 0.55], [-0.07, -0.1, 0.15, -0.45, 0.2], [0.03, -0.1, 0.16, -0.5, -0.05], [0.12, -0.09, 0.14, -0.4, -0.35], [0.19, -0.06, 0.1, -0.3, -0.6],
      [-0.13, 0.02, 0.12, -0.1, 0.45], [-0.03, 0.0, 0.14, -0.15, 0.1], [0.07, 0.01, 0.13, -0.1, -0.2], [0.16, 0.03, 0.11, -0.05, -0.5],
      [-0.08, 0.12, 0.1, 0.35, 0.3], [0.04, 0.12, 0.1, 0.4, -0.1], [0.14, 0.13, 0.09, 0.4, -0.45], [-0.17, 0.1, 0.09, 0.3, 0.6]
    ];
    tut.forEach(([x, z, h, rx, rz], i) => {
      const y = ust(x, z) - 0.02;
      s.push(p(koni(10), i % 3 === 1 ? R.sacAcik : R.sac, x, y + h * 0.22, z, rx - 0.15, 0, rz * 0.8, 0.068, h * 0.8, 0.056));
    });
    // ön perçem: alnın üstünde yukarı-öne kalkık kısa uçlar (alt ucu kaşların üstünde)
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.055, y = 0.18 - Math.abs(i) * 0.008;
      const z = cz - sz * Math.sqrt(Math.max(0, 1 - (x / sx) ** 2 - ((y - cy) / sy) ** 2)) - 0.005;
      s.push(p(koni(8), i % 2 ? R.sacAcik : R.sac, x, y + 0.025, z, -0.95, 0, -i * 0.12, 0.045, 0.085, 0.032));
    }
    // kısa yanlar ve favori
    for (const k of [-1, 1]) {
      s.push(p(kure(14), R.sacKoyu, k * 0.285, 0.08, -0.05, 0, k * 0.3, 0, 0.03, 0.06, 0.035));
      s.push(p(koni(10), R.sac, k * 0.25, 0.2, -0.06, -0.3, 0, -k * 1.05, 0.055, 0.09, 0.045));     // şakakta dışa kalkık tutam
      s.push(p(koni(10), R.sacAcik, k * 0.24, 0.21, 0.07, 0.3, 0, -k * 1.0, 0.055, 0.085, 0.045));
    }
    B.ag(s, bas);
  },

  ekle(B) {
    const { p, kure, simit, kapsul, yKutu, lathe, R, govde, K, PI } = B;
    const g = [];
    // sweatshirt'ün kalçaya inen alt kısmı ve ribanalı etek bandı
    g.push(p(lathe([[0.245, 0.0], [0.265, 0.05], [0.272, 0.12], [0.26, 0.2], [0.228, 0.27]], 28), R.ust, 0, 0.0, 0, 0, 0, 0, 1, 1, 0.8));
    g.push(p(simit(0.248, 0.025, PI * 2, 28), R.ust2, 0, 0.005, 0, PI / 2, 0, 0, 1, 0.81, 1));
    // kanguru cebi
    g.push(p(yKutu(0.25, 0.12, 0.02, 0.012), 0xb32420, 0, 0.115, -0.214, -0.08, 0, 0));
    g.push(p(kapsul(0.007, 0.14), 0xe0413c, 0, 0.176, -0.222, 0, 0, PI / 2));      // cebin üst kenarı
    for (const k of [-1, 1]) g.push(p(kapsul(0.008, 0.08), 0x6e1413, k * 0.112, 0.115, -0.226, -0.08, 0, k * 0.45));    // cep ağızları
    // kapüşon ipleri (beyaz) ve uçları
    for (const k of [-1, 1]) {
      g.push(p(simit(0.011, 0.004, PI * 2, 10), 0xeeeeee, k * 0.045, 0.505, -0.163));
      g.push(p(kapsul(0.0075, 0.16), 0xffffff, k * 0.048, 0.42, -0.183, 0.15, 0, k * 0.03));
      g.push(p(kapsul(0.011, 0.02), 0xd9d9d9, k * 0.05, 0.335, -0.195, 0.15, 0, 0));
    }
    // sırtta toplanmış kapüşon
    g.push(p(kure(16), R.ust2, 0, 0.5, 0.165, 0.25, 0, 0, 0.19, 0.12, 0.08));
    g.push(p(kure(12), 0x8e1c1a, 0, 0.53, 0.12, 0.25, 0, 0, 0.12, 0.06, 0.04));      // kapüşonun iç gölgesi
    B.ag(g, govde);
    // kot paçalarında açık mavi kıvrık bant
    for (const diz of [K.solDiz, K.sagDiz]) B.ag([p(simit(0.077, 0.02, PI * 2, 16), 0x58779f, 0, -0.255, 0, PI / 2, 0, 0)], diz);
  }
};
