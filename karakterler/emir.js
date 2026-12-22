// Havuç — çilli, zümrüt yeşili gözlü oğlan: ters takılmış yeşil beyzbol şapkasından fışkıran kızıl kıvırcık saç;
// mavi-beyaz denizci çizgili tişört, kahverengi şort, kırmızı-beyaz spor ayakkabı.
import { sapka, doldur, css } from "./ortak.js";
export default {
  id: "emir", ad: "Havuç", cinsiyet: "erkek",
  ust: "tisort", alt: "sort", cil: true, corapY: -0.62,
  baski: (x, R) => { doldur(x, R.ust); x.fillStyle = css(R.ust2); for (let i = 0; i < 9; i++) x.fillRect(-1, 0.485 - i * 0.058, 2, 0.026); },
  kolBoya: (y, R) => { const k = (((y + 0.02) / 0.058) % 1 + 1) % 1; return k < 0.45 ? R.ust2 : R.ust; },
  renk: {
    ten: 0xf6caae, tenGolge: 0xe09a78, yanak: 0xe87868, dudak: 0xc4655a, cil: 0xb86c44, goz: 0x3f8f4c, kirpik: 0x4a2412, kas: 0x9a4a1e,
    sac: 0xb84e1c, sacAcik: 0xdc7a34, sacKoyu: 0x86340f,
    ust: 0xf6f4ee, ust2: 0x2d62b8, yaka: 0x2d62b8, alt: 0x7d5230, kemer: 0x54361e, corap: 0xf6f4ee, ayakkabi: 0xcc2c2a, bagcik: 0xffffff
  },
  sac(B) {
    const { R, dok, tel } = B, h = B.yeniAg(), ren = r => [R.sac, R.sacAcik, R.sac, R.sacKoyu][Math.floor(r() * 4)];
    B.sacTaban(h, { renk: R.sacKoyu, kat: 0.016 });
    const kivir = (o, az, el, n, boy, t) => dok(h, { n: Math.round(n * 0.72), az, el, tohum: t, ayar: (u, a, r) => ({ yon: [Math.sin(a) * 0.9 + (r() - 0.5) * 0.7, -0.55 + (r() - 0.5) * 0.5, -Math.cos(a) * 0.9], boy: boy * (0.8 + r() * 0.45), kat: 0.042, kalk: 0.9, yer: 0.7, en: 0.050, kal: 0.022, uc: 0.18, bukle: [0.022, 1.15 + r() * 0.5, r() * 6], adim: B.adet(18, 14, 11), dilim: B.adet(5, 4, 3), renk: ren(r), renkUc: R.sacAcik, ...o }) });
    kivir({}, [-0.92, 0.92], a => B.sacCizgi(a) + 0.02, 24, 0.12, 3); kivir({ kat: 0.03 }, [-0.80, 0.80], a => B.sacCizgi(a) - 0.05, 18, 0.095, 4);
    for (const s of [-1, 1]) { kivir({}, [s * 0.98, s * 1.45], [0.10, 0.36], 13, 0.16, 7 + s); kivir({}, [s * 1.55, s * 2.2], [-0.05, 0.25], 16, 0.17, 9 + s); }
    for (const e0 of [0.15, -0.15, -0.45, -0.72]) kivir({}, [2.0, 4.28], [e0, e0 + 0.2], 21, 0.15, 14 + e0 * 10);
    B.sacAg(h);
    sapka(B, { renk: 0x2c8f4c, koyu: 0x1a5f30, ters: true, egim: 0.27 });
  }
};
