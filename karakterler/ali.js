// Pıtır — bal-kahve gözlü oğlan: fitilli turuncu örgü bere (ponponlu), altından taşan kıvırcık kestane saç;
// yakalı, çıtçıtlı parlak sarı yağmurluk, mavi kot, koyu yeşil spor ayakkabı.
export default {
  id: "ali", ad: "Pıtır", cinsiyet: "erkek",
  ust: "uzunKol", alt: "pantolon", yaka: "yok", bol: 0.024, kumas: { ust: "muslin", alt: "kot" }, ustBoy: 0.02, kemersiz: true,
  renk: {
    ten: 0xd7a883, tenGolge: 0xb3805a, yanak: 0xd0705c, dudak: 0xb05a4c, goz: 0x7a4c22, kirpik: 0x22150e, kas: 0x5c3a1f,
    sac: 0x74441f, sacAcik: 0xa06a38, sacKoyu: 0x4c2a12,
    ust: 0xf3c01e, ust2: 0xd9a50c, yaka: 0xd9a50c, alt: 0x365f9f, paca: 0x7f9fc9, corap: 0xe8e6dd, ayakkabi: 0x2b6242, bagcik: 0xe6efe6
  },
  sac(B) {
    const { R, dok, tel, PI, V3 } = B, h = B.yeniAg(), ren = r => [R.sac, R.sacAcik, R.sac, R.sacKoyu][Math.floor(r() * 4)];
    B.sacTaban(h, { renk: R.sacKoyu, kat: 0.014 });
    const kivir = (az, el, n, boy, t) => dok(h, { n, az, el, tohum: t, ayar: (u, a, r) => ({ yon: [Math.sin(a) * 0.6 + (r() - 0.5) * 0.8, -1, -Math.cos(a) * 0.6], boy: boy * (0.8 + r() * 0.4), kat: 0.030, kalk: 0.6, yer: 0.8, en: 0.034, kal: 0.013, uc: 0.25, bukle: [0.017, 1.2 + r() * 0.6, r() * 6], adim: B.adet(15, 12, 9), dilim: 3, renk: ren(r), renkUc: R.sacAcik }) });
    kivir([-0.92, 0.92], a => B.sacCizgi(a) + 0.0, 25, 0.135, 3); for (const s of [-1, 1]) { kivir([s * 0.98, s * 1.45], [0.15, 0.38], 11, 0.17, 6 + s); kivir([s * 1.55, s * 2.2], [0.0, 0.25], 13, 0.16, 9 + s); } for (const e of [0.0, -0.3, -0.62]) kivir([2.0, 4.28], [e, e + 0.2], 19, 0.14, 14 + e * 10);
    B.sacAg(h);
    // örgü bere: boyuna fitilli gövde + kalın katlı kenar + ponpon
    const T = 0xe46a14, g = B.grup(B.bas, 0, 0.115, 0.030); g.rotation.x = 0.27; const b = B.yeniAg(), seg = B.adet(120, 84, 48);
    B.agEkle(b, B.boru({ kesit: [[0.262, 0, 0.012, 0.004, 0.004], [0.256, 0, 0.012, 0.055, 0.058], [0.232, 0, 0.012, 0.135, 0.142], [0.185, 0, 0.010, 0.212, 0.226], [0.120, 0, 0.006, 0.268, 0.288], [0.050, 0, 0, 0.294, 0.318], [0, 0, 0, 0.297, 0.322]], seg, hal: B.adet(24, 18, 12), renk: T, tur: "orgu", kivrim: (a, t) => 0.0048 * Math.cos(30 * a) * B.yum(0.05, 0.4, t) }));
    B.agEkle(b, B.boru({ kesit: [[0.070, 0, 0, 0.296, 0.320], [0.066, 0, 0, 0.313, 0.337], [0.035, 0, 0, 0.323, 0.347], [-0.010, 0, 0, 0.322, 0.346], [-0.030, 0, 0, 0.312, 0.336], [-0.034, 0, 0, 0.292, 0.316]], seg, hal: B.adet(16, 12, 9), renk: 0xd45c0c, tur: "orgu", kivrim: a => 0.0055 * Math.cos(30 * a) })); B.kepEkle(B.hamAg(b, g));
    const m = new V3(0, 0.315, 0.014), P = B.yeniAg(), r = B.I.rast(8), n = B.adet(260, 180, 90), ga = PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, k = Math.sqrt(1 - y * y), a = i * ga, d = [Math.cos(a) * k + (r() - 0.5) * 0.3, y + (r() - 0.5) * 0.3, Math.sin(a) * k + (r() - 0.5) * 0.3]; tel(P, { kok: m.clone(), serbest: true, yon: d, boy: 0.070 + r() * 0.012, en: 0.017, kal: 0.006, uc: 0.8, dip: 0.6, yer: 0.1, adim: 4, dilim: 2, renk: r() < 0.3 ? 0xf7d9b0 : 0xf08a34, uk: r() }); } B.kepEkle(B.sacAg(P, g));
  },
  ekle(B) {
    const h = B.yeniAg(), R = B.R, { PI, can, yum } = B, tur = "muslin", ek = B.bol + 0.006;
    // yağmurluk: bele oturmayan, kalçaya kadar inen A kesim dış kat
    const t = B.katman({ y0: 0.40, y1: -0.115, ek, sekil: (y, f) => 0.004 + 0.034 * yum(0.0, 1, f) - 0.004 * (1 - f), renk: R.ust, tur, agiz: 0.007, kir: 0.0045, hal: B.adet(34, 26, 16) }); for (let i = 1; i < t.P.length; i += 3) t.P[i] -= B.KY; t.S.length = t.W.length = 0; B.agEkle(h, t);
    const A = y => ek + 0.004 + 0.034 * yum(0.40, -0.115, y);
    for (let i = 0; i < 9; i++) { const y = 0.50 - i * 0.066; B.agEkle(h, B.yama({ x0: -0.024, x1: 0.024, y0: y - 0.0345, y1: y + 0.0345, d: 0.003, kal: 0.006, r: 0.002, renk: R.ust2, tur, ek: A(y), nx: 6, ny: 5 })); }
    for (const s of [-1, 1]) { B.agEkle(h, B.yama({ x0: s * 0.132 - 0.052, x1: s * 0.132 + 0.052, y0: -0.035, y1: 0.055, d: 0.003, kal: 0.007, r: 0.014, renk: R.ust, tur, ek: A(0.01), dikis: R.ust2 })); B.agEkle(h, B.yama({ x0: s * 0.132 - 0.056, x1: s * 0.132 + 0.056, y0: 0.035, y1: 0.073, d: 0.009, kal: 0.007, r: 0.010, renk: R.ust2, tur, ek: A(0.05) }));
      B.agEkle(h, B.yakaKanat(s, { a0: 0.16, a1: 3.05, renk: R.ust2, en: (a, u) => 0.070 + 0.026 * can(u - 0.12, 0.16), kose: 14, d: 0.016, kal: 0.009, tur })); }
    // sırtta kapüşon
    B.agEkle(h, B.boru({ kesit: [[0.600, 0, 0.050, 0.115, 0.05, 0.110], [0.575, 0, 0.052, 0.160, 0.06, 0.168], [0.52, 0, 0.056, 0.178, 0.06, 0.190], [0.46, 0, 0.060, 0.162, 0.05, 0.172], [0.41, 0, 0.066, 0.10, 0.03, 0.120], [0.39, 0, 0.07, 0.01, 0.01, 0.04]], seg: B.adet(36, 28, 18), hal: B.adet(18, 14, 9), renk: R.ust, tur, kivrim: (a, t, y) => 0.006 * Math.sin(4 * a + y * 30) * yum(0.1, 0.4, t) }));
    B.hamAg(h, B.govde);
    const c = []; for (const y of [0.47, 0.36, 0.25, 0.14, 0.03, -0.075]) { const q = B.govYuzey(0, y, 0.011, false, A(y)); c.push(B.p(B.sil(18), 0xe9ebee, q.x, q.y, q.z, PI / 2 - q.rx, 0, 0, 0.0125, 0.005, 0.0125), B.p(B.sil(14), 0xaab0b8, q.x, q.y, q.z - 0.0025, PI / 2 - q.rx, 0, 0, 0.007, 0.004, 0.007)); } B.ag(c, B.govde, B.M.goz);
  }
};
