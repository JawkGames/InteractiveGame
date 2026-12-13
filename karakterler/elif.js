// Karamel — 7-8 yaşlarında, açık buğday tenli, ela gözlü kız. Omuzlarının altına inen dalgalı koyu kahve saçı,
// sarı saç bandı ve beyaz çiçek baskılı sarı-turuncu yazlık elbisesiyle tanınır. Sarı ayakkabı, beyaz çorap.
// Sadece B yapım setiyle çizilir (bkz. karakterler/STIL.md).
export default {
  id: "elif", ad: "Karamel", cinsiyet: "kiz",
  ust: "elbise",
  renk: {
    ten: 0xeec29a, tenGolge: 0xd6a07a, yanak: 0xf59a88, dudak: 0xc04a44,
    goz: 0x7b5a2c, kirpik: 0x2a1a12, kas: 0x3b2316,
    sac: 0x4a2a18, sacAcik: 0x5f3820, sacKoyu: 0x321b0e,
    ust: 0xffaa2b, ust2: 0xffffff, yaka: 0xffffff, etekSus: 0xffffff,
    corap: 0xffffff, ayakkabi: 0xffcc2e, taban: 0xffffff, bagcik: 0xfff4d0
  },

  sac(B) {
    const { p, kure, koni, simit, R, bas, PI } = B;
    // saç kabuğunun ön yüzeyi (tutamları yüzeye oturtmak için)
    const zs = (x, y) => 0.035 - 0.31 * Math.sqrt(Math.max(0, 1 - (x / 0.32) ** 2 - ((y - 0.07) / 0.3) ** 2));
    const renkler = [R.sac, R.sacAcik, R.sacKoyu];
    const s = [p(B.yarimKure(24), R.sac, 0, 0.07, 0.035, 0.33, 0, 0, 0.32, 0.3, 0.31)];   // eğik kesik kabuk: önde saç çizgisi, arkada ense

    // tepe kabarıklığı (bandın arkasında)
    for (let i = -2; i <= 2; i++) s.push(p(kure(12), i % 2 ? R.sacAcik : R.sac, i * 0.1, 0.29 - Math.abs(i) * 0.045, 0.17, 0.3, 0, i * 0.3, 0.12, 0.08, 0.13));
    // alın üstü kabarık ön kısım (bandın önünde)
    s.push(p(kure(16), R.sac, 0.02, 0.255, -0.15, -0.6, 0, 0, 0.24, 0.075, 0.11));

    // yandan ayrılmış, alnın üstünde yana süpürülen perçem (alt ucu kaşların üstünde, y ≥ 0.15)
    const perc = [[-0.2, 0.21, -0.9], [-0.12, 0.225, -0.75], [-0.03, 0.215, -0.55], [0.06, 0.2, -0.4], [0.15, 0.19, -0.3], [0.22, 0.17, -0.15]];
    perc.forEach(([x, y, rz], i) => s.push(p(kure(14), i % 2 ? R.sacAcik : R.sac, x, y + 0.01, zs(x, y) - 0.022, -0.35, 0, rz, 0.11, 0.058, 0.045)));
    s.push(p(kure(12), R.sacKoyu, -0.14, 0.275, zs(-0.14, 0.275) - 0.008, -0.5, 0, 0.35, 0.07, 0.016, 0.03));   // saç ayrımı

    // yüzü çerçeveleyen yan tutamlar: şakaktan omuz önüne S biçiminde dalgalanarak iner
    for (const k of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const t = j / 5, w = j % 2 ? 1 : -1;
        const x = k * (0.27 - t * 0.03 + w * 0.016), y = 0.06 - j * 0.11;
        const z = -0.05 - t * 0.08 + (j < 2 ? 0.02 : 0);
        s.push(p(kure(14), R.sacAcik, x, y, z, 0.15, 0, k * w * 0.2, 0.072 - t * 0.012, 0.12, 0.058));
      }
      s.push(p(kure(12), R.sacAcik, k * 0.25, -0.6, -0.13, 0, 0, k * 0.35, 0.04, 0.065, 0.035));   // kıvrık uç
      // kulak arkasından inen ikinci katman (daha koyu)
      for (let j = 0; j < 5; j++) {
        const w = j % 2 ? 1 : -1;
        s.push(p(kure(14), R.sac, k * (0.305 + w * 0.015), 0.0 - j * 0.105, 0.07 + j * 0.012, 0, 0, -k * w * 0.2, 0.08, 0.12, 0.085));
      }
    }
    B.ag(s, bas);

    // sarı saç bandı (kulaktan kulağa, tepenin biraz önünden)
    B.ag([
      p(simit(0.335, 0.027, PI, 28), 0xffc21f, 0, 0.06, 0.03, 0.12, 0, 0, 1.0, 1.0, 1)
          ], bas, B.M.goz);

    // arkadaki uzun dalgalı saç kütlesi (sallanır)
    const g = B.orguEkle(B.grup(bas, 0, -0.04, 0.17));
    const a = [p(kure(18), R.sac, 0, -0.08, 0, 0, 0, 0, 0.3, 0.22, 0.13)];
    const sutun = [R.sac, R.sacKoyu, R.sacAcik, R.sac, R.sacKoyu, R.sacAcik];
    for (let r = 0; r < 4; r++) {
      const n = 6, gen = 0.28 - r * 0.014;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) * 2 - 1, w = (r + i) % 2 ? 1 : -1;
        const x = u * gen + w * 0.014;
        const y = -0.14 - r * 0.115;
        const z = 0.02 + r * 0.015 + (1 - u * u) * 0.04;
        a.push(p(kure(12), sutun[i], x, y, z, 0.15, 0, u * 0.2 + w * 0.18, 0.074, 0.13, 0.06));
      }
    }
    for (let i = 0; i < 6; i++) {        // yuvarlak dalgalı uçlar
      const u = i / 5 * 2 - 1, w = i % 2 ? 1 : -1;
      a.push(p(kure(10), sutun[i], u * 0.225 + w * 0.02, -0.6 - (1 - u * u) * 0.025, 0.09, 0.15, 0, u * 0.3 - w * 0.4, 0.045, 0.07, 0.04));
    }
    B.ag(a, g);
  },

  ekle(B) {
    const { p, kure, simit, R, govde, PI } = B;
    // küçük beyaz çiçek: 5 yaprak + turuncu göbek; θ: gövde etrafındaki açı (0 = tam ön)
    const c = [];
    const cicek = (x, y, z, th, rx, o) => {
      const cs = Math.cos(th), sn = Math.sin(th);
      for (let k = 0; k < 5; k++) {
        const a = k * 2 * PI / 5 + 0.3, dx = Math.cos(a) * o, dy = Math.sin(a) * o;
        c.push(p(kure(8), 0xffffff, x + dx * cs, y + dy, z + dx * sn, rx, -th, a, o * 0.95, o * 0.62, o * 0.35));
      }
      c.push(p(kure(8), 0xff7a1a, x, y, z - 0.004 * cs, rx, -th, 0, o * 0.55, o * 0.55, o * 0.4));
    };
    // göğüs önü (elips yüzeyi)
    const gz = (x, y) => -0.185 * Math.sqrt(Math.max(0, 1 - (x / 0.255) ** 2 - ((y - 0.31) / 0.255) ** 2)) - 0.006;
    for (const [x, y] of [[-0.12, 0.36], [0.1, 0.27], [0.03, 0.43], [-0.05, 0.2]]) cicek(x, y, gz(x, y), Math.asin(x / 0.26) * 0.8, 0, 0.018);
    // etek (lathe yüzeyi): yükseklikte yarıçap
    const er = y => y < -0.15 ? 0.35 + (-0.15 - y) * 0.2 : y < -0.05 ? 0.31 + (-0.05 - y) * 0.4 : 0.265 + (0.05 - y) * 0.45;
    const yerler = [[-0.55, -0.12], [0.05, -0.11], [0.62, -0.13], [-0.27, 0.01], [0.35, 0.02], [-1.0, 0.0], [1.0, -0.03]];
    for (const [th, y] of yerler) {
      const r = er(y) + 0.008;
      cicek(Math.sin(th) * r, y, -Math.cos(th) * r, th, 0.3, 0.021);
    }
    B.ag(c, govde);
    // etek ucunda ikinci ince beyaz şerit
    B.ag([p(simit(0.347, 0.009, PI * 2, 30), 0xffffff, 0, -0.135, 0, PI / 2, 0, 0, 1, 1, 1)], govde);
    // bileğin üstüne çıkan beyaz çoraplar, kıvrık ağızlı
    for (const diz of [B.K.solDiz, B.K.sagDiz]) B.ag([
      p(B.sil(14), R.corap, 0, -0.27, 0, 0, 0, 0, 0.074, 0.11, 0.074),
      p(simit(0.074, 0.014, PI * 2, 16), R.corap, 0, -0.215, 0, PI / 2, 0, 0)
    ], diz);
  }
};
