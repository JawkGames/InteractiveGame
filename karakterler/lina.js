// Minnoş — çekik badem gözlü, al yanaklı kız: düz dolgun kakül, yanağa inen düz tutamlar, omuza inen parlak siyah saç, tepede iki topuz (turuncu lastik);
// nane yeşili yakalı fermuarlı mont, kot etek, beyaz çorap, sarı ayakkabı.
export default {
  id: "lina", ad: "Minnoş", cinsiyet: "kiz",
  ust: "uzunKol", alt: "etek", yaka: "yok", bol: 0.026, kemersiz: true, kumas: { ust: "triko", alt: "kot" }, ustBoy: 0.085, etekY: -0.205, pli: 7, corapY: -0.60,
  renk: {
    ten: 0xf5d0b2, tenGolge: 0xdca384, yanak: 0xec7c78, dudak: 0xc8605e, goz: 0x33201a, kirpik: 0x100c10, kas: 0x1b181e,
    sac: 0x14141c, sacAcik: 0x252631, sacKoyu: 0x09090e,
    ust: 0x79cdb0, ust2: 0x4fae8e, yaka: 0x4fae8e, alt: 0x3f6aa6, kemer: 0x2f5488, corap: 0xfbfaf6, ayakkabi: 0xf0ba26, bagcik: 0xffffff
  },
  sac(B) {
    const { R, dok, tel, kar, PI, V3 } = B, h = B.yeniAg(), ren = r => r() < 0.22 ? R.sacAcik : R.sac;
    B.sacTaban(h, { renk: R.sacKoyu, kat: 0.016 });
    // düz kakül, iki kat, kaş üstünde küt
    for (const [d, n, b] of [[0.26, 21, 0.262], [0.15, 19, 0.215]]) dok(h, { n, az: [-0.95, 0.95], el: a => B.sacCizgi(a) + d, tohum: 3 + d * 10, sac: 0.25, ayar: (u, az, r) => ({ yon: [(u - 0.5) * 0.35, -1, -0.2], boy: b + 0.045 * Math.abs(u - 0.5), kat: 0.030, kalk: 0.6, yer: 1, en: 0.050, kal: 0.012, uc: 0.62, incel: 3, renk: ren(r) }) });
    for (const s of [-1, 1]) {
      dok(h, { n: 6, az: [s * 0.98, s * 1.25], el: [0.30, 0.55], tohum: 9 + s, ayar: (u, az, r) => ({ yon: [s * 0.25, -1, -0.05], boy: kar(0.36, 0.44, r()), kat: 0.034, yer: 1.2, en: 0.048, kal: 0.014, uc: 0.55, incel: 3, adim: 18, renk: ren(r) }) });
      // topuza taranan tepe saçı
      dok(h, { n: 13, az: [s * 0.05, s * 1.5], el: [0.92, 1.05], tohum: 14 + s, ayar: (u, az, r) => ({ varis: [s * 1.45, 1.02], kat: 0.024, en: 0.05, kal: 0.014, uc: 0.6, renk: ren(r) }) });
      dok(h, { n: 13, az: [s * 1.5, s * 3.1], el: [0.75, 1.0], tohum: 16 + s, ayar: (u, az, r) => ({ varis: [s * 1.6, 1.02], kat: 0.024, en: 0.055, kal: 0.014, uc: 0.6, renk: ren(r) }) });
      // topuz: iç içe sarılan tutamlar
      const m = new V3(s * 0.186, 0.378, 0.020), ek = new V3(s * 0.45, 1, 0).normalize(), a1 = new V3(0, 0, 1), a2 = new V3().crossVectors(ek, a1).normalize(), R0 = 0.092;
      { const q = B.boru({ kesit: [[1, 0, 0, 0.001, 0.001], [0.9, 0, 0, 0.42, 0.42], [0.5, 0, 0, 0.84, 0.84], [0, 0, 0, 0.97, 0.97], [-0.5, 0, 0, 0.84, 0.84], [-0.9, 0, 0, 0.42, 0.42], [-1, 0, 0, 0.001, 0.001]], seg: 20, hal: 14, renk: R.sacKoyu, olcek: R0 * 0.94 }); for (let i = 0; i < q.n; i++) { q.T.push(1, 0, 0); q.U[i * 2 + 1] = -5; } q.Y.length = 0; B.agEkle(h, B.I.tasi(q, m.x, m.y, m.z)); }
      for (let k = 0; k < 7; k++) { const yol = [], nr = [], f0 = k * 0.9; for (let i = 0; i < 22; i++) { const f = i / 21, a = f0 + f * PI * 2.3, e = kar(-0.85, 1.38, (k + f * 1.6) / 8.6), c = Math.cos(e), n = a1.clone().multiplyScalar(Math.cos(a) * c).addScaledVector(a2, Math.sin(a) * c).addScaledVector(ek, Math.sin(e)); yol.push(m.clone().addScaledVector(n, R0 * 0.97)); nr.push(n); } tel(h, { yol, nr, en: 0.050, kal: 0.018, uc: 0.4, dip: 0.5, dilim: 5, renk: k % 3 === 1 ? R.sacAcik : R.sac, uk: k * 0.2, uclu: false }); }
    }
    // düz arka saç, omuz hizasında küt
    for (const [e, n, b, k] of [[0.80, 23, 0.84, 0.040], [0.40, 25, 0.72, 0.038], [0.0, 23, 0.58, 0.032], [-0.42, 19, 0.43, 0.024]]) dok(h, { n, az: [1.35, 4.93], el: [e, e + 0.12], tohum: 23 + e * 10, sac: 0.3, ayar: (u, az, r) => ({ yon: [Math.sin(az) * 0.25, -1, -Math.cos(az) * 0.2], boy: b + (r() - 0.5) * 0.02, kat: k, yer: 1.3, en: 0.074, kal: 0.018, uc: 0.62, incel: 3.5, adim: 22, renk: ren(r) }) });
    B.sacAg(h);
    B.ag([-1, 1].map(s => B.p(B.simit(0.064, 0.016, PI * 2, 26), 0xee7a1c, s * 0.152, 0.306, 0.022, PI / 2, -s * 0.0, 0, 1, 1, 1)).map((q, i) => { q.ry = (i ? -1 : 1) * 0.42; return q; }), B.bas);
  },
  ekle(B) {
    const h = B.yeniAg(), R = B.R, { PI } = B, ek = B.bol;
    for (const s of [-1, 1]) B.agEkle(h, B.yakaKanat(s, { a0: 0.12, a1: 3.05, renk: R.ust2, en: (a, u) => 0.066 + 0.022 * B.can(u - 0.12, 0.16), kose: 12, d: 0.012 }));
    // etek ucu ribanası, fermuar patı, cepler
    const b = B.katman({ y0: 0.120, y1: 0.076, ek: ek + 0.002, renk: R.ust2, tur: "orgu", hal: 8, kir: 0.0008 }); for (let i = 1; i < b.P.length; i += 3) b.P[i] -= B.KY; b.S.length = b.W.length = 0; B.agEkle(h, b);
    B.agEkle(h, B.yama({ x0: -0.017, x1: 0.017, y0: 0.080, y1: 0.535, d: 0.002, kal: 0.005, r: 0.004, renk: R.ust2, ny: 22 }));
    for (const s of [-1, 1]) { B.agEkle(h, B.yama({ x0: s * 0.118 - 0.047, x1: s * 0.118 + 0.047, y0: 0.155, y1: 0.245, d: 0.002, kal: 0.007, r: 0.014, renk: 0x6cc2a4, dikis: R.ust2 })); B.agEkle(h, B.yama({ x0: s * 0.118 - 0.050, x1: s * 0.118 + 0.050, y0: 0.228, y1: 0.256, d: 0.008, kal: 0.006, r: 0.008, renk: R.ust2 })); }
    B.hamAg(h, B.govde);
    const f = []; for (let i = 0; i < 34; i++) { const q = B.govYuzey(0, 0.090 + i * 0.013, 0.0085); f.push(B.p(B.yKutu(0.010, 0.0062, 0.004, 0.001), 0xd9dde2, q.x, q.y, q.z, -q.rx, 0, 0)); } const q = B.govYuzey(0, 0.500, 0.014); f.push(B.p(B.yKutu(0.013, 0.036, 0.005, 0.002), 0xee7a1c, q.x, q.y - 0.018, q.z, -q.rx, 0, 0)); B.ag(f, B.govde, B.M.goz);
  }
};
