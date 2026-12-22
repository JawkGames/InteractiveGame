// Fişek — atletik esmer oğlan: kırmızı ter bandının üstünde yükselen gür kıvırcık saç, geniş gülüş;
// basketbol amblemli sarı kolsuz forma, beyaz şeritli mavi şort, beyaz-kırmızı spor ayakkabı.
import { doldur, css } from "./ortak.js";
export default {
  id: "kerem", ad: "Fişek", cinsiyet: "erkek",
  ust: "tisort", kolsuz: true, alt: "sort", bol: 0.016, ustBoy: -0.01, corapY: -0.60, sortY: -0.245,
  baski: (x, R) => {
    doldur(x, R.ust); x.fillStyle = css(R.ust2); for (const s of [-1, 1]) x.fillRect(s * 0.325 - 0.030, -1, 0.060, 2); x.fillStyle = "#f8f6f0"; for (const s of [-1, 1]) for (const k of [-1, 1]) x.fillRect(s * 0.325 + k * 0.040 - 0.005, -1, 0.010, 2);
    x.save(); x.translate(0, 0.325); x.fillStyle = css(R.top); x.beginPath(); x.arc(0, 0, 0.066, 0, 7); x.fill(); x.clip(); x.strokeStyle = css(R.topCizgi); x.lineWidth = 0.0055; for (const f of [() => x.arc(0, 0, 0.064, 0, 7), () => { x.moveTo(-1, 0); x.lineTo(1, 0); }, () => { x.moveTo(0, -1); x.lineTo(0, 1); }, () => x.arc(-0.088, 0, 0.060, 0, 7), () => x.arc(0.088, 0, 0.060, 0, 7)]) { x.beginPath(); f(); x.stroke(); } x.restore();
  },
  renk: {
    ten: 0x8f5d40, tenGolge: 0x603c28, yanak: 0x9c5446, dudak: 0x8c443a, agizIc: 0x48161c, goz: 0x44260f, kirpik: 0x100a07, kas: 0x19110c,
    sac: 0x1c1511, sacAcik: 0x3a2b21, sacKoyu: 0x0e0a08,
    ust: 0xf2b823, ust2: 0x1f55b0, yaka: 0x1f55b0, alt: 0x2358bb, kemer: 0x19428f, paca: 0xf6f4ee, corap: 0xf6f4ee, corapUst: 0xc92626, ayakkabi: 0xf2f0ea, bagcik: 0xc92626, serit: 0xc92626, taban: 0xe9e6dd, top: 0xe5701c, topCizgi: 0x2c1810, bant: 0xcc2424
  },
  sac(B) {
    const { R, tel, V3, PI } = B, h = B.yeniAg(), r = B.I.rast(5), ren = () => [R.sac, R.sac, R.sacAcik, R.sacKoyu][Math.floor(r() * 4)], dok = B.dok;
    B.sacTaban(h, { renk: R.sacKoyu, kat: 0.016 });
    // üst: yaylı bukleler; ışık alan uçlar belirgin, altları koyu
    const n = B.adet(330, 230, 120), ga = PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 0.86, k = Math.sqrt(1 - y * y), a = i * ga, az = Math.atan2(Math.cos(a) * k, -Math.sin(a) * k), el = Math.asin(y), P = B.ustNokta(az, el, 0.035 + 0.055 * B.yum(0.25, 0.9, y)); if (el < 0.30) continue;
      const d = P.clone().sub(new V3(0, 0.05, 0.026)).normalize(); tel(h, { kok: P, serbest: true, yon: [d.x + (r() - 0.5) * 0.9, d.y + (r() - 0.5) * 0.9, d.z + (r() - 0.5) * 0.9], boy: 0.070 + r() * 0.032, en: 0.027, kal: 0.011, uc: 0.3, yer: 0.2, bukle: [0.018, 1.35 + r() * 0.5, r() * 6], adim: B.adet(12, 10, 8), dilim: B.adet(3, 2, 2), renk: ren(), uk: r(), uclu: false }); }
    { const q = B.boru({ kesit: [[0.392, 0, 0.026, 0.002, 0.002], [0.380, 0, 0.026, 0.14, 0.15], [0.33, 0, 0.026, 0.235, 0.25], [0.26, 0, 0.026, 0.275, 0.295], [0.18, 0, 0.026, 0.280, 0.302], [0.12, 0, 0.026, 0.265, 0.288]], seg: 28, hal: 14, renk: R.sacKoyu }); for (let i = 0; i < q.n; i++) { q.T.push(0, 1, 0); q.U[i * 2 + 1] = -5; } q.Y.length = 0; B.agEkle(h, q); }
    // bandın altı: kısa, sıkı bukleler
    for (const s of [-1, 1]) dok(h, { n: 26, az: [s * 1.02, s * 2.2], el: a => B.kar(Math.max(B.sacCizgi(a) + 0.03, -0.3), 0.34, r()), tohum: 5 + s, ayar: (u, a, q) => ({ yon: [q() - 0.5, -1, q() - 0.5], boy: 0.052, kat: 0.018, kalk: 1, en: 0.022, kal: 0.008, uc: 0.4, bukle: [0.010, 1.4, q() * 6], adim: 9, dilim: 2, renk: ren(), uclu: false }) });
    for (const e of [0.2, 0.0, -0.2, -0.4, -0.6]) dok(h, { n: 22, az: [2.1, 4.18], el: [e, e + 0.2], tohum: 15 + e * 10, ayar: (u, a, q) => ({ yon: [q() - 0.5, -1, q() - 0.5], boy: 0.055, kat: 0.020, kalk: 1, en: 0.024, kal: 0.009, uc: 0.4, bukle: [0.012, 1.4, q() * 6], adim: 9, dilim: 2, renk: ren(), uclu: false }) });
    B.sacAg(h);
    B.hamAg(B.I.tasi(B.boru({ kesit: [[0.036, 0, 0, 0.274, 0.298], [0.028, 0, 0, 0.290, 0.314], [0, 0, 0, 0.297, 0.321], [-0.028, 0, 0, 0.291, 0.315], [-0.036, 0, 0, 0.276, 0.300]], seg: B.adet(56, 42, 28), hal: 12, renk: R.bant, tur: "orgu", kivrim: a => 0.0012 * Math.cos(60 * a) }), 0, 0.170, 0.024, -0.16, 0, 0), B.bas);
  },
  ekle(B) {
    const h = B.yeniAg(), R = B.R;
    // kol oyuğu biyesi
    for (const s of [-1, 1]) B.agEkle(h, B.serit(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI * 2, y = 0.420 + 0.082 * Math.cos(a), z = Math.sin(a) * 0.086 + 0.004; return { x: s * (0.238 - 0.030 * Math.max(0, Math.cos(a)) + 0.012), y, z, n: new B.V3(s, 0.25 * Math.cos(a), 0.3 * Math.sin(a)).normalize() }; }), 0.022, 0.012, R.ust2, "triko"));
    B.hamAg(h, B.govde);
    for (const [u, s] of [[B.K.solKalca, -1], [B.K.sagKalca, 1]]) { const g = B.yeniAg(); B.agEkle(g, B.serit([[0.113, -0.02], [0.115, -0.10], [0.118, -0.17], [0.118, -0.238]].map(([x, y]) => ({ x: s * x, y, z: 0, n: new B.V3(s, 0, 0) })), 0.034, 0.006, 0xf6f4ee, "triko")); B.hamAg(g, u); }
  }
};
