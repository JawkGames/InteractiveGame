// Kerem (erkek): orta-koyu esmer ten, koyu kahve gözler; kafaya yakın, sık kıvırcık kısa siyah saç ve alnında kırmızı ter bandı.
// Sarı kolsuz basketbol forması (yanlarda mavi kenar şeritleri, göğüste turuncu top amblemi), yanları beyaz şeritli mavi şort,
// kısa beyaz çorap, beyaz-kırmızı spor ayakkabı.
const PI = Math.PI;

// Elipsoid yüzeyinde (önde) bir nokta ve o noktada dışa bakan dönüş (yassı amblem parçaları için)
function yuzey(cx, cy, cz, a, b, c, x, y) {
  const z = cz - c * Math.sqrt(Math.max(0, 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2));
  let nx = (x - cx) / (a * a), ny = (y - cy) / (b * b), nz = (z - cz) / (c * c);
  const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
  return { x, y, z, rx: Math.atan2(ny, -nz), ry: -Math.asin(nx) };
}

export default {
  id: "kerem", ad: "Kerem", cinsiyet: "erkek",
  ust: "tisort", kolsuz: true, alt: "sort",
  renk: {
    ten: 0xa86c45, tenGolge: 0x87512f, yanak: 0xc4705a, dudak: 0x8a3a30, agizIc: 0x5e1c24,
    goz: 0x3b2314, kirpik: 0x1a110c, kas: 0x1c130e,
    sac: 0x1e1814, sacAcik: 0x2e2620, sacKoyu: 0x120e0b,
    ust: 0xffc62e, ust2: 0x1f5fc4, yaka: 0x1f5fc4, alt: 0x2463d1, kemer: 0x1a4aa8,
    corap: 0xffffff, ayakkabi: 0xf5f5f5, taban: 0xd92a2a, bagcik: 0xd92a2a,
    bant: 0xe02a2a, bantKoyu: 0xb51e1e, top: 0xf07a22, topCizgi: 0x3a2014
  },
  sac(B) {
    const { p, kure, lathe, R, bas } = B;
    // Kafaya oturan saç kabuğu: önde saç çizgisi bandın altında kalır (alın açık), ensede y ≈ -0.1'de biter
    const cx = 0, cy = 0.09, cz = 0.05, a = 0.316, b = 0.29, c = 0.3;
    const s = [p(kure(24), R.sac, cx, cy, cz, 0, 0, 0, a, b, c)];
    const bantY = z => 0.178 + 0.2 * (z - 0.03);            // bandın her z'deki yüksekliği
    // Sık kıvırcık doku: kabuğa serpilmiş küçük kürecikler (bant çizgisini açık bırakır)
    const N = 260;
    let say = 0;
    for (let i = 0; i < N && say < 132; i++) {
      const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), f = i * 2.39996;
      const ux = r * Math.cos(f), uz = r * Math.sin(f);
      const wx = cx + a * ux, wy = cy + b * y, wz = cz + c * uz;
      if (Math.abs(wy - bantY(wz)) < 0.038) continue;      // bandın üstü
      if (wz < -0.08 && wy < bantY(wz)) continue;          // alında bandın altı açık
      if (Math.abs(wx) > 0.22 && wy < 0.07 && wz < 0.12) continue;   // kulak üstü
      if (wy < -0.09) continue;                            // ense sınırı
      const k = 1.0 + (i % 3) * 0.01, rr = 0.026 + (i % 4) * 0.003;
      s.push(p(kure(8), i % 5 === 0 ? R.sacAcik : i % 3 === 0 ? R.sacKoyu : R.sac,
        cx + a * ux * k, cy + b * y * k, cz + c * uz * k, 0, 0, 0, rr));
      say++;
    }
    B.ag(s, bas);
    // Kırmızı ter bandı: alnı saran yumuşak kumaş halka, ortasında ince koyu şerit
    const bant = lathe([[0.3, -0.032], [0.314, -0.028], [0.322, 0], [0.314, 0.028], [0.3, 0.032]], 32);
    const serit = lathe([[0.3235, -0.006], [0.3245, 0], [0.3235, 0.006]], 32);
    B.ag([p(bant, R.bant, 0, 0.178, 0.03, -0.2, 0, 0, 1, 1, 0.985), p(serit, R.bantKoyu, 0, 0.178, 0.03, -0.2, 0, 0, 1, 1, 0.985)], bas, B.M.kumas);
  },
  ekle(B) {
    const { p, kure, simit, kapsul, R, govde, K } = B;
    const g = [];
    // Yan kenar şeritleri (göğüs elipsoidinin XY kesiti bir çember: r 0.255)
    for (const k of [-1, 1]) {
      const bas_ = k > 0 ? -0.95 : PI - 0.95;
      g.push(p(simit(0.258, 0.011, 1.9, 24), R.ust2, 0, 0.31, 0, 0, 0, bas_, 1, 1, 2.6));
      g.push(p(simit(0.2585, 0.006, 1.9, 24), 0xffffff, 0, 0.31, 0, 0, 0, bas_, 1, 1, 0.9));
    }
    // Göğüste basketbol topu amblemi
    const q = yuzey(0, 0.31, 0, 0.255, 0.255, 0.185, 0, 0.35);
    const amb = B.grup(govde, q.x, q.y, q.z - 0.004);
    amb.rotation.set(q.rx, q.ry, 0);
    B.ag([
      p(kure(16), R.top, 0, 0, 0, 0, 0, 0, 0.062, 0.062, 0.012),
      p(kapsul(0.0045, 0.11), R.topCizgi, 0, 0, -0.011),                       // dikey çizgi
      p(kapsul(0.0045, 0.11), R.topCizgi, 0, 0, -0.011, 0, 0, PI / 2),         // yatay çizgi
      p(simit(0.05, 0.0045, PI * 0.7, 14), R.topCizgi, -0.068, 0, -0.011, 0, 0, -PI * 0.35),  // yan kavisler
      p(simit(0.05, 0.0045, PI * 0.7, 14), R.topCizgi, 0.068, 0, -0.011, 0, 0, PI * 0.65)
    ], amb, B.M.dokuma);
    // Forma şortun üstüne sarkar: beli saran sarı etek kısmı ve mavi alt kenar şeridi
    g.push(p(B.lathe([[0.25, 0.015], [0.258, 0.03], [0.262, 0.1], [0.258, 0.17], [0.248, 0.23], [0.236, 0.27]], 28), R.ust, 0, 0, 0, 0, 0, 0, 1, 1, 0.8));
    g.push(p(simit(0.253, 0.013, PI * 2, 28), R.ust2, 0, 0.022, 0, PI / 2, 0, 0, 1, 0.8, 1));
    B.ag(g, govde);
    // Kolsuz: omuz yuvarlağının dış yarısı çıplak omuz (ten), içte forma askısı kalır; askı kenarında mavi şerit
    for (const [omuz, k] of [[K.solOmuz, -1], [K.sagOmuz, 1]]) {
      B.ag([p(kure(16), R.ten, k * 0.03, -0.035, 0, 0, 0, 0, 0.1, 0.1, 0.1)], omuz, B.M.ten);
      B.ag([p(simit(0.1, 0.011, PI * 2, 20), R.ust2, k * 0.015, -0.03, 0, 0, PI / 2, 0)], omuz);
    }
    // Şortun yanlarında beyaz şerit
    for (const [ust, k] of [[K.solKalca, -1], [K.sagKalca, 1]]) B.ag([
      p(kapsul(0.012, 0.15), 0xffffff, k * 0.092, -0.075, 0),
      p(simit(0.093, 0.009, PI * 2, 18), 0xffffff, 0, -0.165, 0, PI / 2, 0, 0)
    ], ust);
    // Ayakkabıda kırmızı topuk parçası ve yan şerit, kısa beyaz çorap
    for (const [diz, k] of [[K.solDiz, -1], [K.sagDiz, 1]]) B.ag([
      p(kure(10), R.taban, 0, -0.355, 0.075, 0, 0, 0, 0.045, 0.03, 0.025),
      p(kure(10), R.taban, k * 0.075, -0.372, -0.05, 0.25, 0, 0, 0.008, 0.02, 0.075),      // yan şerit
      p(B.simit(0.071, 0.014, PI * 2, 16), R.corap, 0, -0.29, 0.01, PI / 2, 0, 0)            // kısa çorap kıvrımı
    ], diz, B.M.goz);
  }
};
