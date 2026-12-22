// Karamel — buğday tenli, badem ela gözlü kız: omuzlarından aşağı dalgalanan gür kestane saç, altın sarısı saç bandı,
// beyaz papatya baskılı turuncu yazlık elbise, kıvrık beyaz çorap, sarı spor ayakkabı.
import { doldur } from "./ortak.js";
const papatya = (x, cx, cy, r) => { x.fillStyle = "#fdfbf4"; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.beginPath(); x.ellipse(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.44, r * 0.23, a, 0, 7); x.fill(); } x.fillStyle = "#e88a1c"; x.beginPath(); x.arc(cx, cy, r * 0.27, 0, 7); x.fill(); };
const serp = (x, R, en, boy, yU, r0) => { doldur(x, R.ust); let t = 5; const r = () => (t = (t * 16807) % 2147483647) / 2147483647, n = Math.round(boy / 0.075); for (let j = 0; j <= n; j++) for (let i = -9; i <= 9; i++) papatya(x, i * 0.105 + (j % 2) * 0.052 + (r() - 0.5) * 0.02, yU - 0.03 - j * 0.075 + (r() - 0.5) * 0.02, r0 * (0.8 + r() * 0.4)); };

export default {
  id: "elif", ad: "Karamel", cinsiyet: "kiz",
  ust: "elbise", pufKol: true, corapY: -0.655,
  baski: (x, R, en, boy) => serp(x, R, en, boy, 0.58, 0.022), etekBaski: (x, R, en, boy) => serp(x, R, en, boy, 0.165, 0.024),
  renk: {
    ten: 0xdbb08d, tenGolge: 0xb88761, yanak: 0xd2725f, dudak: 0xb85a4c, goz: 0x7d5a2a, kirpik: 0x20130c, kas: 0x3a2314,
    sac: 0x482816, sacAcik: 0x6e4226, sacKoyu: 0x2c170b,
    ust: 0xef8a1e, yaka: 0xfbf7ee, kemer: 0xfbf7ee, etekSus: 0xfbf7ee, corap: 0xfbfaf6, ayakkabi: 0xf0b82a, bagcik: 0xffffff
  },
  sac(B) {
    const { R, dok, kar } = B, h = B.yeniAg(), ren = r => [R.sac, R.sac, R.sacAcik, R.sacKoyu][Math.floor(r() * 4)];
    B.sacTaban(h, { renk: R.sacKoyu, kat: 0.016 });
    // bandın önünde iki yana açılan perçem
    for (const s of [-1, 1]) {
      dok(h, { n: 9, az: [s * 0.03, s * 0.75], el: a => B.sacCizgi(a) + 0.12, tohum: 3 + s, ayar: (u, az, r) => ({ yon: [s * 1.5, -0.6, 0.15], boy: 0.42 - u * 0.10, kat: 0.030, kalk: 0.7, yer: 1.25, en: 0.055, kal: 0.016, uc: 0.25, adim: 15, dalga: [0.010, 1.4, u * 3], renk: ren(r) }) });
      // yüz yanı dalgalı uzun tutamlar (göğse iner)
      dok(h, { n: 9, az: [s * 0.95, s * 1.45], el: [0.25, 0.62], tohum: 13 + s, ayar: (u, az, r) => ({ yon: [s * 0.4, -1, -0.12], boy: 0.72 + r() * 0.12, kat: 0.044, yer: 0.9, en: 0.070, kal: 0.022, uc: 0.12, incel: 2.4, adim: 26, dilim: 4, dalga: [0.020, 3.0, u * 4 + r()], renk: ren(r), renkUc: R.sacAcik }) });
    }
    // tepe ve arka: bandın ardından beline doğru
    for (const [e0, e1, n, b, k] of [[0.95, 1.35, 15, 1.00, 0.050], [0.55, 0.92, 21, 0.90, 0.048], [0.05, 0.50, 23, 0.78, 0.042], [-0.45, 0.0, 19, 0.62, 0.032]]) dok(h, { n, az: [1.38, 4.90], el: [e0, e1], tohum: 23 + e0 * 10, ayar: (u, az, r) => ({ yon: [Math.sin(az) * 0.4, -1, -Math.cos(az) * 0.3], boy: b + (r() - 0.5) * 0.12, kat: k, yer: 0.9, en: 0.084, kal: 0.024, uc: 0.14, incel: 2.6, adim: 26, dalga: [0.020, 3.2, u * 9 + r() * 2], renk: ren(r), renkUc: r() < 0.5 ? R.sacAcik : R.sac }) });
    B.sacAg(h);
    // saç bandı: kulaktan kulağa kumaş kaplı
    const yol = []; for (let i = 0; i <= 18; i++) { const a = (i / 18 - 0.5) * 3.05, n = new B.V3(Math.sin(a), Math.cos(a), -0.12).normalize(); yol.push({ x: Math.sin(a) * 0.306, y: 0.050 + Math.cos(a) * 0.288, z: -0.035 + 0.055 * Math.abs(Math.sin(a)), n }); }
    B.hamAg(B.serit(yol, 0.050, 0.016, 0xf2b51f, "triko"), B.bas);
  }
};
