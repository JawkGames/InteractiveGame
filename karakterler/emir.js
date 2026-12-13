// Havuç — açık tenli, çilli, yeşil gözlü erkek çocuk. Kızıl-turuncu kıvırcık saç (kürecik bukleler),
// arkaya ters takılmış yeşil beyzbol şapkası (siperlik arkada), beyaz-mavi yatay çizgili tişört, kahverengi şort, kırmızı ayakkabı.
const PI = Math.PI;

// Şapkanın ekseni: merkez (kafaya göre) ve öne doğru yükselen eğim (rx)
const KC = [0, 0.135, 0.04], KRX = 0.3;
const kepNokta = (x, y, z) => {
  const c = Math.cos(KRX), s = Math.sin(KRX);
  return [KC[0] + x, KC[1] + y * c - z * s, KC[2] + y * s + z * c];
};
// Kafaya göre bir noktanın şapka çerçevesindeki yüksekliği (şapkanın altında mı?)
const kepYerel = (x, y, z) => {
  const c = Math.cos(KRX), s = Math.sin(KRX), dy = y - KC[1], dz = z - KC[2];
  return [x - KC[0], dy * c + dz * s, -dy * s + dz * c];
};

export default {
  id: "emir", ad: "Havuç", cinsiyet: "erkek",
  ust: "tisort", alt: "sort", cil: true,
  renk: {
    ten: 0xfbdcc6, tenGolge: 0xeeb79a, yanak: 0xff9d93, dudak: 0xc04a40, cil: 0xcf7f55,
    goz: 0x3e8c3f, kirpik: 0x4a2414, kas: 0xa8481f,
    sac: 0xd7642a, sacAcik: 0xee8a44, sacKoyu: 0xa9431b,
    ust: 0xf8f9fc, ust2: 0x2f6fd6, yaka: 0x2f6fd6,
    alt: 0x8a5a36, kemer: 0x5e3b22,
    corap: 0xffffff, ayakkabi: 0xe3352f, taban: 0xffffff, bagcik: 0xffffff
  },
  sac(B) {
    const { p, kure, R, bas } = B;
    const renkler = [R.sac, R.sacAcik, R.sac, R.sacKoyu];
    const s = [p(kure(20), R.sac, 0, 0.06, 0.04, 0, 0, 0, 0.31, 0.29, 0.3)];      // buklelerin altındaki dolgu
    // Kafayı saran kürecik bukleler (altın açı dağılımı); yüz ve kulak açıkta kalır
    const N = 150, ga = PI * (3 - Math.sqrt(5));
    let say = 0;
    for (let i = 0; i < N; i++) {
      const yy = 1 - (i + 0.5) / N * 2, rr = Math.sqrt(1 - yy * yy), a = i * ga;
      const dx = Math.cos(a) * rr, dz = Math.sin(a) * rr;
      let x = dx * 0.315, y = 0.06 + yy * 0.3, z = 0.04 + dz * 0.31;
      if (y < -0.2) continue;                                        // ense altı
      if (z < 0.02 && y < 0.15) continue;                            // yüz
      if (Math.abs(x) > 0.2 && y < 0.03 && z < 0.12) continue;       // kulak
      if (y < -0.08 && z < 0.15) continue;                           // çene yanları
      const [lx, ly, lz] = kepYerel(x, y, z);
      if (ly > 0.02) {                       // şapkanın altında: kubbenin içine çekilir (şapka çıkınca da saç görünsün)
        const k = 0.8; const w = kepNokta(lx * k, ly * k, lz * k); x = w[0]; y = w[1]; z = w[2];
      }
      const r = 0.047 + ((i * 7) % 5) * 0.0035;
      s.push(p(kure(10), renkler[say++ % 4], x, y, z, 0, 0, 0, r));
    }
    // Alnın üstünde şapka kenarından taşan bukle sırası (alt uçları kaşın üstünde, y ≥ 0.13)
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.062, y = 0.19 - Math.abs(i) * 0.01;
      const z = -0.285 * Math.sqrt(Math.max(0.05, 1 - (x / 0.3) ** 2 - (y / 0.305) ** 2)) - 0.02;
      s.push(p(kure(10), renkler[(i + 4) % 4], x, y, z, 0, 0, 0, 0.05, 0.048, 0.042));
    }
    // Şakaklarda kulağın önüne doğru kıvrılan iki küçük bukle
    for (const k of [-1, 1]) s.push(p(kure(10), R.sacAcik, k * 0.255, 0.1, -0.12, 0, 0, 0, 0.05));
    // Şapkanın arka açıklığından (önde) fışkıran bukleler
    for (const [x, y, z] of [[-0.03, 0.03, -0.31], [0.03, 0.035, -0.31], [0, 0.075, -0.3]]) {
      const w = kepNokta(x, y, z);
      s.push(p(kure(10), R.sacAcik, w[0], w[1], w[2], 0, 0, 0, 0.042));
    }
    B.ag(s, bas);
  },
  ekle(B) {
    const { p, kure, simit, yarimKure, kapsul, R, bas, govde, K } = B;
    // ---- Arkaya ters takılmış yeşil beyzbol şapkası ----
    const yesil = 0x2f9d52, koyu = 0x1f7a3c;
    const kep = [
      p(yarimKure(22), yesil, KC[0], KC[1], KC[2], KRX, 0, 0, 0.33, 0.255, 0.33),            // kubbe
      p(simit(1, 0.05), koyu, KC[0], KC[1], KC[2], PI / 2 + KRX, 0, 0, 0.332, 0.332, 0.45)      // alt kenar bandı
    ];
    const t = kepNokta(0, 0.255, 0);
    kep.push(p(kure(10), koyu, t[0], t[1], t[2], KRX, 0, 0, 0.032, 0.018, 0.032));            // tepe düğmesi
    for (let k = 0; k < 6; k++)                                                               // dilim dikiş hatları (kubbe boyunca yaylar)
      kep.push(p(simit(1, 0.014, PI / 2), koyu, KC[0], KC[1], KC[2], KRX, k * PI / 3, 0, 0.333, 0.258, 0.333));
    const v = kepNokta(0, -0.012, 0.36);                                                       // siperlik (arkada)
    kep.push(p(kure(18), yesil, v[0], v[1], v[2], KRX + 0.12, 0, 0, 0.235, 0.022, 0.17));
    const v2 = kepNokta(0, -0.024, 0.36);
    kep.push(p(kure(16), koyu, v2[0], v2[1], v2[2], KRX + 0.12, 0, 0, 0.225, 0.014, 0.16));   // siperlik altı
    const a = kepNokta(0, 0.03, -0.325);                                                       // öndeki ayar kayışı kemeri
    kep.push(p(simit(0.07, 0.013, PI), koyu, a[0], a[1], a[2], KRX - 0.25, 0, 0, 1, 1, 1));
    B.kepEkle(B.ag(kep, bas));

    // ---- Tişörtte mavi yatay çizgiler (gövdeyi saran şeritler) ----
    const yariCap = y => {        // göğüs ve omuz elipsoidlerinin o yükseklikteki yarıçapı
      const g = Math.max(0, 1 - ((y - 0.31) / 0.255) ** 2), o = Math.max(0, 1 - ((y - 0.455) / 0.115) ** 2);
      const e = y < 0.24 ? 0.268 - Math.max(0, y - 0.11) * 0.24 : 0;      // tişört eteği
      return [Math.max(0.255 * Math.sqrt(g), 0.275 * Math.sqrt(o), e), Math.max(0.185 * Math.sqrt(g), 0.175 * Math.sqrt(o), e)];
    };
    const cz = [p(B.lathe([[0.27, 0.03], [0.268, 0.11], [0.256, 0.18], [0.236, 0.24]]), R.ust, 0, 0, 0)];   // tişört eteği şortun üstüne biner
    for (const y of [0.055, 0.13, 0.205, 0.28, 0.355, 0.43]) {
      const [rx, rz] = yariCap(y);
      cz.push(p(simit(1, 0.07), R.ust2, 0, y, 0, PI / 2, 0, 0, rx + 0.003, rz + 0.003, 0.3));
    }
    B.ag(cz, govde);
    // Kollarda birer çizgi
    for (const omuz of [K.solOmuz, K.sagOmuz]) B.ag([p(simit(0.074, 0.013), R.ust2, 0, -0.095, 0, PI / 2, 0, 0)], omuz);
  }
};
