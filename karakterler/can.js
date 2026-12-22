// Haylaz — hafif çekik koyu gözlü, yukarı ve yana savrulan sivri siyah saçlı oğlan;
// kırmızı kapüşonlu sweatshirt (beyaz ipler, kanguru cep), koyu lacivert kot, siyah-beyaz spor ayakkabı.
export default {
  id: "can", ad: "Haylaz", cinsiyet: "erkek",
  ust: "kapusonlu", alt: "pantolon", kumas: { ust: "triko", alt: "kot" }, kemersiz: true,
  renk: {
    ten: 0xeebc92, tenGolge: 0xcf8f66, yanak: 0xe07a62, dudak: 0xb95f50, goz: 0x3a2314, kirpik: 0x120d0b, kas: 0x171210,
    sac: 0x17151a, sacAcik: 0x35313a, sacKoyu: 0x0b0a0d,
    ust: 0xc4272a, ust2: 0x9c1b1f, yaka: 0xf4f1ea, alt: 0x2b416b, paca: 0x5f7ba6, corap: 0xf4f1ea, ayakkabi: 0x202227, bagcik: 0xf4f1ea
  },
  sac(B) {
    const { R, dok, kar } = B, h = B.yeniAg(), ren = r => r() < 0.28 ? R.sacAcik : R.sac;
    B.sacTaban(h, { renk: R.sacKoyu, kat: 0.014 });
    // tepede kökten kalkıp yana savrulan dikenler (önden arkaya sıralar)
    for (const [e0, e1, n, b, kk] of [[0.70, 0.86, 13, 0.20, 1.6], [0.90, 1.08, 13, 0.235, 1.9], [1.12, 1.30, 11, 0.235, 2.2]]) dok(h, { n, az: [-1.25, 1.25], el: [e0, e1], tohum: 3 + e0 * 10, ayar: (u, az, r) => ({ yon: [0.75 + r() * 0.3, 0.55, -0.55 + 0.3 * Math.abs(az)], serbest: false, boy: b + r() * 0.05, kat: 0.03, kalk: kk, yer: 0.55, en: 0.094, kal: 0.034, uc: 0.03, incel: 1.1, adim: 10, dilim: 4, renk: ren(r), renkUc: R.sacAcik }) });
    dok(h, { n: 26, az: [1.4, 4.9], el: [0.70, 1.35], tohum: 9, ayar: (u, az, r) => ({ yon: [0.55 * Math.sin(az) + 0.35, 0.25, -0.75 * Math.cos(az)], boy: 0.18 + r() * 0.06, kat: 0.03, kalk: 1.3, yer: 0.7, en: 0.074, kal: 0.024, uc: 0.04, incel: 1.1, renk: ren(r) }) });
    // alın perçemi: kısa, yana taranmış
    dok(h, { n: 13, az: [-0.80, 0.82], el: a => B.sacCizgi(a) + 0.05, tohum: 15, ayar: (u, az, r) => ({ yon: [1, 0.10 - r() * 0.45, -0.4], boy: 0.13 + r() * 0.04, kat: 0.026, kalk: 1.0, yer: 0.9, en: 0.050, kal: 0.016, uc: 0.04, renk: ren(r) }) });
    // yanlar ve ense: kısa kesim, kafaya yatık
    for (const s of [-1, 1]) for (const [e0, b] of [[0.42, 0.15], [0.14, 0.11]]) dok(h, { n: 11, az: [s * 0.98, s * 2.0], el: a => Math.max(B.sacCizgi(a) + 0.12, e0) , tohum: 21 + s + e0 * 10, ayar: (u, az, r) => ({ yon: [0, -1, 0.75], boy: b + r() * 0.03, kat: 0.016, yer: 0.6, en: 0.048, kal: 0.010, uc: 0.1, renk: ren(r) }) });
    for (const [e0, b] of [[0.55, 0.22], [0.15, 0.18], [-0.25, 0.15], [-0.58, 0.11]]) dok(h, { n: 17, az: [1.95, 4.33], el: [e0, e0 + 0.12], tohum: 31 + e0 * 10, ayar: (u, az, r) => ({ yon: [(r() - 0.5) * 0.5, -1, 0.1], boy: b, kat: 0.018, en: 0.060, kal: 0.013, uc: 0.08, renk: ren(r) }) });
    B.sacAg(h);
  },
  ekle(B) {
    const h = B.yeniAg(), { V3, PI } = B, R = B.R;
    // kanguru cep + ip delikleri + kapüşon ipleri
    B.agEkle(h, B.yama({ x0: -0.128, x1: 0.128, y0: 0.030, y1: 0.165, d: 0.004, kal: 0.009, r: 0.012, renk: 0xb92326, tur: "triko", ek: B.bol + 0.017, dikis: 0x8e191c, bic: (u, v) => 1 - 0.30 * v * v }));
    for (const s of [-1, 1]) { const q = [[0.046, 0.535], [0.050, 0.50], [0.049, 0.44], [0.055, 0.385], [0.052, 0.335]].map(([x, y]) => { const g = B.govYuzey(s * x, y, 0.010); return { x: g.x, y: g.y, z: g.z, n: g.n }; }); B.agEkle(h, B.serit(q, 0.0095, 0.0095, 0xf6f3ec, "orgu", true)); }
    // kapüşon: ense arkasında katlanan kumaş, yakayı saran kalın kenar
    B.agEkle(h, B.boru({ kesit: [[0.622, 0, 0.034, 0.108, 0.092, 0.112], [0.606, 0, 0.040, 0.142, 0.118, 0.168], [0.570, 0, 0.048, 0.172, 0.142, 0.196], [0.520, 0, 0.054, 0.188, 0.146, 0.204], [0.465, 0, 0.060, 0.176, 0.12, 0.186], [0.42, 0, 0.066, 0.12, 0.07, 0.13], [0.40, 0, 0.07, 0.02, 0.02, 0.05]], seg: B.adet(44, 34, 22), hal: B.adet(22, 17, 11), renk: R.ust, tur: "triko", kivrim: (a, t, y) => -0.052 * B.can(a > PI ? a - 2 * PI : a, 0.55) * B.yum(0.0, 0.5, t) + 0.006 * Math.sin(5 * a + y * 40) * B.yum(0.1, 0.4, t) }));
    B.agEkle(h, B.boru({ kesit: [[0.560, 0, 0.034, 0.088, 0.076, 0.094], [0.612, 0, 0.034, 0.098, 0.084, 0.104], [0.626, 0, 0.034, 0.108, 0.092, 0.114]], seg: B.adet(36, 28, 18), hal: 8, renk: R.ust2, tur: "triko" }));
    B.hamAg(h, B.govde);
    B.ag([-1, 1].map(s => { const g = B.govYuzey(s * 0.046, 0.528, 0.012); return B.p(B.simit(0.0075, 0.0028), 0xd8d8d8, g.x, g.y, g.z, -g.rx, 0, 0); }), B.govde, B.M.goz);
  }
};
