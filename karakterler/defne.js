// Cimcime — esmer tenli, kehribar-kahve gözlü kız: başın iki yanında iri kıvırcık topuzlar (pembe-sarı lastikler), alnında bebek bukleleri;
// karpuz kollu nane yeşili tişört (pembe kalp), beyaz kenarlı turuncu şort, uzun beyaz çorap, mor spor ayakkabı.
import { kalpYol, yolCiz, doldur } from "./ortak.js";
export default {
  id: "defne", ad: "Cimcime", cinsiyet: "kiz",
  ust: "tisort", pufKol: true, alt: "sort", corapY: -0.445,
  baski: (x, R) => { doldur(x, R.ust); yolCiz(x, kalpYol(0.062), 0xe8508c, 0, 0.335, 0xffd9e6, 0.004); },
  renk: {
    ten: 0x80533a, tenGolge: 0x553524, yanak: 0x984f42, dudak: 0x8a3e38, agizIc: 0x47141a, goz: 0x5a3316, kirpik: 0x0e0806, kas: 0x18100b,
    sac: 0x1d1410, sacAcik: 0x3d2a1f, sacKoyu: 0x0f0a08,
    ust: 0x7fd9b9, yaka: 0x58bd99, alt: 0xec7a20, kemer: 0xf6f3ea, paca: 0xf6f3ea, corap: 0xf6f4ee, corapUst: 0x8a5cd6, ayakkabi: 0x7a44c4, bagcik: 0xffffff
  },
  sac(B) {
    const { R, dok, tel, rast = B.I.rast, V3, PI } = B, h = B.yeniAg(), r0 = rast(99), ren = r => [R.sac, R.sac, R.sacAcik, R.sacKoyu][Math.floor(r() * 4)];
    B.sacTaban(h, { renk: R.sacKoyu, kat: 0.012 });
    // topuzlara taranmış kıvırcık dip saçı
    for (const s of [-1, 1]) for (const [e0, e1, a0, a1, n] of [[0.50, 0.70, 0.02, 1.15, 11], [0.80, 1.15, 0.02, 1.2, 9], [0.2, 0.5, 1.2, 2.2, 10], [-0.3, 0.15, 1.75, 3.1, 11], [0.3, 0.8, 2.0, 3.12, 11], [-0.8, -0.4, 2.0, 3.1, 9]]) dok(h, { n, az: [s * a0, s * a1], el: a => Math.max(B.sacCizgi(a) + 0.02, e0 + (e1 - e0) * r0()), tohum: 5 + s + n + e0 * 10, ayar: (u, az, r) => ({ varis: [s * 1.62, 0.78], kat: 0.020, kabar: 0.7, en: 0.046, kal: 0.014, uc: 0.6, adim: 14, dalga: [0.006, 6, r() * 6], renk: ren(r) }) });
    // alın ve şakakta minik bukleler
    for (let i = 0; i < 9; i++) { const a = -0.85 + i * 0.2125; tel(h, { kok: [a, B.sacCizgi(a) + 0.015], yon: [Math.sign(a || 1) * 0.8, -0.5, -0.4], boy: 0.10 + r0() * 0.03, kat: 0.012, en: 0.013, kal: 0.006, bukle: [0.012, 1.4, i], adim: 14, dilim: 3, renk: R.sac, uk: i * 0.2 }); }
    // topuzlar: koyu çekirdek + yüzeyden fırlayan yaylı bukleler
    for (const s of [-1, 1]) {
      const m = new V3(s * 0.315, 0.335, 0.040), r = 0.128, q = B.boru({ kesit: [[m.y + r, m.x, m.z, 0.002, 0.002], [m.y + r * 0.9, m.x, m.z, r * 0.45, r * 0.45], [m.y + r * 0.55, m.x, m.z, r * 0.84, r * 0.84], [m.y, m.x, m.z, r, r], [m.y - r * 0.55, m.x, m.z, r * 0.84, r * 0.84], [m.y - r * 0.9, m.x, m.z, r * 0.45, r * 0.45], [m.y - r, m.x, m.z, 0.002, 0.002]], seg: 18, hal: 12, renk: R.sacKoyu }); for (let i = 0; i < q.n; i++) { q.T.push(0, 1, 0); q.U[i * 2 + 1] = -5; } q.Y.length = 0; B.agEkle(h, q);
      const n = B.adet(118, 84, 46), ga = PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, k = Math.sqrt(1 - y * y), a = i * ga, d = new V3(Math.cos(a) * k, y, Math.sin(a) * k); tel(h, { kok: m.clone().addScaledVector(d, r * 0.80), serbest: true, yon: [d.x + (r0() - 0.5) * 0.8, d.y + (r0() - 0.5) * 0.8, d.z + (r0() - 0.5) * 0.8], boy: 0.066 + r0() * 0.030, en: 0.026, kal: 0.010, uc: 0.3, yer: 0.25, bukle: [0.017, 1.35 + r0() * 0.5, r0() * 6], adim: B.adet(12, 10, 8), dilim: B.adet(3, 2, 2), renk: ren(r0), uk: r0(), uclu: false }); }
    }
    B.sacAg(h);
    B.ag([-1, 1].flatMap(s => [[0xe84a8c, 0], [0xf4c22e, 0.022]].map(([c, d]) => B.p(B.simit(0.066, 0.015, PI * 2, 24), c, s * (0.232 + d * 0.72), 0.252 + d * 0.70, 0.036, PI / 2, -s * 0.76, 0))), B.bas);
  }
};
